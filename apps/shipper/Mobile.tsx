import React, { useEffect, useState, useRef } from "react";
import {
  ScanLine,
  Truck,
  History,
  Phone,
  PhoneOff,
  PackageCheck,
  UserRound,
} from "lucide-react";
import {
  money,
  actor,
  Status,
  api,
  useData,
  Loading,
  date,
  path,
} from "../common";
import type { Call, Order } from "../../packages/contracts";
export function Shipper() {
  const history = path === "/shipper/history";
  const scan = path === "/shipper/scan";
  const { data, error } = useData<Order[]>("/orders");
  const orders = data?.filter(
    (o) => ["done", "cancel"].includes(o.state) === history,
  );
  return (
    <>
      <div className="row">
        <h1>{scan ? "Quét vận đơn" : history ? "Lịch sử phát" : "Đơn phát"}</h1>
        <select
          aria-label="Bưu tá thử"
          value={actor}
          onChange={(e) => {
            sessionStorage.setItem("actor", e.target.value);
            location.assign("/shipper");
          }}
        >
          <option value="A1">Bưu tá A1</option>
          <option value="A2">Bưu tá A2</option>
        </select>
      </div>
      {scan ? (
        <Scan />
      ) : orders ? (
        <>
          <div className="banner">
            <span>{orders.length} đơn</span>
            <b>
              COD ·{" "}
              {money(
                orders
                  .filter((o) => o.state !== "cancel")
                  .reduce((s, o) => s + o.cod, 0),
              )}
            </b>
          </div>
          {orders.map((o) => (
            <a
              className="panel ticket"
              href={"/shipper/orders/" + o.id}
              key={o.id}
            >
              <div className="row">
                <b>{o.id}</b>
                <Status value={o.state} />
              </div>
              <h3>{o.name}</h3>
              {o.address}
              <div className="row">
                <small>{o.due ? "Hẹn " + date(o.due) : o.service}</small>
                {money(o.cod)}
              </div>
            </a>
          ))}
          {!orders.length && (
            <div className="panel center">
              <PackageCheck />
              <p>Chưa có đơn trong danh sách.</p>
            </div>
          )}
        </>
      ) : (
        <Loading msg={error} />
      )}
      <footer>
        <a href="/shipper">
          <Truck />
          Đơn phát
        </a>
        <a href="/shipper/scan">
          <ScanLine />
          Quét mã
        </a>
        <a href="/shipper/history">
          <History />
          Lịch sử
        </a>
      </footer>
    </>
  );
}
export function Scan() {
  const video = useRef<HTMLVideoElement>(null),
    lock = useRef(false);
  const [value, set] = useState(""),
    [error, fail] = useState(""),
    [camera, enable] = useState(false);
  async function scan(code: string) {
    if (lock.current) return;
    const id = code.trim().toUpperCase();
    if (!/^VNP-[A-Z0-9]{3,10}$/.test(id))
      return fail("Mã vận đơn không hợp lệ");
    lock.current = true;
    enable(false);
    try {
      const url = "/orders/" + id;
      const { order } = await api<{ order: Order }>(url);
      await api(url + "/actions", { op: "scan", version: order.version });
      location.assign("/shipper" + url);
    } catch (e) {
      lock.current = false;
      fail((e as Error).message);
    }
  }
  useEffect(() => {
    if (!camera) return;
    let stopped = false,
      control: { stop: () => void } | undefined;
    import("@zxing/browser")
      .then(async ({ BrowserMultiFormatReader }) => {
        if (stopped) return;
        control = await new BrowserMultiFormatReader().decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } } },
          video.current!,
          (r) => {
            if (r && !stopped) scan(r.getText());
          },
        );
        if (stopped) control.stop();
      })
      .catch(() => {
        if (!stopped) {
          enable(false);
          fail("Không mở được camera. Hãy nhập mã bên dưới.");
        }
      });
    return () => {
      stopped = true;
      control?.stop();
    };
  }, [camera]);
  return (
    <section className="panel">
      <video playsInline muted hidden={!camera} ref={video} />
      <button
        className="full"
        onClick={() => {
          fail("");
          enable(!camera);
        }}
      >
        <ScanLine />
        {camera ? "Tắt camera" : "Mở camera"}
      </button>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          scan(value);
        }}
      >
        <label>
          Hoặc nhập mã vận đơn
          <input
            placeholder="VNP-001"
            value={value}
            required
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button className="primary full">Xác nhận quét</button>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </section>
  );
}
export function Receiver() {
  const { data, error, refresh } = useData<Call | null>("/receiver", 1000);
  const [msg, set] = useState("");
  async function act(op: string) {
    try {
      await api("/calls/" + data?.id + "/" + op, {});
      set("");
    } catch (e) {
      set((e as Error).message);
    }
    refresh();
  }
  return (
    <section className="receiver">
      <UserRound size={60} />
      <h1>{data ? "VietNamPost" : "Máy người nhận"}</h1>
      <p>
        {error ||
          msg ||
          (!data
            ? "Đang chờ cuộc gọi mô phỏng"
            : data.answered
              ? "Đang đàm thoại mô phỏng"
              : "Cuộc gọi đến · Mô phỏng")}
      </p>
      {data && (
        <div className="actions">
          <button
            className="danger"
            onClick={() => act(data.answered ? "end" : "reject")}
          >
            <PhoneOff />
            {data.answered ? "Gác máy" : "Từ chối"}
          </button>
          {!data.answered && (
            <button className="answer" onClick={() => act("answer")}>
              <Phone />
              Nghe máy
            </button>
          )}
        </div>
      )}
      <small>Chỉ mô phỏng trạng thái, không truyền âm thanh</small>
    </section>
  );
}
