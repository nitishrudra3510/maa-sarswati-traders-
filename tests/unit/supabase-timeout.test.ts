// Run with: npm run test:resilience. Uses a fake Supabase server on this computer, no network needed.
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { createClient } from "@supabase/supabase-js";
import { createSupabaseFetch } from "../../src/lib/supabase/fetch.ts";

const hits: Record<string, number> = {};
let server: Server;
let base: string;

before(async () => {
  server = createServer((req, res) => {
    const path = (req.url ?? "").split("?")[0] ?? "";
    hits[path] = (hits[path] ?? 0) + 1;
    const first = hits[path] === 1;
    const json = () => { res.writeHead(200, { "content-type": "application/json" }); res.end("[]"); };
    if (path.includes("hang")) return; // never answers
    if (path.endsWith("/slow-once") || path.endsWith("/rpc/create_enquiry")) return first ? undefined : json();
    if (path.endsWith("/down-once") && first) { res.writeHead(503); return res.end(); }
    json();
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => { server.closeAllConnections(); server.close(); });

const f = createSupabaseFetch({ timeoutMs: 300 });

test("a request that never answers fails after the timeout, not never", async () => {
  const t = Date.now();
  await assert.rejects(f(`${base}/rest/v1/hang`), /did not answer within/);
  assert.ok(Date.now() - t < 2000);
  assert.equal(hits["/rest/v1/hang"], 2, "a read is tried twice (original plus one retry)");
});

test("a slow read works on its single retry", async () => {
  const res = await f(`${base}/rest/v1/slow-once`);
  assert.equal(res.status, 200);
  assert.equal(hits["/rest/v1/slow-once"], 2);
});

test("a 503 on a read is retried once", async () => {
  const res = await f(`${base}/rest/v1/down-once`);
  assert.equal(res.status, 200);
  assert.equal(hits["/rest/v1/down-once"], 2);
});

test("a write is never retried", async () => {
  const url = `${base}/rest/v1/rpc/hang_write`;
  const slow = createSupabaseFetch({ timeoutMs: 200 });
  await assert.rejects(slow(url, { method: "POST", body: "{}" }), /did not answer/);
  assert.equal(hits["/rest/v1/rpc/hang_write"], 1);
});

test("create_enquiry is retried, and only that write", async () => {
  const res = await f(`${base}/rest/v1/rpc/create_enquiry`, { method: "POST", body: "{}" });
  assert.equal(res.status, 200);
  assert.equal(hits["/rest/v1/rpc/create_enquiry"], 2);
});

test("a real Supabase client gives an error answer instead of hanging", async () => {
  const db = createClient(base, "key", { auth: { persistSession: false }, global: { fetch: f }, db: { retry: false } });
  const t = Date.now();
  const { error } = await db.from("hang").select("*");
  assert.ok(error, "an error is returned");
  assert.ok(Date.now() - t < 2000);
});
