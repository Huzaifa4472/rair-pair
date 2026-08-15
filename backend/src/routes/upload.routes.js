import { Router } from "express";
import multer from "multer";
import { handleUpload } from "../controllers/upload.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const allowed = /^(image|video)\//;
    if (!allowed.test(file.mimetype)) {
      return cb(new Error("Only image or video files are allowed"));
    }
    cb(null, true);
  },
});

const router = Router();

router.post("/", protect, adminOnly, upload.single("file"), handleUpload);

export default router;
