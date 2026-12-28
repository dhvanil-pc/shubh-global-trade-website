import { readFileSync } from "node:fs";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

/** Tries to get into the admin panel in the ways an attacker would. The stand-in database allows everything, so
 *  whatever stops these tries is the website itself. The rules of the real database are the second wall. */
const SITE = "http://localhost:3101";
const STUB = "http://127.0.0.1:3999";
const ID = "00000000-0000-4000-8000-0000000000";
const LOGIN = "/sgtadmin/login";
const SECRETS = /Visitor 01|98765 43200|Database Only Product|admin@example\.com/;
/** What an action says instead of doing anything. "null" is the answer of the number in the menu. */
const REFUSED = /"ok":false,"message":"Your login has ended\.|^1:null$/m;
const PAGES = [
  "",
  "/products",
  "/products/new",
  "/products/database-only-product",
  "/models",
  "/models/new",
  `/models/${ID}b4`,
  "/services",
  "/services/new",
  "/categories",
  "/enquiries",
  "/enquiries?open=00000000-0000-4000-8000-000000000101",
  "/enquiries/00000000-0000-4000-8000-000000000101",
  "/enquiries/export",
  "/projects",
  "/projects/new",
  `/projects/${ID}b1`,
  "/clients",
  "/clients/new",
  `/clients/${ID}b2`,
  "/faqs",
  "/faqs/new",
  `/faqs/${ID}b3`,
  "/settings",
  "/seo",
  "/profile",
];

interface Login {
  access_token: string;
}
const encode = (value: string) => Buffer.from(value).toString("base64url");

async function loginOf(request: APIRequestContext, email: string, lifetime = 3600): Promise<Login> {
  const url = `${STUB}/auth/v1/token?grant_type=password&lifetime=${lifetime}`;
  return (await request.post(url, { data: { email, password: "stub-only" } })).json();
}
const cookieFor = (login: Login) => `sb-127-auth-token=base64-${encode(JSON.stringify(login))}`;

/** The stranger's login with the admin's name written into it. The signature no longer fits. */
async function forgedLogin(request: APIRequestContext) {
  const login = await loginOf(request, "stranger@example.com");
  const [head, body, signature] = login.access_token.split(".");
  const claims = { ...JSON.parse(Buffer.from(body, "base64url").toString()), sub: `${ID}01` };
  return {
    ...login,
    refresh_token: "none",
    access_token: `${head}.${encode(JSON.stringify(claims))}.${signature}`,
  };
}

const intruders = async (request: APIRequestContext) => ({
  "without a login": "",
  "with a login that is no admin": cookieFor(await loginOf(request, "stranger@example.com")),
  "with a forged login": cookieFor(await forgedLogin(request)),
  "with an ended login": cookieFor({
    ...(await loginOf(request, "admin@example.com", -60)),
    refresh_token: "none",
  } as Login),
  "with nonsense": "sb-127-auth-token=base64-bm9uc2Vuc2U",
});

async function signIn(page: Page, email = "admin@example.com", password = "stub-only") {
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("the old address is gone: 404, no redirect, the same page as any unknown address", async ({
  request,
}) => {
  for (const site of ["", SITE])
    for (const path of ["", "/", "/login", "/products", "/products/new", "/enquiries", "/settings", "/api"]) {
      const answer = await request.get(`${site}/admin${path}`, { maxRedirects: 0 });
      // Next.js first takes a slash off the end of any address, also of ones that do not exist.
      if (path === "/") expect(answer.headers().location).toBe("/admin");
      else expect(answer.status(), `/admin${path}`).toBe(404);
      expect(await answer.text()).not.toContain("sgtadmin");
    }
});

test("no page of the panel opens or leaks anything to someone who is not an admin", async ({ request }) => {
  for (const [who, cookie] of Object.entries(await intruders(request)))
    for (const path of PAGES)
      for (const kind of [{}, { rsc: "1" }] as Record<string, string>[]) {
        const open = (address: string) =>
          request.get(new URL(address, SITE).href, {
            headers: { ...kind, ...(cookie && { cookie }) },
            maxRedirects: 0,
          });
        let answer = await open(`/sgtadmin${path}`);
        // A request for page data is first sent to the same address with "_rsc" behind it.
        const marked = answer.headers().location;
        if (marked?.includes("_rsc") && !marked.includes(LOGIN)) answer = await open(marked);
        const text = await answer.text();
        expect(text, `${path} ${who}`).not.toMatch(SECRETS);
        const target = answer.headers().location ?? text;
        expect(target, `${path} ${who} goes to the login page`).toContain(LOGIN);
        expect(answer.headers()["x-robots-tag"], path).toBe("noindex, nofollow");
      }
});

/** The doors that Next.js opens for the actions of the panel, read from the finished website. */
function adminActions() {
  const manifest = JSON.parse(readFileSync(".next/server/server-reference-manifest.json", "utf8"));
  return Object.entries(
    manifest.node as Record<string, { workers: object; filename: string; exportedName: string }>,
  ).filter(([, { filename }]) => filename.includes("lib/admin/"));
}
const isGuarded = ([, { exportedName }]: ReturnType<typeof adminActions>[number]) =>
  !["signIn", "signOut"].includes(exportedName);

test("no action of the panel runs for someone who is not an admin", async ({ request }) => {
  const actions = adminActions().filter(isGuarded);
  expect(actions.length).toBeGreaterThan(15);
  await request.post(`${STUB}/control`, { data: { writes: [], aiRequests: [] } });
  for (const [who, cookie] of Object.entries(await intruders(request)))
    for (const [id, { workers, exportedName }] of actions) {
      const page = Object.keys(workers)[0].replace(/^app|\/\([^)]+\)|\/page$/g, "");
      // Also through a public page, where the proxy does not stand in front.
      for (const address of [page.replace(/\[\w+\]/, `${ID}aa`), "/contact"]) {
        const answer = await request.post(`${SITE}${address}`, {
          headers: {
            "next-action": id,
            origin: SITE,
            "content-type": "text/plain;charset=UTF-8",
            ...(cookie && { cookie }),
          },
          data: JSON.stringify(["products", `${ID}aa`, true]),
          maxRedirects: 0,
        });
        const text = await answer.text();
        expect(text, `${exportedName} ${who} through ${address}`).toMatch(REFUSED);
        expect(text).not.toMatch(SECRETS);
      }
    }
  const { writes, aiRequests } = await (await request.get(`${STUB}/control`)).json();
  expect({ writes, aiRequests }).toEqual({ writes: [], aiRequests: [] });
});

