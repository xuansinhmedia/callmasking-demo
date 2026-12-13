import React, { useLayoutEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Printer } from "lucide-react";
import { money } from "../common";
import type { Order } from "../../packages/contracts";
export default function Label({ o }: { o: Order }) {
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    JsBarcode(ref.current!, o.id, {
      format: "CODE128",
      height: 57,
      width: 3,
      margin: 12,
      displayValue: false,
    });
  }, [o.id]);
  return (
    <>
      <div className="row printbar">
        <a href={"/orders/" + o.id}>
          <ArrowLeft />
          Chi tiết đơn
        </a>
        <button className="primary" onClick={() => window.print()}>
          <Printer />
          In tem 100 × 150 mm
        </button>
      </div>
      {["cancel", "done"].includes(o.state) ? (
        <p>Đơn đã đóng</p>
      ) : (
        <div className="paper">
          <article className="label">
            <div className="row">
              <img width="82" src="/vnpost.png" alt="Vietnam Post" />
              <b>
                {o.service}
                <small>DEMO · KHÔNG LƯU HÀNH</small>
              </b>
            </div>
            <svg ref={ref} className="barcode" />
            <strong className="tracking">{o.id}</strong>
            <div className="senderline">Từ Shop Minh Anh · Ba Đình, Hà Nội</div>
            <div
              className={
                o.address.length > 48 || o.name.length > 22
                  ? "destination compact"
                  : "destination"
              }
            >
              <small>NGƯỜI NHẬN</small>
              <b>{o.name}</b>
              {o.address}
            </div>
            <div className="contact">
              <small>LIÊN LẠC BẢO MẬT</small>
              <strong>{o.x}</strong>Mã liên lạc <b>{o.ext}</b>
            </div>
            <div className="row bottom">
              <div>
                <small>THU HỘ COD</small>
                <strong>{money(o.cod)}</strong>
                <div>
                  {o.grams} g · {o.fragile ? "Dễ vỡ" : o.note}
                </div>
              </div>
              <QRCodeSVG value={o.id} size={92} level="M" marginSize={4} />
            </div>
          </article>
        </div>
      )}
    </>
  );
}
