import { createServer } from "node:http";

/** Stand-ins for Supabase and Resend, used only by the tests. */
const state = { emailFails: false, emails: [] };

const product = {
  id: "00000000-0000-4000-8000-0000000000aa",
  slug: "database-only-product",
  name: "Database Only Product",
  category_id: null,
  service_id: null,
  short_description: "Exists only in the test database.",
  description: "",
  images: [],
  capacity_label: null,
  capacity_min_lph: null,
  capacity_max_lph: null,
  features: [],
  specifications: [],
  applications: [],
  seo_title: null,
  seo_description: null,
  sort_order: 1,
  is_published: true,
};
/** One published product and no services: the saved copy must not fill the gaps. */
const tables = { categories: [], products: [product], services: [] };

createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString();
  const { pathname } = new URL(request.url, "http://localhost");
  const reply = (status, data) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(data));
  };

  if (pathname === "/control") {
    if (request.method === "POST") Object.assign(state, JSON.parse(body));
    return reply(200, state);
  }
  if (pathname === "/emails") {
    if (state.emailFails)
      return reply(500, { name: "application_error", message: "stub failure", statusCode: 500 });
    state.emails.push(JSON.parse(body));
    return reply(200, { id: "stub-email" });
  }
  const table = /^\/rest\/v1\/(\w+)$/.exec(pathname)?.[1];
  if (table && table in tables) return reply(200, tables[table]);
  if (pathname.startsWith("/auth/v1/"))
    return reply(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
  return reply(404, {});
}).listen(3999, "127.0.0.1");
