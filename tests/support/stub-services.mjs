import { generateKeyPairSync, randomUUID, sign } from "node:crypto";
import { rmSync } from "node:fs";
import { createServer } from "node:http";

/**
 * The website keeps what it read from the database on the disk. After a run that was stopped half way, the
 * next one would start with that run's content.
 */
rmSync(".next/cache/fetch-cache", { recursive: true, force: true });

/** Stand-ins for Supabase, Resend and Google Gemini, used only by the tests. */
const state = {
  emailFails: false,
  databaseFails: false,
  /** On: the database takes no more enquiries this hour. */
  isFull: false,
  emails: [],
  writes: [],
  categories: [],
  /** What the AI does next. Status 0 drops the connection. "answer" is the text it writes. */
  ai: { status: 200, answer: "{}" },
  aiRequests: [],
  /** Off: writes are only written down, so tests cannot affect each other. On: they also change the rows. */
  keepsChanges: false,
  /** On: without the follow-ups, notes and history that came later. */
  isOldDatabase: false,
  /** The name of a table that cannot be read for the moment, such as "services". "every" is all of them. */
  brokenTable: "",
  /** How logins were ended: "local" is this browser, "others" is every other device. */
  logouts: [],
  /** On: nobody can sign in or out, because the login service does not answer. */
  loginFails: false,
};

/** One admin login. The key is made up at each start, so the login works nowhere else. */
const ADMIN = { id: "00000000-0000-4000-8000-000000000001", email: "admin@example.com" };
/** A real login without rights, as anyone would have who signed up by themselves. */
const STRANGER = { id: "00000000-0000-4000-8000-000000000002", email: "stranger@example.com" };
const PASSWORD = "stub-only";
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const keySet = { keys: [{ ...publicKey.export({ format: "jwk" }), kid: "stub", alg: "ES256", use: "sig" }] };
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
let details = {};

const user = (who) => ({
  ...who,
  aud: "authenticated",
  role: "authenticated",
  app_metadata: {},
  user_metadata: details,
  created_at: "2026-01-01T00:00:00Z",
});

function session(who, lifetime = 3600) {
  const expiresAt = Math.floor(Date.now() / 1000) + lifetime;
  const claims = `${encode({ alg: "ES256", typ: "JWT", kid: "stub" })}.${encode({
    sub: who.id,
    email: who.email,
    exp: expiresAt,
    role: "authenticated",
    aud: "authenticated",
    user_metadata: details,
  })}`;
  const signature = sign("sha256", Buffer.from(claims), { key: privateKey, dsaEncoding: "ieee-p1363" });
  return {
    access_token: `${claims}.${signature.toString("base64url")}`,
    refresh_token: `stub-${who.id}`,
    token_type: "bearer",
    expires_in: lifetime,
    expires_at: expiresAt,
    user: user(who),
  };
}

