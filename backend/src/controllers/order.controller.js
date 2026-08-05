import { asyncHandler } from "../utils/asyncHandler.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Voucher from "../models/Voucher.js";

function generateOrderNumber() {
  return `RP-${Math.floor(100000 + Math.random() * 900000)}`;
}

// GET /api/orders?status=&search=
export const listOrders = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status && status !== "All") filter.status = status;
  if (search) {
    filter.$or = [
      { orderNumber: new RegExp(search, "i") },
      { customerName: new RegExp(search, "i") },
      { email: new RegExp(search, "i") },
    ];
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  res.json(order);
});

// POST /api/orders — checkout
export const createOrder = asyncHandler(async (req, res) => {
  const { customerName, email, phone, city, address, items, payment, voucherCode } = req.body;

  if (!customerName || !email || !phone || !city || !items?.length || !payment) {
    res.status(400);
    throw new Error("Missing required order fields");
  }

  const resolvedItems = [];
  let total = 0;

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) {
      res.status(400);
      throw new Error(`Product ${item.productId} not found`);
    }
    const quantity = Math.max(1, Number(item.quantity) || 1);
    resolvedItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity,
    });
    total += product.price * quantity;
  }

  if (voucherCode) {
    const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase() });
    if (voucher && voucher.getStatus() === "Active") {
      if (!voucher.minOrderValue || total >= voucher.minOrderValue) {
        total =
          voucher.type === "percentage"
            ? total - (total * voucher.value) / 100
            : Math.max(0, total - voucher.value);
        voucher.usedCount += 1;
        await voucher.save();
      }
    }
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    customerName,
    email,
    phone,
    city,
    address,
    items: resolvedItems,
    total: Math.round(total),
    payment,
    voucherCode: voucherCode?.toUpperCase(),
  });

  res.status(201).json(order);
});

// PATCH /api/orders/:id/status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ["Pending", "Processing", "Shipped", "Delivered"];
  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${allowed.join(", ")}`);
  }

  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  res.json(order);
});
