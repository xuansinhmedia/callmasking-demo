import { Hono } from "hono";
import { z } from "zod";
import { action, form, type Order, type Call } from "../packages/contracts";
import { labelFixture } from "./simulator";
type Role = "shop" | "A1" | "A2" | "receiver";
type Env = {
  Bindings: { DB: D1Database; CALL_PROVIDER: string };
  Variables: { role: Role };
};
const app = new Hono<Env>();
const now = () => Date.now();
const publicOrder = (row: Order & { fixture: number }) => {
  const {
    id,
    name,
    address,
    item,
    grams,
    cod,
    fragile,
    service,
    pickup,
    note,
    state,
    courier,
    version,
    created,
    due,
  } = row;
  return {
    id,
    name,
    address,
    item,
    grams,
    cod,
    fragile,
    service,
    pickup,
    note,
    state,
    courier,
    version,
    created,
    due,
    ...labelFixture(row.fixture),
  };
};
type Row = Parameters<typeof publicOrder>[0];
async function expire(db: D1Database) {
  const t = now();
  await db
    .prepare(
      "UPDATE calls SET result=CASE WHEN answered IS NULL THEN 'missed' ELSE 'answered' END,ended=CASE WHEN answered IS NULL THEN created+30000 ELSE answered+300000 END WHERE result IS NULL AND COALESCE(answered+300000,created+30000)<=?",
    )
    .bind(t)
    .run();
}
const activeCall = (db: D1Database) =>
  db
    .prepare("SELECT id,oid,created,answered FROM calls WHERE result IS NULL")
    .first<Call>();
