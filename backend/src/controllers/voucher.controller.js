import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import Voucher from "../models/Voucher.js";
import Order from "../models/Order.js";

function withStatus(voucher) {
  const obj = voucher.toObject();
  obj.status = voucher.getStatus();
  return obj;
}

// GET /api/vouchers
export const listVouchers = asyncHandler(async (req, res) => {
  const vouchers = await Voucher.find().sort({ createdAt: -1 });
  sendSuccess(res, vouchers.map(withStatus), "OK");
});

// POST /api/vouchers
export const createVoucher = asyncHandler(async (req, res) => {
  const voucher = await Voucher.create({
    ...req.body,
    code: req.body.code?.toUpperCase(),
  });
  sendSuccess(res, withStatus(voucher), "Voucher created", 201);
});

// PUT /api/vouchers/:id
export const updateVoucher = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (body.code) body.code = body.code.toUpperCase();

  const voucher = await Voucher.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  });
  if (!voucher) {
    res.status(404);
    throw new Error("Voucher not found");
  }
  sendSuccess(res, withStatus(voucher), "Voucher updated");
});

// DELETE /api/vouchers/:id
export const deleteVoucher = asyncHandler(async (req, res) => {
  const voucher = await Voucher.findByIdAndDelete(req.params.id);
  if (!voucher) {
    res.status(404);
    throw new Error("Voucher not found");
  }
  sendSuccess(res, null, "Voucher deleted");
});

// POST /api/vouchers/validate — public, used at checkout
export const validateVoucher = asyncHandler(async (req, res) => {
  const { code, orderValue, email } = req.body;
  if (!code) {
    res.status(400);
    throw new Error("Voucher code is required");
  }

  const voucher = await Voucher.findOne({ code: code.toUpperCase() });
  if (!voucher || voucher.getStatus() !== "Active") {
    res.status(404);
    throw new Error("Voucher is invalid or no longer active");
  }

  if (voucher.minOrderValue && Number(orderValue || 0) < voucher.minOrderValue) {
    res.status(400);
    throw new Error(`Minimum order value is PKR ${voucher.minOrderValue.toLocaleString("en-US")}`);
  }

  if (voucher.firstOrderOnly) {
    if (!email) {
      res.status(400);
      throw new Error("Enter your email above first to use this voucher");
    }
    const hasOrderedBefore = await Order.exists({ email: email.toLowerCase() });
    if (hasOrderedBefore) {
      res.status(400);
      throw new Error("This voucher is only valid on your first order");
    }
  }

  sendSuccess(
    res,
    { code: voucher.code, type: voucher.type, value: voucher.value },
    "Voucher applied",
  );
});
