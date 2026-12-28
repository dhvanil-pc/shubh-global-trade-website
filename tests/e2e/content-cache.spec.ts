import { spawn, type ChildProcess } from "node:child_process";
import { createServer, type IncomingMessage, type Server } from "node:http";
import { type AddressInfo } from "node:net";
import { expect, test, type Page } from "@playwright/test";

/**
 * The copy of the content that all visitors share. The site of this test reads through a gate in front of the
 * stand-in database, which can hold answers back, fail and count. So its copy is empty at first, and other tests
 * never meet it.
 */
const STAND_IN = "http://127.0.0.1:3999";
const PRODUCT = "Database Only Product";

const gate = { delay: 0, isBroken: false, reads: [] as string[], held: null as Promise<void> | null };
let database: Server;
let website: ChildProcess;
let SITE = "";

const portOf = (server: Server) => (server.address() as AddressInfo).port;
const listen = (server: Server) => new Promise<void>((done) => server.listen(0, "127.0.0.1", () => done()));
const isVisitor = (request: IncomingMessage) => !request.headers.authorization?.includes(".");

test.beforeEach(async ({ request }) => {
  await request.post(`${STAND_IN}/control`, { data: { rows: "first", categories: [], keepsChanges: true } });
  Object.assign(gate, { delay: 0, isBroken: false, reads: [], held: null });
  database = createServer(async (asked, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of asked) chunks.push(chunk);
    const headers = Object.entries(asked.headers).filter(
      ([name]) => !["host", "connection", "content-length"].includes(name),
    );
    // The answer is made first and may then wait, like one that is slow on its way.
    const answer = await fetch(STAND_IN + asked.url, {
      method: asked.method,
      headers: headers as [string, string][],
      body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
    });
    const body = Buffer.from(await answer.arrayBuffer());
    const table = /^\/rest\/v1\/(\w+)/.exec(asked.url ?? "")?.[1];
    if (table && isVisitor(asked)) {
      gate.reads.push(table);
      const { held, isBroken } = gate;
      await new Promise((done) => setTimeout(done, gate.delay));
      if (table === "services") await held;
      if (isBroken) return response.writeHead(500).end("{}");
    }
    const { "content-type": type = "application/json", "content-range": range } = Object.fromEntries(
      answer.headers,
    );
    response.writeHead(answer.status, { "content-type": type, ...(range && { "content-range": range }) });
    response.end(body);
  });
  await listen(database);

  const free = createServer();
  await listen(free);
  const port = portOf(free);
  await new Promise((done) => free.close(done));
  SITE = `http://localhost:${port}`;
  website = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    stdio: "ignore",
    env: {
      ...process.env,
      SUPABASE_URL: `http://127.0.0.1:${portOf(database)}`,
      SUPABASE_PUBLISHABLE_KEY: "stub-key",
      RESEND_API_KEY: "",
      GEMINI_API_KEY: "",
    },
  });
  await expect
    .poll(
      () =>
        fetch(`${SITE}/robots.txt`).then(
          ({ ok }) => ok,
          () => false,
        ),
      { timeout: 20_000 },
    )
    .toBe(true);
});

test.afterEach(async ({ request }) => {
  website.kill();
  database.closeAllConnections();
  database.close();
  await request.post(`${STAND_IN}/control`, { data: { rows: "first", categories: [], keepsChanges: false } });
});

const read = async (path: string) => {
  const answer = await fetch(SITE + path);
  return { status: answer.status, text: await answer.text() };
};
const crowd = (path: string) => Promise.all(Array.from({ length: 15 }, () => read(path)));
const readsOf = (table: string) => gate.reads.filter((name) => name === table).length;

async function signIn(page: Page) {
  await page.goto(`${SITE}/sgtadmin/login`);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password").fill("stub-only");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
}

test("many visitors at once cost the database one read", async () => {
  gate.delay = 1000;
  for (const { status, text } of await crowd("/products")) {
    expect(status).toBe(200);
    expect(text).toContain(PRODUCT);
  }
  for (const table of ["products", "services", "faqs", "site_settings"]) expect(readsOf(table)).toBe(1);
});

test("a product hidden while a visitor's page is being read does not stay on the website", async ({
  page,
}) => {
  await signIn(page);
  await page.goto(`${SITE}/sgtadmin/products`);
  let letGo = () => {};
  gate.held = new Promise((done) => (letGo = done));
  // The pages and the sitemap are separate programs for Next.js, each with its own copy of the reader.
  const before = [read("/products"), read("/sitemap.xml")];
  await expect.poll(() => readsOf("services")).toBe(2);
  await page.getByRole("switch", { name: `Show ${PRODUCT} on the website` }).click();
  await expect(page.getByText(`${PRODUCT} is now hidden.`)).toBeVisible();
  letGo();
  await Promise.all(before);
  expect((await read("/products")).text).not.toContain(PRODUCT);
  expect((await read("/sitemap.xml")).text).not.toContain("/products/");
});

test("signing in and opening the dashboard do not make the website read without end", async ({ page }) => {
  let letGo = () => {};
  gate.held = new Promise((done) => (letGo = done));
  const visit = read("/products");
  await expect.poll(() => readsOf("services")).toBe(1);
  await signIn(page);
  for (let round = 0; round < 3; round++) await page.reload();
  letGo();
  expect((await visit).text).toContain(PRODUCT);
  // The dashboard is asked for in the same way as a change, so at most one read is done again.
  expect(readsOf("services")).toBeLessThanOrEqual(2);
  gate.reads = [];
  await crowd("/products");
  expect(gate.reads).toEqual([]);
});

test("a failed read shows the saved copy to everyone who waits, and is tried again", async () => {
  test.setTimeout(60_000);
  Object.assign(gate, { delay: 1000, isBroken: true });
  for (const { status, text } of await crowd("/products")) {
    expect(status).toBe(200);
    expect(text).not.toContain(PRODUCT);
  }
  expect(readsOf("products")).toBe(1);
  Object.assign(gate, { delay: 0, isBroken: false });
  // Nobody asks during the pause of 15 seconds.
  await read("/products");
  expect(readsOf("products")).toBe(1);
  await expect
    .poll(async () => (await read("/products")).text.includes(PRODUCT), { timeout: 20_000 })
    .toBe(true);
});
