import React, { useState, useEffect } from "react";
import { states, type State } from "../packages/contracts";
export const path = location.pathname;
export const mobile = path.startsWith("/shipper");
export const actor = mobile
  ? sessionStorage.getItem("actor") === "A2"
    ? "A2"
    : "A1"
  : path === "/receiver"
    ? "receiver"
    : "shop";
export const money = (v: number) => v.toLocaleString("vi-VN") + " ₫";
export const date = (v: number) =>
  new Date(v).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
export async function api<T = unknown>(
  url: string,
  body?: unknown,
  key?: string,
) {
  const response = await fetch("/api" + url, {
    method: body ? "POST" : "GET",
    headers: {
      "X-Demo-Actor": actor,
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  const result = (await response.json()) as T & { error?: string };
  if (!response.ok) throw Error(result.error || "Không thành công");
  return result;
}
export function useData<T>(url: string, ms = 3000) {
  const [data, set] = useState<T>(),
    [error, fail] = useState(""),
    [n, reload] = useState(0);
  useEffect(() => {
    let alive = true,
      running = false;
    const refresh = async () => {
      if (document.hidden || running) return;
      running = true;
      try {
        const r = await api<T>(url);
        if (alive) {
          set(r);
          fail("");
        }
      } catch (e) {
        if (alive) {
          fail((e as Error).message);
          set(undefined);
        }
      } finally {
        running = false;
      }
    };
    refresh();
    const timer = ms ? setInterval(refresh, ms) : undefined;
    document.addEventListener("visibilitychange", refresh);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [url, n, ms]);
  return { data, error, refresh: () => reload((i) => i + 1) };
}
export function Status({ value }: { value: State }) {
  return <span className={"status " + value}>{states[value]}</span>;
}
export function Loading({ msg }: { msg: string }) {
  return (
    <div className="panel center">
      {msg || "Đang tải đơn hàng…"}
      {msg && (
        <p>
          <a href={mobile ? "/shipper" : "/"}>Về danh sách</a>
        </p>
      )}
    </div>
  );
}