const picture = {
  src: "/images/projects/pool-filter-valves.webp",
  alt: "Pool filter",
  width: 885,
  height: 590,
};
const listed = { sort_order: 1, is_published: true, created_at: "2026-11-01T08:00:00.000Z" };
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
/** One model of the database-only product. */
const model = {
  id: "00000000-0000-4000-8000-0000000000b4",
  product_id: product.id,
  name: "Database Only Model 100 LPH",
  short_description: "A model that exists only in the test database.",
  capacity: "100 LPH",
  price: null,
  images: [picture],
  specifications: [{ label: "Operating pressure", value: "50 to 80 PSI" }],
  features: ["Auto shut-off"],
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
/** A group of the blog with a post in it, and one without. */
const blogCategories = [
  { id: "00000000-0000-4000-8000-0000000000d1", slug: "test-guides", name: "Test Guides" },
  { id: "00000000-0000-4000-8000-0000000000d2", slug: "empty-group", name: "Empty Group" },
].map((category, index) => ({ ...category, description: "", sort_order: (index + 1) * 10 }));
/** What a post has when nothing more was filled in, as the real table fills it in. */
const POST_DEFAULTS = {
  category_id: null,
  author: null,
  takeaways: [],
  faqs: [],
  related_product_ids: [],
  related_service_ids: [],
  related_post_ids: [],
  share_image: null,
  canonical_url: null,
  is_featured: false,
};
/** Three blog posts: one that visitors can read, one that waits for its date and one that is not finished. */
const post = {
  ...POST_DEFAULTS,
  category_id: blogCategories[0].id,
  id: "00000000-0000-4000-8000-0000000000c1",
  slug: "database-only-post",
  name: "Database Only Post",
  short_description: "A post that exists only in the test database.",
  body: "The first paragraph.\n\n## A heading\n\n- One point\n- Another point with a [link](/products)",
  image: picture,
  seo_title: null,
  seo_description: null,
  is_published: true,
  publish_at: "2026-11-02T03:30:00.000Z",
  created_at: "2026-11-01T08:00:00.000Z",
  updated_at: "2026-11-01T08:00:00.000Z",
};
const waitingPost = {
  ...post,
  id: "00000000-0000-4000-8000-0000000000c2",
  slug: "waiting-post",
  name: "Waiting Post",
  publish_at: "2099-01-01T03:30:00.000Z",
};
const draftPost = {
  ...post,
  id: "00000000-0000-4000-8000-0000000000c3",
  slug: "draft-post",
  name: "Draft Post",
  body: "",
  image: null,
  is_published: false,
  publish_at: null,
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
    follow_up_at: null,
    follow_up_note: "",
    search_text: `${name} ${phone.replace(/\D/g, "")} ${product.name}`.toLowerCase(),
    created_at: new Date(Date.UTC(2026, 10, 23) - index * 3_600_000).toISOString(),
  };
});
const summary = {
  products: { total: 1, visible: 1 },
  services: { total: 0, visible: 0 },
  projects: { total: 1, visible: 1 },
  clients: { total: 1, visible: 1 },
  models: { total: 1, visible: 1 },
  faqs: { total: 2, visible: 1 },
  posts: { total: 3, visible: 1 },
  // 30 days up to today: 5 enquiries on the tenth day and 2 on the last one.
  trend: Array.from({ length: 30 }, (_, index) => ({
    day: new Date(Date.now() - (29 - index) * 86_400_000).toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    }),
    count: { 9: 5, 29: 2 }[index] ?? 0,
  })),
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

/** Photos added by a test that keeps its changes, so that visitors really see them. */
const uploads = new Map();

/** The same rows again before each test that keeps its changes. */
const firstRows = {};

/** The services table is empty: the saved copy must not fill the gap. */
const tables = {
  products: [product],
  services: [],
  product_models: [model],
  projects: [project],
  clients: [client],
  faqs: [faq],
  blog_posts: [post, waitingPost, draftPost],
  blog_categories: blogCategories,
  /** An address the live post had before, and one of the post that waits. */
  blog_redirects: [
    { old_slug: "old-post", post_id: post.id },
    { old_slug: "old-waiting-post", post_id: waitingPost.id },
  ],
  site_settings: [settings],
  page_seo: [{ path: "/about", title: "Database about title", description: "Database about text." }],
  enquiries,
  enquiry_notes: [],
  enquiry_events: [],
  admin_users: [{ user_id: ADMIN.id }],
};
Object.assign(firstRows, structuredClone(tables));

const isWanted = (row, [column, filter]) => {
  // "(name.ilike.*tds*,body.ilike.*tds*)": one of them is enough.
  if (column === "or")
    return filter
      .slice(1, -1)
      .split(",")
      .some((part) => {
        const [name, , pattern] = part.split(".");
        return String(row[name]).toLowerCase().includes(pattern.replaceAll("*", "").toLowerCase());
      });
  const value = String(row[column]);
  if (filter.startsWith("eq.")) return value === filter.slice(3);
  if (filter.startsWith("ilike.")) return value.includes(filter.slice(6).replaceAll("%", ""));
  if (filter.startsWith("gte.")) return value >= new Date(filter.slice(4)).toISOString();
  if (filter.startsWith("lte.")) return row[column] !== null && new Date(value) <= new Date(filter.slice(4));
  if (filter.startsWith("lt.")) return value < new Date(filter.slice(3)).toISOString();
  if (filter.startsWith("in.(")) return filter.slice(4, -1).replaceAll('"', "").split(",").includes(value);
  return true;
};