app.use("*", async (c, next) => {
  c.header("Cache-Control", "no-store");
  const url = new URL(c.req.url);
  // Only the local demo can select test actors. A public deployment needs its own identity provider.
  if (
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    c.env.CALL_PROVIDER !== "simulator"
  )
    return c.json({ error: "Bản thử chỉ chạy local." }, 403);
  const origin = c.req.header("Origin");
  if (origin && origin !== url.origin)
    return c.json({ error: "Sai nguồn yêu cầu" }, 403);
  const role = z
    .enum(["shop", "A1", "A2", "receiver"])
    .safeParse(c.req.header("X-Demo-Actor"));
  if (!role.success) return c.json({ error: "Thiếu vai trò thử" }, 401);
  c.set("role", role.data);
  await next();
});
app.onError(() =>
  Response.json(
    { error: "Không thể xử lý. Kiểm tra D1 và thử lại." },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  ),
);
app.get("/api/orders", async (c) => {
  const role = c.get("role");
  if (role === "receiver") return c.json({ error: "Không được phép" }, 403);
  const stmt = c.env.DB.prepare(
    "SELECT * FROM orders WHERE ?='shop' OR courier=? ORDER BY created DESC",
  );
  return c.json(
    (await stmt.bind(role, role).all<Row>()).results.map(publicOrder),
  );
});
app.post("/api/orders", async (c) => {
  if (c.get("role") !== "shop")
    return c.json({ error: "Không được phép" }, 403);
  const key = c.req.header("Idempotency-Key");
  const parsed = form.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success || !key || !z.string().uuid().safeParse(key).success)
    return c.json({ error: "Dữ liệu đơn hoặc khóa tạo đơn không hợp lệ" }, 422);
  const f = parsed.data;
  const id = "VNP-" + crypto.randomUUID().slice(0, 8).toUpperCase();
  const db = c.env.DB;
  const digest = JSON.stringify(f);
  const insert = await db
    .prepare(
      `INSERT INTO orders(id,request_key,digest,name,address,item,grams,cod,service,pickup,note,fragile,state,courier,created)
 VALUES(?,?,?,?,?,?,?,?,?,?,?,?,'assigned','A1',?) ON CONFLICT(request_key) DO NOTHING`,
    )
    .bind(
      id,
      key,
      digest,
      f.name,
      f.address,
      f.item,
      f.grams,
      f.cod,
      f.service,
      f.pickup,
      f.note,
      +f.fragile,
      now(),
    )
    .run();
  const row = await db
    .prepare("SELECT id,digest FROM orders WHERE request_key=?")
    .bind(key)
    .first<{ id: string; digest: string }>();
  if (!row || row.digest !== digest)
    return c.json({ error: "Khóa đã dùng cho dữ liệu khác" }, 409);
  return c.json({ id: row.id }, insert.meta.changes ? 201 : 200);
});
async function find(db: D1Database, id: string, role: string) {
  return db
    .prepare("SELECT * FROM orders WHERE id=? AND (?='shop' OR courier=?)")
    .bind(id, role, role)
    .first<Row>();
}
app.get("/api/orders/:id", async (c) => {
  const db = c.env.DB,
    role = c.get("role"),
    row = await find(db, c.req.param("id"), role);
  if (!row)
    return c.json(
      { error: "Không tìm thấy đơn trong phạm vi phụ trách." },
      404,
    );
  await expire(db);
  const events = (
    await db
      .prepare("SELECT seq,at,label FROM events WHERE oid=? ORDER BY seq DESC")
      .bind(row.id)
      .all()
  ).results;
  const call = role === "shop" ? null : await activeCall(db);
  return c.json({
    order: publicOrder(row),
    events,
    call: call?.oid === row.id ? call : null,
  });
});
app.post("/api/orders/:id/actions", async (c) => {
  const db = c.env.DB,
    role = c.get("role"),
    id = c.req.param("id");
  const a = action.safeParse(await c.req.json().catch(() => null));
  if (!a.success) return c.json({ error: "Thao tác không hợp lệ" }, 422);
  const { op, version, due, reason } = a.data;
  const row = await find(db, id, role);
  if (!row || (role === "shop") !== (op === "cancel"))
    return c.json({ error: "Không có quyền thao tác" }, 403);
  const conflict = () =>
    c.json(
      {
        error:
          "Trạng thái đã thay đổi hoặc đang có cuộc gọi. Hãy kiểm tra lại.",
      },
      409,
    );
  if (row.version !== version || ["done", "cancel"].includes(row.state))
    return conflict();
  await expire(db);
  if (op === "call") {
    if (row.state !== "out") return conflict();
    const res = await db
      .prepare(
        `INSERT OR IGNORE INTO calls(id,oid,actor,created)
 SELECT ?,id,?,? FROM orders WHERE id=? AND courier=? AND state='out' AND version=?`,
      )
      .bind(crypto.randomUUID(), role, now(), id, role, version)
      .run();
    return res.meta.changes ? c.json({ ok: true }) : conflict();
  }
  if (op === "scan" && row.state === "out") return c.json({ ok: true });
  if (op === "scan" && !["assigned", "later"].includes(row.state))
    return conflict();
  if (!["scan", "cancel"].includes(op) && row.state !== "out")
    return conflict();
  if (op === "transfer" && role !== "A1") return conflict();
  if (op === "later" && (!due || due <= now() || !reason))
    return c.json({ error: "Chọn giờ hẹn trong tương lai và lý do." }, 422);
  const state = {
    transfer: "assigned",
    complete: "done",
    scan: "out",
    later: "later",
    cancel: "cancel",
  }[op];
  const res = await db
    .prepare(
      `UPDATE orders SET state=?,version=version+1,courier=?,due=?,reason=? WHERE id=? AND version=? AND NOT EXISTS (SELECT 1 FROM calls WHERE oid=? AND result IS NULL)`,
    )
    .bind(
      state,
      op === "transfer" ? "A2" : row.courier,
      op === "later" ? due! : null,
      op === "later" ? reason! : null,
      id,
      version,
      id,
    )
    .run();
  return res.meta.changes ? c.json({ ok: true }) : conflict();
});
app.get("/api/receiver", async (c) => {
  if (c.get("role") !== "receiver")
    return c.json({ error: "Không được phép" }, 403);
  await expire(c.env.DB);
  const call = await activeCall(c.env.DB);
  return c.json(
    call
      ? { id: call.id, created: call.created, answered: call.answered }
      : null,
  );
});
app.post("/api/calls/:id/:op", async (c) => {
  const db = c.env.DB,
    role = c.get("role"),
    { id, op } = c.req.param();
  await expire(db);
  const call = await activeCall(db);
  if (!call || id !== call.id)
    return c.json({ error: "Cuộc gọi đã kết thúc" }, 409);
  if (
    role !== "receiver" &&
    (op !== "end" || role === "shop" || !(await find(db, call.oid, role)))
  )
    return c.json({ error: "Không được phép" }, 403);
  if (!["answer", "end", "reject"].includes(op))
    return c.json({ error: "Sai thao tác" }, 422);
  const stmt =
    op === "answer"
      ? "UPDATE calls SET answered=? WHERE id=? AND result IS NULL AND answered IS NULL"
      : "UPDATE calls SET ended=?,result=CASE WHEN answered IS NOT NULL THEN 'answered' WHEN ?='reject' THEN 'rejected' ELSE 'missed' END WHERE id=? AND result IS NULL" +
        (op === "reject" ? " AND answered IS NULL" : "");
  const res = await db
    .prepare(stmt)
    .bind(...(op === "answer" ? [now(), id] : [now(), op, id]))
    .run();
  return res.meta.changes
    ? c.json({ ok: true })
    : c.json({ error: "Cuộc gọi đã thay đổi" }, 409);
});
app.notFound((c) => c.json({ error: "Không có API này" }, 404));
export default app;
