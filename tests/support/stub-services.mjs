import { generateKeyPairSync, sign } from "node:crypto";
import { createServer } from "node:http";

/** Stand-ins for Supabase, Resend and Google Gemini, used only by the tests. */
const state = {
  emailFails: false,
  databaseFails: false,
  emails: [],
  writes: [],
  categories: [],
  /** What the AI does next. Status 0 drops the connection. "answer" is the text it writes. */
  ai: { status: 200, answer: "{}" },
  aiRequests: [],
};

/** One admin login. The key is made up at each start, so the login works nowhere else. */
const ADMIN = { id: "00000000-0000-4000-8000-000000000001", email: "admin@example.com" };
const PASSWORD = "stub-only";
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const keySet = { keys: [{ ...publicKey.export({ format: "jwk" }), kid: "stub", alg: "ES256", use: "sig" }] };
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
let details = {};

const user = () => ({
  ...ADMIN,
  aud: "authenticated",
  role: "authenticated",
  app_metadata: {},
  user_metadata: details,
  created_at: "2026-01-01T00:00:00Z",
});

function session() {
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const claims = `${encode({ alg: "ES256", typ: "JWT", kid: "stub" })}.${encode({
    sub: ADMIN.id,
    email: ADMIN.email,
    exp: expiresAt,
    role: "authenticated",
    aud: "authenticated",
    user_metadata: details,
  })}`;
  const signature = sign("sha256", Buffer.from(claims), { key: privateKey, dsaEncoding: "ieee-p1363" });
  return {
    access_token: `${claims}.${signature.toString("base64url")}`,
    refresh_token: "stub",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: expiresAt,
    user: user(),
  };
}

const picture = {
  src: "/images/projects/pool-filter-valves.webp",
  alt: "Pool filter",
  width: 885,
  height: 590,
};
const listed = { sort_order: 1, is_published: true };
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
  ...listed,
};
const project = {
  id: "00000000-0000-4000-8000-0000000000b1",
  headline: "777 LPH",
  title: "Database Only Project",
  group_name: "Test projects",
  product_id: null,
  image: picture,
  focus: "50% 50%",
  show_on_home: true,
  ...listed,
};
const client = {
  id: "00000000-0000-4000-8000-0000000000b2",
  name: "Database Only Client",
  detail: null,
  logo: { ...picture, alt: "Database Only Client logo" },
  ...listed,
};
const faq = {
  id: "00000000-0000-4000-8000-0000000000b3",
  question: "Is this question from the database?",
  answer: "Yes, it is.",
  link_label: "See all products",
  link_href: "/products",
  ...listed,
};
const settings = {
  id: true,
  company_name: "Database Water Company",
  email: "hello@example.com",
  phone: "+919800000001",
  phone_secondary: null,
  whatsapp_number: "+919800000002",
  whatsapp_message: "Hello",
  address_street: "1 Test Road",
  address_city: "Testnagar",
  address_region: "Gujarat",
  address_postal_code: "382421",
  hours: { Monday: { opens: "10:00", closes: "17:00" } },
  areas_served: ["Testnagar"],
  facebook_url: null,
  instagram_url: null,
  map_embed_url: null,
  inquiry_emails: ["inbox@example.com", "second@example.com"],
  hidden_menus: [],
};
/** 23 enquiries, the first one new: enough for two pages. */
const enquiries = Array.from({ length: 23 }, (_, index) => {
  const name = `Visitor ${String(index + 1).padStart(2, "0")}`;
  // Visitor 03 left +91 out, as many people do.
  const phone = index === 2 ? "9876543202" : `+91 98765 ${43200 + index}`;
  return {
    id: `00000000-0000-4000-8000-0000000001${String(index + 1).padStart(2, "0")}`,
    kind: index === 1 ? "contact" : "quote",
    name,
    phone,
    email: "visitor@example.com",
    company: "",
    item: index === 1 ? "" : product.name,
    capacity: "250 LPH",
    location: "Sargasan",
    message: "Please call me in the evening.",
    status: index === 0 ? "new" : "closed",
    note: "",
    search_text: `${name} ${phone.replace(/\D/g, "")} ${product.name}`.toLowerCase(),
    created_at: new Date(Date.UTC(2026, 10, 23) - index * 3_600_000).toISOString(),
  };
});
const summary = {
  products: { total: 1, visible: 1 },
  services: { total: 0, visible: 0 },
  projects: { total: 1, visible: 1 },
  clients: { total: 1, visible: 1 },
  enquiries: { new: 1, contacted: 0, total: 23, this_month: 7, last_month: 16 },
  pending: [enquiries[0]],
  most_asked: [{ item: product.name, count: 22 }],
  activity: [
    {
      id: 2,
      area: "faqs",
      action: "hidden",
      item_id: faq.id,
      item_name: faq.question,
      created_at: enquiries[0].created_at,
    },
    {
      id: 1,
      area: "page_seo",
      action: "changed",
      item_id: null,
      item_name: "/about",
      created_at: enquiries[1].created_at,
    },
  ],
};