test("other ways of writing the address, and headers of the framework, open nothing", async ({ request }) => {
  const ways: { path: string; headers?: Record<string, string> }[] = [
    "/SGTADMIN/enquiries",
    "/sgtadmin//enquiries",
    "/%73gtadmin/enquiries",
    "/sgtadmin%2fenquiries",
    "/sgtadmin/enquiries.rsc",
    "/sgtadmin/enquiries;a=b",
    "/sgtadmin/(panel)/enquiries",
    "/_next/data/x/sgtadmin/enquiries.json",
    `/_next/image?url=${encodeURIComponent("/sgtadmin/enquiries/export")}&w=64&q=75`,
    `/_next/image?url=${encodeURIComponent(`${STUB}/control`)}&w=64&q=75`,
  ].map((path) => ({ path }));
  for (const headers of [
    { "x-middleware-subrequest": "src/proxy:src/proxy:src/proxy:src/proxy:src/proxy" },
    { rsc: "1", "next-router-prefetch": "1" },
    { rsc: "1", "next-router-prefetch": "1", "next-router-segment-prefetch": "/_tree" },
    { "x-forwarded-host": "evil.example" },
    { "x-matched-path": "/sgtadmin/enquiries" },
  ] as Record<string, string>[])
    ways.push({ path: "/sgtadmin/enquiries", headers });
  for (const { path, headers } of ways) {
    const answer = await request.get(`${SITE}${path}`, { headers, maxRedirects: 0 });
    const what = `${path} ${JSON.stringify(headers ?? "")}`;
    // The public products of the website stand on its page for an unknown address.
    expect((await answer.text()).replaceAll("Database Only Product", ""), what).not.toMatch(SECRETS);
    const { location, "x-nextjs-redirect": target = location } = answer.headers();
    expect(target ? /^\/(sgtadmin|_next)/.test(target) : answer.status() >= 400, what).toBe(true);
  }
});

test("an action is not taken from another website, and a made-up address does not help with guessing", async ({
  request,
}) => {
  const signInAction = adminActions().find(([, { exportedName }]) => exportedName === "signIn")![0];
  const tryLogin = (email: string, password: string, headers: Record<string, string>) =>
    request.post(`${SITE}${LOGIN}`, {
      headers: { "next-action": signInAction, "content-type": "text/plain;charset=UTF-8", ...headers },
      data: JSON.stringify([{ email, password }]),
      maxRedirects: 0,
    });
  for (const origin of ["https://evil.example", "null"]) {
    const answer = await tryLogin("admin@example.com", "stub-only", { origin });
    expect(answer.status(), origin).toBe(500);
    expect(answer.headers()["set-cookie"], origin).toBeUndefined();
  }
  // One person who tries many names and says to be somebody else each time. The host's own header counts.
  const words: string[] = [];
  for (let turn = 1; turn <= 12; turn++) {
    const answer = await tryLogin(`guess${turn}@example.com`, "guess", {
      origin: SITE,
      "x-forwarded-for": `198.51.100.${turn}`,
      "x-visitor-ip": "203.0.113.66",
    });
    words.push(/Too many tries/.test(await answer.text()) ? "stopped" : "tried");
  }
  expect(words).toEqual([...Array(10).fill("tried"), "stopped", "stopped"]);
});

