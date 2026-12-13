import { z } from "zod";
export const states = {
  assigned: "Đã tiếp nhận",
  out: "Đang phát",
  later: "Hẹn phát lại",
  done: "Phát thành công",
  cancel: "Đã hủy",
};
export type State = keyof typeof states;
const txt = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .refine(
    (s) => !/(?:\d[ .()+-]*){8}/.test(s),
    "Không nhập số điện thoại vào trường này",
  );
export const form = z
  .object({
    name: txt.refine((v) => v.length <= 38),
    address: txt.refine((v) => v.length <= 88),
    item: txt,
    grams: z.number().int().min(1).max(50000),
    cod: z.number().int().min(0).max(99999999),
    service: z.enum(["Chuyển phát nhanh", "Tiêu chuẩn", "Hỏa tốc"]),
    pickup: z.enum(["Thu gom tận nơi", "Gửi tại bưu cục"]),
    note: z.enum(["Không cho xem hàng", "Cho xem hàng"]),
    fragile: z.boolean(),
    protected: z.literal(true),
  })
  .strict();
export type Form = z.infer<typeof form>;
export type Order = Omit<Form, "protected" | "fragile"> & {
  fragile: number;
  id: string;
  state: State;
  courier: string;
  version: number;
  created: number;
  due: number | null;
  x: string;
  ext: string;
};
export type EventRow = { seq: number; at: number; label: string };
export type Call = {
  id: string;
  oid: string;
  answered: number | null;
  created: number;
};
export type Detail = { order: Order; events: EventRow[]; call: Call | null };
export const action = z
  .object({
    version: z.number().int(),
    op: z.enum(["scan", "transfer", "complete", "later", "cancel", "call"]),
    reason: z
      .enum(["Khách hẹn lại", "Không liên hệ được", "Sai địa chỉ"])
      .optional(),
    due: z.number().int().optional(),
  })
  .strict();
