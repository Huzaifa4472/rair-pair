import { Router } from "express";
import {
  listVouchers,
  createVoucher,
  updateVoucher,
  deleteVoucher,
  validateVoucher,
} from "../controllers/voucher.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", protect, adminOnly, listVouchers);
router.post("/", protect, adminOnly, createVoucher);
router.put("/:id", protect, adminOnly, updateVoucher);
router.delete("/:id", protect, adminOnly, deleteVoucher);
router.post("/validate", validateVoucher); // public — checkout

export default router;
