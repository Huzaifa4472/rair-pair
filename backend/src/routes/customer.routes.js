import { Router } from "express";
import { listCustomers, getCustomer } from "../controllers/customer.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", protect, adminOnly, listCustomers);
router.get("/:email", protect, adminOnly, getCustomer);

export default router;