/** The services table is empty: the saved copy must not fill the gap. */
const tables = {
  products: [product],
  services: [],
  projects: [project],
  clients: [client],
  faqs: [faq],
  site_settings: [settings],
  page_seo: [{ path: "/about", title: "Database about title", description: "Database about text." }],
  enquiries,
  admin_users: [{ user_id: ADMIN.id }],
};

const isWanted = (row, [column, filter]) => {
  const value = String(row[column]);
  if (filter.startsWith("eq.")) return value === filter.slice(3);
  if (filter.startsWith("ilike.")) return value.includes(filter.slice(6).replaceAll("%", ""));
  if (filter.startsWith("in.(")) return filter.slice(4, -1).replaceAll('"', "").split(",").includes(value);
  return true;
};

createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString();
  const { pathname, search, searchParams } = new URL(request.url, "http://localhost");
  const reply = (status, data, headers = {}) => {
    response.writeHead(status, { "content-type": "application/json", ...headers });
    response.end(JSON.stringify(data));
  };
  // Changes are written down for the tests to read. The rows stay as they are, so tests cannot affect each other.
  const remember = (table, values) =>
    state.writes.push({ method: request.method, table, search, body: values ?? null });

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

  if (pathname === "/v1beta/interactions") {
    state.aiRequests.push({ key: request.headers["x-goog-api-key"], body: JSON.parse(body) });
    const { status, answer, reason } = state.ai;
    if (state.ai.busyModel === JSON.parse(body).model) return reply(503, { error: { code: "unavailable" } });
    if (status === 0) return request.socket.destroy();
    if (status !== 200) return reply(status, [{ error: { code: status, details: [{ reason }] } }]);
    return reply(200, {
      status: "completed",
      steps: [{ type: "thought" }, { type: "model_output", content: [{ type: "text", text: answer }] }],
    });
  }

  if (pathname === "/rest/v1/rpc/dashboard_summary") return reply(200, summary);
  if (pathname === "/rest/v1/rpc/save_order") {
    remember("save_order", JSON.parse(body));
    return reply(200, null);
  }
  const table = /^\/rest\/v1\/(\w+)$/.exec(pathname)?.[1];
  if (table === "categories" && request.method === "GET") return reply(200, state.categories);
  if (table && table in tables) {
    if (request.method === "POST" && table === "enquiries" && state.databaseFails)
      return reply(500, { code: "XX000", message: "stub failure" });
    if (!["GET", "HEAD"].includes(request.method)) remember(table, body ? JSON.parse(body) : null);
    // The menu of the panel is read back from here after saving.
    if (request.method === "POST" && table === "site_settings")
      settings.hidden_menus = JSON.parse(body).hidden_menus;
    const found = tables[table].filter((row) => [...searchParams].every((filter) => isWanted(row, filter)));
    const first = Number(searchParams.get("offset") ?? 0);
    const rows = found.slice(first, first + Number(searchParams.get("limit") ?? found.length));
    if (request.headers.accept?.includes("vnd.pgrst.object")) return reply(200, rows[0] ?? tables[table][0]);
    const range = rows.length > 0 ? `${first}-${first + rows.length - 1}` : "*";
    return reply(200, rows, { "content-range": `${range}/${found.length}` });
  }

  if (pathname.startsWith("/storage/v1/object/")) return reply(200, { Key: pathname, Id: "stub" });
  if (pathname === "/auth/v1/.well-known/jwks.json") return reply(200, keySet);
  if (pathname === "/auth/v1/token") {
    const { email, password } = JSON.parse(body);
    const isRefresh = searchParams.get("grant_type") === "refresh_token";
    if (isRefresh || (email === ADMIN.email && password === PASSWORD)) return reply(200, session());
  }
  if (pathname === "/auth/v1/user") {
    if (request.method === "PUT") {
      const { data, ...rest } = JSON.parse(body);
      details = { ...details, ...data };
      remember("login", { ...rest, ...(data && { data }) });
    }
    return reply(200, user());
  }
  if (pathname === "/auth/v1/logout") return response.writeHead(204).end();
  if (pathname.startsWith("/auth/v1/"))
    return reply(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
  return reply(404, {});
}).listen(3999, "127.0.0.1");
