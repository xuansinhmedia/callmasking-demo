import React, { useState, useRef } from "react";
import {
  Plus,
  Search,
  Package,
  Truck,
  CheckCircle2,
  Wallet,
  Printer,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  MapPin,
  Box,
  ClipboardList,
  FileText,
} from "lucide-react";
import { form, states, type Form, type Order } from "../../packages/contracts";
import { money, date, useData, Loading, Status, api, path } from "../common";
export function Header() {
  return (
    <header>
      <div className="shell bar">
        <a href="/" className="logo">
          <img src="/vnpost.png" alt="Vietnam Post" />
        </a>
        <span className="demo">DEMO</span>
        <nav>
          <a className={path != "/orders/new" ? "current" : ""} href="/">
            <ClipboardList />
            Quản lý đơn hàng
          </a>
          <a
            className={path === "/orders/new" ? "current" : ""}
            href="/orders/new"
          >
            <Plus />
            Tạo đơn
          </a>
        </nav>
        <span className="profile">
          <b>MA</b>Shop Minh Anh
        </span>
      </div>
    </header>
  );
}
export function Orders() {
  const { data, error } = useData<Order[]>("/orders");
  const [query, q] = useState(""),
    [state, filter] = useState(""),
    [day, setDay] = useState(""),
    [page, paginate] = useState(0);
  if (!data) return <Loading msg={error} />;
  const list = data.filter(
    (o) =>
      (!state || o.state === state) &&
      (o.name + " " + o.id)
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (!day ||
        new Date(o.created + 7 * 3600000).toISOString().slice(0, 10) === day),
  );
  const count = (s: string) => data.filter((o) => o.state === s).length;
  const stats = [
    ["Tổng đơn hàng", data.length, Package, "blue"],
    ["Đang phát", count("out"), Truck, "gold"],
    ["Phát thành công", count("done"), CheckCircle2, "green"],
    [
      "COD đã phát",
      money(
        data.filter((o) => o.state === "done").reduce((a, o) => a + o.cod, 0),
      ),
      Wallet,
      "purple",
    ],
  ] as const;
  const p = Math.min(page, Math.max(0, Math.ceil(list.length / 8) - 1));
  return (
    <>
      <div className="row intro">
        <div>
          <h1>Quản lý đơn hàng</h1>
          <small>Đơn trong nước · Dữ liệu mô phỏng</small>
        </div>
        <a className="btn primary" href="/orders/new">
          <Plus />
          Tạo đơn hàng
        </a>
      </div>
      <div className="stats">
        {stats.map(([t, n, I, k]) => (
          <div key={k}>
            <span className={"symbol " + k}>
              <I />
            </span>
            <div>
              <small>{t}</small>
              <strong>{n}</strong>
            </div>
          </div>
        ))}
      </div>
      <section className="panel list">
        <div className="filters">
          <label className="search">
            <Search />
            <input
              aria-label="Tìm đơn"
              placeholder="Tìm mã vận đơn, tên người nhận"
              value={query}
              onChange={(e) => {
                q(e.target.value);
                paginate(0);
              }}
            />
          </label>
          <select
            aria-label="Trạng thái"
            value={state}
            onChange={(e) => {
              filter(e.target.value);
              paginate(0);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(states).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input
            type="date"
            aria-label="Ngày tạo"
            value={day}
            onChange={(e) => {
              setDay(e.target.value);
              paginate(0);
            }}
          />
        </div>
        <table>
          <thead>
            <tr>
              {[
                "Mã vận đơn",
                "Người nhận",
                "Dịch vụ",
                "Thu hộ COD",
                "Trạng thái",
                "",
              ].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.slice(p * 8, p * 8 + 8).map((o) => (
              <tr key={o.id}>
                <td>
                  <a href={"/orders/" + o.id}>
                    {o.id} <ShieldCheck className="shield" size={16} />
                  </a>
                  <small>{date(o.created)}</small>
                </td>
                <td>
                  <b>{o.name}</b>
                  <small>{o.address}</small>
                </td>
                <td>{o.service}</td>
                <td>{money(o.cod)}</td>
                <td>
                  <Status value={o.state} />
                </td>
                <td>
                  <div className="actions">
                    {!["done", "cancel"].includes(o.state) && (
                      <a title="In lại tem" href={"/orders/" + o.id + "/print"}>
                        <Printer />
                      </a>
                    )}
                    <a aria-label={"Xem " + o.id} href={"/orders/" + o.id}>
                      <ChevronRight />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="center">Không tìm thấy đơn phù hợp.</p>}
        <div className="row pagination">
          <small>{list.length} đơn hàng</small>
          <div className="actions">
            <button disabled={!p} onClick={() => paginate(p - 1)}>
              Trước
            </button>
            {p + 1}
            <button
              disabled={(p + 1) * 8 >= list.length}
              onClick={() => paginate(p + 1)}
            >
              Sau
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
const initial: Form = {
  name: "Nguyễn Văn An",
  address: "Cầu Giấy, Hà Nội",
  item: "Áo khoác",
  grams: 650,
  cod: 850000,
  pickup: "Thu gom tận nơi",
  note: "Không cho xem hàng",
  fragile: false,
  service: "Chuyển phát nhanh",
  protected: true,
};
export function Create() {
  const [f, set] = useState<Form>(initial),
    [secure, toggle] = useState(true),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const key = useRef(crypto.randomUUID());
  const update = (k: keyof Form, v: string | number | boolean) => {
    set({ ...f, [k]: v });
    key.current = crypto.randomUUID();
    fail("");
  };
  const field = (k: keyof Form, title: string, options?: string[]) => (
    <label>
      {title}
      {options ? (
        <select
          value={String(f[k])}
          onChange={(e) => update(k, e.target.value)}
        >
          {options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      ) : typeof f[k] === "number" ? (
        <input
          required
          type="number"
          min={k === "grams" ? 1 : 0}
          max={k === "grams" ? 50000 : 99999999}
          value={Number.isNaN(f[k]) ? "" : Number(f[k])}
          onChange={(e) => update(k, e.target.valueAsNumber)}
        />
      ) : (
        <input
          required
          minLength={2}
          maxLength={k === "name" ? 38 : k === "address" ? 88 : 120}
          value={String(f[k])}
          onChange={(e) => update(k, e.target.value)}
          onInput={(e) =>
            e.currentTarget.setCustomValidity(
              /(?:\d[ .()+-]*){8}/.test(e.currentTarget.value)
                ? "Dùng dữ liệu mẫu, không nhập số điện thoại"
                : "",
            )
          }
        />
      )}
    </label>
  );
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !secure) return;
    if (!form.safeParse(f).success)
      return fail("Kiểm tra trường bắt buộc. Không nhập số thật vào bản thử.");
    wait(true);
    try {
      const r = await api<{ id: string }>("/orders", f, key.current);
      location.assign("/orders/" + r.id);
    } catch (e) {
      fail((e as Error).message);
      wait(false);
    }
  }
  return (
    <>
      <a className="back" href="/">
        <ArrowLeft />
        Danh sách đơn hàng
      </a>
      <h1>Tạo đơn trong nước</h1>
      <form className="columns" onSubmit={submit}>
        <div>
          <section className="panel">
            <h2>
              <MapPin />
              Thông tin giao nhận
            </h2>
            <div className="sender">
              <small>Người gửi</small>
              <b>Shop Minh Anh</b> · Ba Đình, Hà Nội
            </div>
            <div className="pair">
              {field("name", "Người nhận")}
              <label>
                Điện thoại thử
                <input readOnly value="09XX XXX XXX · Máy B" />
              </label>
            </div>
            {field("address", "Địa chỉ nhận hàng")}
          </section>
          <section className="panel">
            <h2>
              <Box />
              Thông tin bưu gửi
            </h2>
            {field("item", "Nội dung hàng hóa")}
            <div className="pair">
              {field("grams", "Khối lượng (g)")}
              {field("cod", "Thu hộ COD (đ)")}
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={f.fragile}
                onChange={(e) => update("fragile", e.target.checked)}
              />
              Hàng dễ vỡ
            </label>
          </section>
        </div>
        <div>
          <section className="panel">
            <h2>
              <FileText />
              Dịch vụ chuyển phát
            </h2>
            {field("service", "Dịch vụ", [
              "Chuyển phát nhanh",
              "Tiêu chuẩn",
              "Hỏa tốc",
            ])}
            {field("pickup", "Hình thức gửi", [
              "Thu gom tận nơi",
              "Gửi tại bưu cục",
            ])}
            {field("note", "Chỉ dẫn phát", [
              "Không cho xem hàng",
              "Cho xem hàng",
            ])}
            <h3>Dịch vụ cộng thêm</h3>
            <label className="check protect">
              <input
                type="checkbox"
                checked={secure}
                onChange={(e) => toggle(e.target.checked)}
              />
              Bảo vệ số người nhận <ShieldCheck />
            </label>
            <p>
              {secure
                ? "Tem chỉ in số trung gian và mã liên lạc."
                : "Tem thường chỉ để đối chiếu. Bật bảo vệ số để tạo đơn thử."}
            </p>
            <div className="preview">
              <small>{secure ? "Tem bảo mật" : "Tem thường · Mẫu"}</small>
              <strong>{secure ? "02XX XXX XXX" : "09XX XXX XXX"}</strong>
              {secure && <small>Mã liên lạc mẫu 4827</small>}
            </div>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="primary full"
              disabled={!secure || busy}
            >
              {busy ? "Đang tạo…" : "Tạo đơn"}
              <ChevronRight />
            </button>
          </section>
        </div>
      </form>
    </>
  );
}
