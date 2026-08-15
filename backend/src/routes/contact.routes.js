import { Router } from "express";
import { submitMessage, listMessages, replyToMessage } from "../controllers/contact.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", submitMessage);
router.get("/", protect, adminOnly, listMessages);
router.post("/:id/reply", protect, adminOnly, replyToMessage);

export default router;
