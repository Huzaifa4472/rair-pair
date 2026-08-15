import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Voucher from "../models/Voucher.js";

function generateOrderNumber() {
  return `RP-${Math.floor(100000 + Math.random() * 900000)}`;
}

const DELIVERY_FEE_PER_PAIR = 300;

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
  sendSuccess(res, orders, "OK");
});

// GET /api/orders/mine — order history for the logged-in customer.
// Orders aren't linked to a user document (checkout is public), so they're
// matched on the email the order was placed with, same as the admin
// customers aggregation.
export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ email: req.user.email.toLowerCase() }).sort({
    createdAt: -1,
  });
  sendSuccess(res, orders, "OK");
});

// GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }
  sendSuccess(res, order, "OK");
});

// POST /api/orders — checkout
export const createOrder = asyncHandler(async (req, res) => {
  const { customerName, email, phone, city, address, items, payment, voucherCode } = req.body;

  if (!customerName || !email || !phone || !city || !items?.length || !payment) {
    res.status(400);
    throw new Error("Missing required order fields");
  }

  // First pass: load and validate every item — each must name a size that
  // exists on the product with enough stock — before writing anything, so a
  // bad item can't leave stock partially decremented.
  const validated = [];

  for (const item of items) {
    if (!item.size) {
      res.status(400);
      throw new Error("Each item must include a selected size");
    }

    const product = await Product.findById(item.productId);
    if (!product) {
      res.status(400);
      throw new Error(`Product ${item.productId} not found`);
    }

    const quantity = Math.max(1, Number(item.quantity) || 1);
    const sizeEntry = product.sizes.find((s) => s.size === item.size);
    if (!sizeEntry || sizeEntry.quantity < quantity) {
      res.status(400);
      throw new Error(`${product.name} — size ${item.size} doesn't have enough stock`);
    }

    validated.push({ product, sizeEntry, quantity });
  }

  // Second pass: everything checked out — commit the stock decrements and
  // build the order's item snapshots.
  const resolvedItems = [];
  let itemCount = 0;
  let total = 0;

  for (const { product, sizeEntry, quantity } of validated) {
    sizeEntry.quantity -= quantity;
    await product.save();

    resolvedItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      size: sizeEntry.size,
      quantity,
    });
    total += product.price * quantity;
    itemCount += quantity;
  }

  if (voucherCode) {
    const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase() });
    if (voucher && voucher.getStatus() === "Active") {
      const meetsMinOrder = !voucher.minOrderValue || total >= voucher.minOrderValue;
      const eligible =
        !voucher.firstOrderOnly || !(await Order.exists({ email: email.toLowerCase() }));

      if (meetsMinOrder && eligible) {
        total =
          voucher.type === "percentage"
            ? total - (total * voucher.value) / 100
            : Math.max(0, total - voucher.value);
        voucher.usedCount += 1;
        await voucher.save();
      }
    }
  }

  const deliveryFee = itemCount * DELIVERY_FEE_PER_PAIR;
  total += deliveryFee;

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    customerName,
    email,
    phone,
    city,
    address,
    items: resolvedItems,
    deliveryFee,
    total: Math.round(total),
    payment,
    voucherCode: voucherCode?.toUpperCase(),
  });

  sendSuccess(res, order, "Order placed", 201);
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
  sendSuccess(res, order, "Order status updated");
});