/** What a visitor may read, as the rules of the real database say it. A scheduled post is there from its date. */
const isOnWebsite = (table, row) => {
  if (table === "blog_redirects") {
    const goal = tables.blog_posts.find(({ id }) => id === row.post_id);
    return Boolean(goal) && isOnWebsite("blog_posts", goal);
  }
  return row.is_published !== false && (table !== "blog_posts" || new Date(row.publish_at) <= new Date());
};

/** The words of a text without its marks, see "word_count" in supabase/1_schema.sql. */
const countWords = (body) =>
  body
    .replace(/(^|\n)[ \t]*(#{2,3}|[-*•>]|!!)[ \t]+|\||-{3,}|!\[[^\]]*\]\([^)]*\)/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

/** What the real database does after a post was saved: one post at the top, and the old address is kept. */
function afterPost(row, old) {
  if (row.is_featured)
    for (const other of tables.blog_posts) if (other.id !== row.id) other.is_featured = false;
  if (!old || old.slug === row.slug) return;
  tables.blog_redirects = tables.blog_redirects.filter(
    ({ old_slug }) => ![old.slug, row.slug].includes(old_slug),
  );
  if (isOnWebsite("blog_posts", old)) tables.blog_redirects.push({ old_slug: old.slug, post_id: row.id });
}

/** What the real database does with a blog post before it keeps it, see date_blog_post in supabase/1_schema.sql. */
function datePost(row, old) {
  if (!row.is_published || row.publish_at) return;
  const now = new Date().toISOString();
  row.publish_at = old?.publish_at && old.publish_at <= now ? old.publish_at : now;
}
const isUnfinished = (row) =>
  row.is_published && !(row.short_description?.trim() && row.body?.trim() && row.image);

/** The short forms the lists ask for: the first photo, the models, and what an item belongs to. */
function withNames(table, row) {
  const short = { image: row.images?.[0] ?? null, ...row };
  if (table === "products") {
    const category = state.categories.find(({ id }) => id === row.category_id);
    const models = tables.product_models.filter(({ product_id }) => product_id === row.id);
    return {
      ...short,
      category: category ? { name: category.name } : null,
      models: models.map((model) => ({ ...model, image: model.images[0] ?? null })),
    };
  }
  if (table === "services") return short;
  if (table === "blog_posts") return { ...row, word_count: countWords(row.body) };
  if (table === "product_models") {
    const parent = tables.products.find(({ id }) => id === row.product_id);
    return { ...short, product: parent ? { name: parent.name } : null };
  }
  return row;
}

/** "follow_up_at.asc.nullslast,created_at.desc" as the real database understands it. */
function inOrder(rows, order) {
  if (!order) return rows;
  const rules = order.split(",").map((rule) => rule.split("."));
  return rows.toSorted((one, other) => {
    for (const [column, direction, nulls] of rules) {
      const [first, second] = [one[column] ?? null, other[column] ?? null];
      if (first === second) continue;
      const missing = nulls === "nullsfirst" ? -1 : 1;
      if (first === null) return missing;
      if (second === null) return -missing;
      const difference = typeof first === "number" ? first - second : String(first).localeCompare(second);
      if (difference !== 0) return direction === "desc" ? -difference : difference;
    }
    return 0;
  });
}

/** The figures of the dashboard follow the rows only while changes are kept. */
function summaryNow() {
  if (!state.keepsChanges) return summary;
  const shown = (table) => ({
    total: tables[table].length,
    visible: tables[table].filter((row) => row.is_published).length,
  });
  const withStatus = (status) => tables.enquiries.filter((row) => row.status === status);
  return {
    ...summary,
    products: shown("products"),
    services: shown("services"),
    projects: shown("projects"),
    clients: shown("clients"),
    models: shown("product_models"),
    faqs: shown("faqs"),
    posts: {
      total: tables.blog_posts.length,
      visible: tables.blog_posts.filter((row) => isOnWebsite("blog_posts", row)).length,
    },
    enquiries: {
      ...summary.enquiries,
      new: withStatus("new").length,
      contacted: withStatus("contacted").length,
      total: tables.enquiries.length,
    },
    pending: withStatus("new").slice(0, 5),
  };
}

/** The history the real database writes itself, see log_enquiry_change in supabase/1_schema.sql. */
function record(enquiryId, kind, detail = "") {
  const id = tables.enquiry_events.length + 1;
  const created_at = new Date().toISOString();
  tables.enquiry_events.push({ id, enquiry_id: enquiryId, kind, detail, created_at });
}

function recordChange(old, now) {
  if (now.follow_up_at !== old.follow_up_at) {
    const kind = !now.follow_up_at ? "removed" : !old.follow_up_at ? "set" : "moved";
    record(now.id, `follow_up_${kind}`, now.follow_up_at ?? "");
    if (now.follow_up_at && now.status === "follow_up") return;
  }
  if (now.status !== old.status) record(now.id, "status", now.status);
}

/** One enquiry with everything around it, the newest first, as the real database answers. */
function enquiryDetails(id) {
  const list = tables.enquiries.toSorted((one, other) => other.created_at.localeCompare(one.created_at));
  const place = list.findIndex((row) => row.id === id);
  if (place < 0) return null;
  const beside = (row) => (row ? { id: row.id, name: row.name } : null);
  const own = (table) => tables[table].filter((row) => row.enquiry_id === id);
  return {
    enquiry: list[place],
    notes: own("enquiry_notes").toReversed(),
    events: own("enquiry_events"),
    previous: beside(list[place - 1]),
    next: beside(list[place + 1]),
  };
}

const byPlace = (one, other) => one.sort_order - other.sort_order;

/** What a real database would do with this write. Answers with the rows it touched. */
function change(table, method, params, body) {
  const matches = (row) => [...params].every((filter) => isWanted(row, filter));
  const now = new Date().toISOString();
  if (method === "DELETE") {
    const gone = tables[table].filter(matches);
    if (table === "blog_categories")
      for (const row of tables.blog_posts)
        if (gone.some(({ id }) => id === row.category_id)) row.category_id = null;
    tables[table] = tables[table].filter((row) => !matches(row));
    if (table === "enquiry_notes") for (const row of gone) record(row.enquiry_id, "note_deleted");
    return gone;
  }
  if (method === "PATCH") {
    const touched = tables[table].filter(matches);
    for (const row of touched) {
      const old = { ...row };
      Object.assign(row, body, { updated_at: now });
      if (table === "blog_posts") {
        datePost(row, old);
        afterPost(row, old);
      }
      if (table === "enquiries") recordChange(old, row);
      if (table === "enquiry_notes") record(row.enquiry_id, "note_edited");
    }
    return touched;
  }
  return [body].flat().map((values) => {
    const key = table === "page_seo" ? "path" : "id";
    const old = tables[table].find((row) => row[key] === values[key] && values[key] !== undefined);
    if (old) return Object.assign(old, values, { updated_at: now });
    // A column that is not filled in is empty, not missing.
    const isItem = ["products", "services", "blog_posts"].includes(table);
    const row = {
      ...(key === "id" && { id: randomUUID() }),
      ...(isItem && { seo_title: null, seo_description: null }),
      created_at: now,
      updated_at: now,
      ...values,
    };
    if (table === "enquiries")
      Object.assign(row, {
        status: "new",
        follow_up_at: null,
        search_text: `${row.name} ${row.item}`.toLowerCase(),
      });
    if (table === "enquiry_notes") record(row.enquiry_id, "note_added");
    tables[table].push(row);
    if (table === "blog_posts") {
      Object.assign(row, { ...POST_DEFAULTS, ...row });
      datePost(row);
      afterPost(row);
    }
    return row;
  });
}

createServer(async (request, response) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const bytes = Buffer.concat(chunks);
  const body = bytes.toString();
  const { pathname, search, searchParams } = new URL(request.url, "http://localhost");
  const reply = (status, data, headers = {}) => {
    response.writeHead(status, { "content-type": "application/json", ...headers });
    response.end(JSON.stringify(data));
  };
  // Changes are written down for the tests to read. The rows stay as they are, so tests cannot affect each other.
  const remember = (table, values) =>
    state.writes.push({ method: request.method, table, search, body: values ?? null });

  if (pathname === "/control") {
    if (request.method === "POST") {
      const { rows, ...rest } = JSON.parse(body);
      Object.assign(state, rest);
      // "rows" fills tables with a test's own content. "first" puts the usual rows back.
      Object.assign(tables, structuredClone(rows === "first" ? firstRows : (rows ?? {})));
    }
    return reply(200, searchParams.has("rows") ? { tables } : state);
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

  if (pathname === "/rest/v1/rpc/enquiry_details") {
    // A database that has not been updated yet.
    if (state.isOldDatabase) return reply(404, { code: "PGRST202", message: "stub: no such function" });
    return reply(200, enquiryDetails(JSON.parse(body).enquiry));
  }
  if (pathname === "/rest/v1/rpc/dashboard_summary") return reply(200, summaryNow());
  if (pathname === "/rest/v1/rpc/save_order") {
    const { list, ids } = JSON.parse(body);
    remember("save_order", { list, ids });
    if (state.keepsChanges) {
      const rows = list === "categories" ? state.categories : tables[list];
      for (const row of rows) row.sort_order = (ids.indexOf(row.id) + 1) * 10;
    }
    return reply(200, null);
  }
  const table = /^\/rest\/v1\/(\w+)$/.exec(pathname)?.[1];
  if (table && state.brokenTable === "every" && request.method === "GET")
    return reply(503, { code: "PGRST002", message: "stub: the database is away" });
  if (table === "categories") {
    if (request.method === "GET") return reply(200, state.categories.toSorted(byPlace));
    if (!state.keepsChanges) return reply(200, [{ id: randomUUID() }]);
    remember(table, body ? JSON.parse(body) : null);
    const name = request.method === "POST" && JSON.parse(body).name;
    if (state.categories.some((row) => row.name === name))
      return reply(409, { code: "23505", message: "stub: this name is taken" });
    tables.categories = state.categories;
    const [changed] = change(table, request.method, searchParams, body ? JSON.parse(body) : null);
    state.categories = tables.categories;
    delete tables.categories;
    return reply(200, changed ? [changed] : []);
  }
  if (table && table === state.brokenTable)
    return reply(500, { code: "XX000", message: "stub: this table cannot be read" });
  if (table && table in tables) {
    if (state.isOldDatabase && search.includes("follow_up_at"))
      return reply(400, { code: "42703", message: "stub: no such column" });
    if (request.method === "POST" && table === "enquiries" && state.databaseFails)
      return reply(500, { code: "XX000", message: "stub failure" });
    if (request.method === "POST" && table === "enquiries" && state.isFull)
      return reply(429, { code: "PT429", message: "stub: too many enquiries" });
    if (!["GET", "HEAD"].includes(request.method)) {
      remember(table, body ? JSON.parse(body) : null);
      if (state.keepsChanges) {
        // The database keeps a product as long as models belong to it.
        const isInUse =
          table === "products" &&
          request.method === "DELETE" &&
          tables.product_models.some((row) =>
            isWanted({ id: row.product_id }, ["id", searchParams.get("id")]),
          );
        if (isInUse) return reply(409, { code: "23503", message: "stub: still in use" });
        if (table === "blog_posts" && body) {
          const before = tables.blog_posts.filter((row) =>
            [...searchParams].every((filter) => isWanted(row, filter)),
          );
          const values = JSON.parse(body);
          const after =
            request.method === "PATCH" ? before.map((row) => ({ ...row, ...values })) : [values].flat();
          if (after.some(isUnfinished))
            return reply(400, { code: "23514", message: "stub: complete_before_live" });
        }
        const changed = change(table, request.method, searchParams, body ? JSON.parse(body) : null);
        if (request.headers.accept?.includes("vnd.pgrst.object")) return reply(200, changed[0] ?? null);
        return reply(200, changed);
      }
    }
    // The menu of the panel is read back from here after saving.
    if (request.method === "POST" && table === "site_settings")
      tables.site_settings[0].hidden_menus = JSON.parse(body).hidden_menus;
    // Row level security: without a login only what is on the website can be read.
    const isVisitor = !request.headers.authorization?.includes(".");
    const found = tables[table]
      .filter((row) => !isVisitor || isOnWebsite(table, row))
      .filter((row) => [...searchParams].every((filter) => isWanted(row, filter)))
      .map((row) => withNames(table, row));
    const first = Number(searchParams.get("offset") ?? 0);
    const rows = inOrder(found, searchParams.get("order")).slice(
      first,
      first + Number(searchParams.get("limit") ?? found.length),
    );
    if (request.headers.accept?.includes("vnd.pgrst.object")) return reply(200, rows[0] ?? tables[table][0]);
    const range = rows.length > 0 ? `${first}-${first + rows.length - 1}` : "*";
    return reply(200, rows, { "content-range": `${range}/${found.length}` });
  }

  if (pathname.startsWith("/storage/v1/object/public/") && uploads.has(pathname.split("/public")[1])) {
    response.writeHead(200, { "content-type": "image/webp" });
    return response.end(uploads.get(pathname.split("/public")[1]));
  }
  if (pathname.startsWith("/storage/v1/object/") && request.method === "POST" && state.keepsChanges)
    uploads.set(pathname.slice("/storage/v1/object".length), bytes);
  if (pathname.startsWith("/storage/v1/object/") && request.method === "DELETE")
    remember("photos", JSON.parse(body).prefixes);
  if (pathname.startsWith("/storage/v1/object/")) return reply(200, { Key: pathname, Id: "stub" });
  if (pathname === "/auth/v1/.well-known/jwks.json") return reply(200, keySet);
  if (pathname === "/auth/v1/token") {
    if (state.loginFails) return reply(503, { msg: "stub: out of service" });
    const { email, password, refresh_token: old } = JSON.parse(body);
    const who = [ADMIN, STRANGER].find((one) => old === `stub-${one.id}` || one.email === email);
    if (who && (old || password === PASSWORD))
      return reply(200, session(who, Number(searchParams.get("lifetime") ?? 3600)));
  }
  if (pathname === "/auth/v1/user") {
    const token = request.headers.authorization?.split(".")[1] ?? "";
    const { sub } = JSON.parse(Buffer.from(token, "base64url").toString());
    const who = sub === ADMIN.id ? ADMIN : STRANGER;
    if (request.method === "PUT") {
      const { data, ...rest } = JSON.parse(body);
      details = { ...details, ...data };
      remember("login", { ...rest, ...(data && { data }) });
    }
    return reply(200, user(who));
  }
  if (pathname === "/auth/v1/logout") {
    if (state.loginFails) return reply(503, { msg: "stub: out of service" });
    state.logouts.push(searchParams.get("scope"));
    return response.writeHead(204).end();
  }
  if (pathname.startsWith("/auth/v1/"))
    return reply(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
  return reply(404, {});
}).listen(3999, "127.0.0.1");
