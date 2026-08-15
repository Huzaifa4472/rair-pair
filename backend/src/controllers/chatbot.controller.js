import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/response.js";
import { getBotReply } from "../utils/chatbot.js";
import Product from "../models/Product.js";
import Voucher from "../models/Voucher.js";

// POST /api/chatbot
export const handleChat = asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    res.status(400);
    throw new Error("Message is required");
  }

  const [products, vouchers] = await Promise.all([
    Product.find({ isVisible: true }),
    Voucher.find(),
  ]);

  const reply = getBotReply(message, { products, vouchers });
  sendSuccess(res, reply, "OK");
});
