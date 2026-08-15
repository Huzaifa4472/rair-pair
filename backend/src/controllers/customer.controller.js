import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import Order from "../models/Order.js";

// GET /api/customers — aggregated from orders, sorted by highest lifetime spend
export const listCustomers = asyncHandler(async (req, res) => {
  const { search } = req.query;

  const customers = await Order.aggregate([
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$email",
        name: { $first: "$customerName" },
        email: { $first: "$email" },
        phone: { $first: "$phone" },
        city: { $first: "$city" },
        lastOrderDate: { $first: "$createdAt" },
        orderCount: { $sum: 1 },
        totalSpent: { $sum: "$total" },
      },
    },
    { $sort: { totalSpent: -1 } },
  ]);

  const filtered = search
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.email.toLowerCase().includes(search.toLowerCase()),
      )
    : customers;

  sendSuccess(res, filtered, "OK");
});

// GET /api/customers/:email — full order history for one customer
export const getCustomer = asyncHandler(async (req, res) => {
  const orders = await Order.find({ email: req.params.email.toLowerCase() }).sort({
    createdAt: -1,
  });

  if (!orders.length) {
    res.status(404);
    throw new Error("Customer not found");
  }

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);

  sendSuccess(
    res,
    {
      name: orders[0].customerName,
      email: orders[0].email,
      phone: orders[0].phone,
      city: orders[0].city,
      orderCount: orders.length,
      totalSpent,
      orders,
    },
    "OK",
  );
});
