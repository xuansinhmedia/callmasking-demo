import test from "node:test";
import assert from "node:assert/strict";
const base = process.env.DEMO_URL || "http://127.0.0.1:8787";
assert(["127.0.0.1", "localhost"].includes(new URL(base).hostname));
async function req(actor, path, body, status = 200, key) {
  const res = await fetch(base + "/api" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "X-Demo-Actor": actor,
      "Content-Type": "application/json",
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  assert.equal(res.status, status, path + " " + JSON.stringify(data));
  return data;
}
const f = {
  name: "Khách thử",
  address: "Cầu Giấy, Hà Nội",
  item: "Áo",
  grams: 650,
  cod: 850000,
  service: "Tiêu chuẩn",
  pickup: "Thu gom tận nơi",
  note: "Cho xem hàng",
  fragile: false,
  protected: true,
};
test("Validation and role checks", async () => {
  for (const fields of [
    { name: "" },
    { grams: -1 },
    { cod: -10 },
    { recipient: "xxxx" },
    { protected: false },
    { address: "0900000000" },
  ])
    await req("shop", "/orders", { ...f, ...fields }, 422, crypto.randomUUID());
  await req("receiver", "/orders", null, 403);
  await req("A2", "/orders", f, 403);
  await req("shop", "/receiver", null, 403);
  await req("shop", "/bad", null, 404);
});
test("Create once, check print data, scan, call, transfer and close", async () => {
  const key = crypto.randomUUID();
  const { id } = await req("shop", "/orders", f, 201, key);
  assert.equal((await req("shop", "/orders", f, 200, key)).id, id);
  await req("shop", "/orders", { ...f, cod: 500 }, 409, key);
  const url = "/orders/" + id;
  const act = (role, op, version, status = 200, extra = {}) =>
    req(role, url + "/actions", { op, version, ...extra }, status);
  await req("A2", url, null, 404);
  const detail = await req("A1", url);
  assert.equal(detail.order.ext, "4827");
  assert(!/recipient|phone|digest|request_key/i.test(JSON.stringify(detail)));
  assert.equal((await req("shop", url)).order.ext, detail.order.ext);
  await act("A1", "call", 1, 409);
  await act("A1", "scan", 1);
  await act("A1", "scan", 1, 409);
  await act("A1", "scan", 2);
  await act("A1", "call", 2);
  await act("A1", "call", 2, 409);
  const call = await req("receiver", "/receiver");
  await req("receiver", "/calls/" + call.id + "/answer", {});
  await act("A1", "transfer", 2, 409);
  await req("receiver", "/calls/" + call.id + "/end", {});
  await req("receiver", "/calls/" + call.id + "/end", {}, 409);
  await act("A1", "transfer", 2);
  await act("A1", "call", 3, 403);
  await req("A1", url, null, 404);
  await act("A2", "scan", 3);
  await act("A2", "later", 4, 422);
  await act("A2", "later", 4, 200, {
    due: Date.now() + 3600000,
    reason: "Khách hẹn lại",
  });
  await act("A2", "scan", 5);
  await act("A2", "complete", 6);
  await act("A2", "call", 7, 409);
  const end = await req("shop", url);
  assert.equal(end.order.state, "done");
  assert.equal(
    end.events.filter((e) => e.label.startsWith("Đã gọi")).length,
    1,
  );
  assert.equal(end.order.ext, detail.order.ext);
});
