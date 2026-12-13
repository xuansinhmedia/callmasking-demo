import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Printer,
  ShieldCheck,
  History,
  Phone,
  RefreshCw,
  ScanLine,
} from "lucide-react";
import { Orders, Header, Create } from "./vnpost/Merchant";
import { Shipper, Receiver } from "./shipper/Mobile";
import Label from "./vnpost/Label";
import {
  path,
  mobile,
  actor,
  date,
  money,
  api,
  useData,
  Loading,
  Status,
} from "./common";
import type { Detail } from "../packages/contracts";
import "./style.css";
function Details({ id }: { id: string }) {
  const url = "/orders/" + encodeURIComponent(id);
  const [stop, finish] = useState(false);
  const { data, error, refresh } = useData<Detail>(
    url,
    stop ? 0 : mobile ? 1300 : 3000,
  );
  const [busy, wait] = useState(false),
    [message, fail] = useState(""),
    [later, show] = useState(false);
  React.useEffect(() => {
    if (data && ["cancel", "done"].includes(data.order.state)) {
      const t = setTimeout(() => finish(true), 180000);
      return () => clearTimeout(t);
    }
  }, [data?.order.state]);
  if (!data) return <Loading msg={error} />;
  const { order: o, events, call } = data;
  const closed = ["cancel", "done"].includes(o.state);
  if (path.endsWith("/print")) return <Label o={o} />;
  async function run(op: string, extra = {}) {
    if (busy) return;
    wait(true);
    fail("");
    try {
      if (op === "end") await api("/calls/" + call?.id + "/end", {});
      else await api(url + "/actions", { op, version: o.version, ...extra });
      if (op === "transfer") {
        location.assign("/shipper");
        return;
      }
      show(false);
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
      refresh();
    }
  }
  const btn = (op: string, t: string, cls = "", confirm = false) => (
    <button
      className={cls}
      disabled={busy}
      onClick={() => {
        if (!confirm || window.confirm(t + "?")) run(op);
      }}
    >
      {t}
    </button>
  );
  return (
    <>
      <a className="back" href={mobile ? "/shipper" : "/"}>
        <ArrowLeft />
        {mobile ? "Đơn phát · " + actor : "Quản lý đơn hàng"}
      </a>
      <div className="row intro">
        <h1>{o.id}</h1>
        <Status value={o.state} />
      </div>
      <div className={mobile ? "" : "columns"}>
        <div>
          <section className="panel">
            <h2>Thông tin bưu gửi</h2>
            <h3>{o.name}</h3>
            {o.address}
            <p>
              {o.item} · {o.grams} g {o.fragile ? "· Hàng dễ vỡ" : ""}
            </p>
            <p>
              {o.service} · {o.pickup}
            </p>
            <p>{o.note}</p>
            <div className="row">
              <small>Thu hộ COD</small>
              <strong>{money(o.cod)}</strong>
            </div>
            {o.due && <p>Hẹn phát {date(o.due)}</p>}
            <div className="preview">
              <b>
                <ShieldCheck /> Bảo vệ số người nhận
              </b>
              <p>
                {closed
                  ? "Đã thu hồi quyền gọi"
                  : o.state === "assigned"
                    ? "Chờ bưu tá quét tem"
                    : "Đã cấp quyền · " + o.courier}
              </p>
              {!closed && (
                <strong>
                  {o.x} · Mã {o.ext}
                </strong>
              )}
            </div>
            {message && (
              <p className="error" role="alert">
                {message}
              </p>
            )}
            {!closed &&
              (!mobile ? (
                <div className="actions">
                  <a className="btn primary" href={url + "/print"}>
                    <Printer />
                    Xem và in tem
                  </a>
                  {btn("cancel", "Hủy đơn", "", true)}
                </div>
              ) : o.state !== "out" ? (
                <a className="btn primary full" href="/shipper/scan">
                  <ScanLine />
                  Quét tem nhận đơn
                </a>
              ) : call ? (
                <>
                  <p>
                    {call.answered
                      ? "Đang đàm thoại mô phỏng"
                      : "Đang gọi máy B…"}
                  </p>
                  {btn("end", "Gác máy", "danger full")}
                </>
              ) : (
                <>
                  <button
                    disabled={busy}
                    className="primary full"
                    onClick={() => run("call")}
                  >
                    <Phone />
                    Gọi người nhận
                  </button>
                  <div className="actions wrap">
                    {btn("complete", "Phát thành công", "answer", true)}
                    <button onClick={() => show(!later)}>Hẹn phát lại</button>
                    {actor === "A1" && btn("transfer", "Bàn giao A2", "", true)}
                  </div>
                  {later && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const fd = new FormData(e.currentTarget);
                        run("later", {
                          reason: fd.get("reason"),
                          due: Date.parse(fd.get("time") + ":00+07:00"),
                        });
                      }}
                    >
                      <label>
                        Lý do
                        <select name="reason">
                          <option>Khách hẹn lại</option>
                          <option>Không liên hệ được</option>
                          <option>Sai địa chỉ</option>
                        </select>
                      </label>
                      <label>
                        Lịch hẹn (giờ Việt Nam)
                        <input name="time" type="datetime-local" required />
                      </label>
                      <button className="full" disabled={busy}>
                        Lưu lịch
                      </button>
                    </form>
                  )}
                </>
              ))}
          </section>
        </div>
        <section className="panel">
          <div className="row">
            <h2>
              <History />
              Hành trình đơn hàng
            </h2>
            <button title="Làm mới" onClick={refresh}>
              <RefreshCw />
            </button>
          </div>
          <ol>
            {events.map((e) => (
              <li key={e.seq}>
                <small>{date(e.at)}</small>
                {e.label}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
function App() {
  const id = path.match(/^\/(?:shipper\/)?orders\/([^/]+)(?:\/print)?$/)?.[1];
  const narrow = mobile || actor === "receiver";
  return (
    <>
      {narrow ? (
        <header>
          <div className="bar shell">
            <img src="/vnpost.png" width="89" alt="Vietnam Post" />
            <span className="demo">DEMO · MÔ PHỎNG</span>
          </div>
        </header>
      ) : (
        <Header />
      )}
      <main className={narrow ? "shell narrow" : "shell"}>
        {id && id !== "new" ? (
          <Details id={id} />
        ) : mobile ? (
          <Shipper />
        ) : actor === "receiver" ? (
          <Receiver />
        ) : path === "/orders/new" ? (
          <Create />
        ) : (
          <Orders />
        )}
        {!narrow && (
          <div className="links">
            Diễn tập trên thiết bị khác{" "}
            <a href="/shipper" target="_blank" rel="noopener">
              Ứng dụng bưu tá ↗
            </a>
            <a href="/receiver" target="_blank" rel="noopener">
              Máy người nhận ↗
            </a>
          </div>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if ("serviceWorker" in navigator && mobile)
  navigator.serviceWorker.register("/sw.js", { scope: "/shipper" });
