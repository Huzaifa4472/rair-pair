import { asyncHandler } from "../utils/asyncHandler.js";
import Voucher from "../models/Voucher.js";

function withStatus(voucher) {
  const obj = voucher.toObject();
  obj.status = voucher.getStatus();
  return obj;
}

// GET /api/vouchers
export const listVouchers = asyncHandler(async (req, res) => {
  const vouchers = await Voucher.find().sort({ createdAt: -1 });
  res.json(vouchers.map(withStatus));
});

// POST /api/vouchers
export const createVoucher = asyncHandler(async (req, res) => {
  const voucher = await Voucher.create({
    ...req.body,
    code: req.body.code?.toUpperCase(),
  });
  res.status(201).json(withStatus(voucher));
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
  res.json(withStatus(voucher));
});

// DELETE /api/vouchers/:id
export const deleteVoucher = asyncHandler(async (req, res) => {
  const voucher = await Voucher.findByIdAndDelete(req.params.id);
  if (!voucher) {
    res.status(404);
    throw new Error("Voucher not found");
  }
  res.json({ message: "Voucher deleted" });
});

// POST /api/vouchers/validate — public, used at checkout
export const validateVoucher = asyncHandler(async (req, res) => {
  const { code, orderValue } = req.body;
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

  res.json({
    code: voucher.code,
    type: voucher.type,
    value: voucher.value,
  });
});
