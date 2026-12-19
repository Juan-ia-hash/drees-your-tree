import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(
  `create role anon;create role authenticated;create schema auth;
create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('app.uid',true),'')::uuid $$;
create schema storage;create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);` +
    readFileSync("supabase/migrations/202612180001_tree.sql", "utf8"),
);
await db.exec(
  readFileSync("supabase/migrations/202612180002_room.sql", "utf8"),
);
await db.exec(
  readFileSync("supabase/migrations/202612180003_rename.sql", "utf8"),
);
const role = (uid) =>
  db.exec(
    "reset role;set app.uid='" +
      uid +
      "';set role " +
      (uid ? "authenticated" : "anon"),
  );
const call = async (op, p = {}) =>
  (await db.query("select christmas($1,$2) as r", [op, JSON.stringify(p)]))
    .rows[0].r;
const a = crypto.randomUUID(),
  b = crypto.randomUUID(),
  gid = crypto.randomUUID();
await role(a);
const { id, key } = await call("create", { name: "Ana" });
assert.equal(
  (await db.query("select rename_tree($1) as name", ["Ana nueva"])).rows[0]
    .name,
  "Ana nueva",
);
await assert.rejects(db.query("select rename_tree($1)", [key]));
await call("save", {
  scene: {
    tree: { model: 2 },
    poster1: { img: crypto.randomUUID() + ".jpg" },
    r13: { blink: true },
  },
  originals: { secret: 1 },
});
await db.exec(
  "reset role;update winter.trees set unlock_at=now()+interval '1 day'",
);
await role("");
const gift = {
  id,
  gid,
  design: { color: "#ffffff", pattern: 0, ribbon: "#ff0000" },
  message: "hola",
};
await call("send", gift);
await call("send", gift);
await assert.rejects(call("save", { id }));
await assert.rejects(db.query("select * from winter.gift_messages"));
await role(b);
await call("create", { name: "B" });
const v = await call("visit", { id });
assert.equal(v.gifts.length, 1);
assert.equal(v.scene.tree.model, 2);
assert(!/secret|hola|key/.test(JSON.stringify(v)));
assert.equal((await call("mine")).name, "B");
await assert.rejects(call("open", { gid }));
await role(a);
await assert.rejects(call("open", { gid }));
await db.exec(
  "reset role;update winter.trees set unlock_at=now()-interval '1 day'",
);
await role(b);
await assert.rejects(call("open", { gid }));
await role(crypto.randomUUID());
assert.equal((await call("recover", { key })).id, id);
assert.equal(await call("open", { gid }), "hola");
assert.equal((await call("mine")).gifts[0].opened, true);
assert(!JSON.stringify(await call("visit", { id })).includes("hola"));
await role(a);
assert.equal(await call("mine"), null);
for (let i = 0; i < 5; i++) assert((await call("recover", { key })).error);
assert.match((await call("recover", { key })).error, /15/);
if (process.argv.includes("--browser")) {
  const owner = crypto.randomUUID();
  await role(owner);
  const { createServer } = await import("vite");
  const { chromium } = await import("playwright");
  const server = await createServer({
    envDir: false,
    define: {
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(
        "https://local.invalid",
      ),
      "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify("test-only"),
    },
    server: { host: "127.0.0.1", port: 5197, strictPort: true },
  });
  await server.listen();
  const browser = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    page.setDefaultTimeout(5000);
    page.on("dialog", async (d) => {
      console.log(d.message());
      await d.dismiss();
    });
    page.on("pageerror", (e) => console.error(e));
    const handle = async (route) => {
      const req = route.request();
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204 });
      if (req.url().includes("/auth/v1/signup"))
        return route.fulfill({
          json: {
            access_token: "test-only",
            refresh_token: "test-only",
            expires_in: 3600,
            token_type: "bearer",
            user: { id: owner },
          },
          headers: { "Access-Control-Allow-Origin": "*" },
        });
      const { op, p } = req.postDataJSON();
      const result = await call(op, p);
      await route.fulfill({
        json: result,
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    };
    const editor = await browser.newPage();
    await editor.route("https://local.invalid/**", handle);
    await page.route("https://local.invalid/**", handle);
    await editor.goto("http://127.0.0.1:5197/");
    await editor.locator("input").fill("Nieve");
    await editor.getByText("Crear mi árbol").click();
    await editor.getByText("Mis regalos (0)").waitFor({ timeout: 6000 });
    const fresh = await call("mine");
    await page.goto("http://127.0.0.1:5197/tree/" + fresh.id);
    await page.getByText("Dejar mi regalo").tap();
    await page.getByText("Lunares").tap();
    await page.locator("textarea").fill("¡Feliz Navidad!");
    await page.getByText("Colocar regalo bajo el árbol").tap();
    await page.getByText("¡Regalo colocado!").waitFor();
    await page.getByText("1 regalo recibido").waitFor();
    assert.equal(await page.locator("canvas[data-gifts='1']").count(), 1);
    await editor.getByText("Mis regalos (1)").waitFor({ timeout: 12000 });
    assert.equal(await editor.locator("canvas[data-gifts='1']").count(), 1);
    console.log("Visitante OK");
  } finally {
    await browser.close();
    await server.close();
  }
}
await db.close();
console.log("PostgreSQL OK");
