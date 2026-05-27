import { Router } from "express";
import {
  submitContact,
  getAllContacts,
  getContactById,
  replyToContact,
  updateContactStatus,
  deleteContact,
  getContactStats,
} from "../controllers/contact.controller.js";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import validate from "../middleware/validate.middleware.js";
import {
  submitContactSchema,
  replyContactSchema,
} from "../validations/contact.validation.js";

const router = Router();

// Public route
router.post("/", validate(submitContactSchema), submitContact);

// Admin-only routes
router.get("/", authenticate, authorize("admin"), getAllContacts);
router.get("/stats", authenticate, authorize("admin"), getContactStats);
router.get("/:id", authenticate, authorize("admin"), getContactById);
router.patch(
  "/:id/reply",
  authenticate,
  authorize("admin"),
  validate(replyContactSchema),
  replyToContact
);
router.patch("/:id/status", authenticate, authorize("admin"), updateContactStatus);
router.delete("/:id", authenticate, authorize("admin"), deleteContact);

export default router;