test("in the panel only the scripts of the page itself run", async ({ page }) => {
  const complaints: string[] = [];
  page.on("console", (message) => message.type() === "error" && complaints.push(message.text()));
  const answer = await page.goto(`${SITE}${LOGIN}`);
  const headers = answer!.headers();
  const policy = headers["content-security-policy"];
  expect(policy).toMatch(/script-src 'self' 'nonce-[\w-]{36}';/);
  expect((await page.request.get(`${SITE}${LOGIN}`)).headers()["content-security-policy"]).not.toBe(policy);
  expect(headers["cross-origin-opener-policy"]).toBe("same-origin");
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible({ timeout: 20_000 });
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
  expect(complaints).toEqual([]);
  // A script that somebody brought into the page.
  await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "document.title = 'taken over'";
    document.body.append(script);
  });
  await expect(page).not.toHaveTitle("taken over");
  expect(complaints.join()).toContain("Content Security Policy");
});

test("photos are added and removed only by an admin, and only from the panel", async ({ request }) => {
  const photo = {
    name: "photo.webp",
    mimeType: "image/webp",
    buffer: readFileSync("public/images/projects/pool-filter-valves.webp"),
  };
  await request.post(`${STUB}/control`, { data: { writes: [] } });
  const attempts = Object.entries(await intruders(request)).map(([who, cookie]) => ({
    who,
    cookie,
    origin: SITE,
    status: 401,
  }));
  // A page of someone else that uses the login of an admin who visits it.
  const admin = cookieFor(await loginOf(request, "admin@example.com"));
  attempts.push({ who: "from another website", cookie: admin, origin: "https://evil.example", status: 403 });
  for (const { who, cookie, origin, status } of attempts) {
    const headers = { origin, ...(cookie && { cookie }) };
    const added = await request.post(`${SITE}/sgtadmin/uploads`, {
      headers,
      multipart: { file: photo },
      maxRedirects: 0,
    });
    expect(added.status(), `adding ${who}`).toBe(status);
    const src = ["http://127.0.0.1:3999/storage/v1/object/public/site-images/a.webp"];
    const removed = await request.delete(`${SITE}/sgtadmin/uploads`, { headers, data: { src } });
    expect(removed.status(), `removing ${who}`).toBe(status);
  }
  expect((await (await request.get(`${STUB}/control`)).json()).writes).toEqual([]);
});

test("signing out ends the login, and the login itself is out of reach of scripts", async ({ page }) => {
  await page.goto(`${SITE}/sgtadmin`);
  await expect(page).toHaveURL(`${SITE}${LOGIN}`);
  await signIn(page);
  // The first page of the panel after the server starts takes longer, more so on a busy computer.
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible({ timeout: 20_000 });
  const logins = (await page.context().cookies()).filter(({ name }) => name.startsWith("sb-"));
  expect(logins.length).toBeGreaterThan(0);
  for (const cookie of logins) {
    expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax" });
    expect(cookie.expires - Date.now() / 1000).toBeLessThanOrEqual(8 * 3600);
  }
  const panel = await page.request.get(`${SITE}/sgtadmin/enquiries`);
  expect(panel.status()).toBe(200);
  expect(panel.headers()["cache-control"]).toContain("no-store");

  await page.getByRole("button", { name: "Sign out" }).first().click();
  await expect(page).toHaveURL(`${SITE}${LOGIN}`);
  expect((await page.context().cookies()).filter(({ name }) => name.startsWith("sb-"))).toEqual([]);
  await page.goBack();
  await expect(page).toHaveURL(`${SITE}${LOGIN}`);
  await expect(page.getByText("Visitor 01")).toHaveCount(0);
});

test("every failed login gets the same answer, and guessing is stopped", async ({ page }) => {
  const wrong = page.getByText("The email address or password is not correct.");
  await page.goto(`${SITE}${LOGIN}`);
  // The right password, but not an admin: no different from a wrong password.
  await signIn(page, "stranger@example.com");
  await expect(wrong).toBeVisible();
  expect((await page.context().cookies()).filter(({ name }) => name.startsWith("sb-"))).toEqual([]);

  for (let turn = 1; turn <= 6; turn++) {
    await signIn(page, "victim@example.com", `guess ${turn}`);
    await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled();
    await expect(turn <= 5 ? wrong : page.getByText("Too many tries.")).toBeVisible();
  }
  // Someone else is not locked out by that, and the right password clears the count.
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
});

test("nothing a visitor receives names the admin address or the database key", async ({ page, request }) => {
  const files = new Set<string>();
  page.on("response", (answer) => {
    if (/\/_next\/static\/.*\.js/.test(answer.url())) files.add(answer.url());
  });
  for (const path of [
    "/",
    "/products",
    "/services",
    "/projects",
    "/about",
    "/contact",
    "/request-a-quote",
    "/privacy",
  ]) {
    await page.goto(`${SITE}${path}`, { waitUntil: "networkidle" });
    expect(await page.content(), path).not.toMatch(/sgtadmin|stub-key/i);
  }
  // The rules of a form load when it is used.
  await page.goto(`${SITE}/contact`);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  expect(files.size).toBeGreaterThan(5);
  for (const file of files)
    expect(await (await request.get(file)).text(), file).not.toMatch(/sgtadmin|stub-key/i);
});
