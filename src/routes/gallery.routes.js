import { Router } from "express";
import {
  getAllMedia,
  getMediaById,
  uploadMedia,
  updateMedia,
  deleteMedia,
  getGalleryStats,
} from "../controllers/gallery.controller.js";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import upload from "../middleware/upload.middleware.js";
import validate from "../middleware/validate.middleware.js";
import {
  uploadMediaSchema,
  updateMediaSchema,
} from "../validations/gallery.validation.js";

const router = Router();

// Admin-only routes (must come before /:id to avoid route conflict)
router.get("/admin/stats", authenticate, authorize("admin"), getGalleryStats);

// Public routes
router.get("/", getAllMedia);
router.get("/:id", getMediaById);

// Admin-only write routes
router.post(
  "/",
  authenticate,
  authorize("admin"),
  upload.single("media"),
  validate(uploadMediaSchema),
  uploadMedia
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(updateMediaSchema),
  updateMedia
);

router.delete("/:id", authenticate, authorize("admin"), deleteMedia);

export default router;
