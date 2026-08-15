import { Router } from "express";
import {
  listOrders,
  listMyOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", protect, adminOnly, listOrders);
router.get("/mine", protect, listMyOrders); // must stay above "/:id"
router.get("/:id", protect, adminOnly, getOrder);
router.post("/", createOrder); // public — checkout
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);

export default router;
