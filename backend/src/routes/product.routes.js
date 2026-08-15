import { Router } from "express";
import {
  listProducts,
  getProduct,
  createProduct,
  bulkCreateProducts,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { protect, adminOnly, optionalAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", optionalAuth, listProducts);
router.post("/bulk", protect, adminOnly, bulkCreateProducts);
router.get("/:slug", optionalAuth, getProduct);
router.post("/", protect, adminOnly, createProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
