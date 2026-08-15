import { apiRequest } from "./http";

export type DiscountType = "percentage" | "fixed";
export type VoucherStatus = "Active" | "Expired" | "Disabled";

export interface Voucher {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  minOrderValue: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
  description: string;
  firstOrderOnly: boolean;
  status: VoucherStatus;
}

type ApiVoucher = Omit<Voucher, "id"> & { _id: string };

function toVoucher(doc: ApiVoucher): Voucher {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export type VoucherInput = {
  code: string;
  type: DiscountType;
  value: number;
  minOrderValue: number | null;
  maxUses: number | null;
  expiresAt: string | null;
  active: boolean;
  description: string;
  firstOrderOnly: boolean;
};

export const vouchersService = {
  async list() {
    const docs = await apiRequest<ApiVoucher[]>("/vouchers");
    return docs.map(toVoucher);
  },

  async create(input: VoucherInput) {
    const doc = await apiRequest<ApiVoucher>("/vouchers", { method: "POST", body: input });
    return toVoucher(doc);
  },

  async update(id: string, input: Partial<VoucherInput>) {
    const doc = await apiRequest<ApiVoucher>(`/vouchers/${id}`, { method: "PUT", body: input });
    return toVoucher(doc);
  },

  remove(id: string) {
    return apiRequest<null>(`/vouchers/${id}`, { method: "DELETE" });
  },

  validate(code: string, orderValue: number, email?: string) {
    return apiRequest<{ code: string; type: DiscountType; value: number }>("/vouchers/validate", {
      method: "POST",
      body: { code, orderValue, email },
    });
  },
};
