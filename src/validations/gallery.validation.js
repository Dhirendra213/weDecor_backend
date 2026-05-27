import { z } from "zod";
import { CATEGORIES } from "../models/gallery.model.js";

export const uploadMediaSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .min(1, "Title is required")
    .max(100, "Title cannot exceed 100 characters")
    .trim(),
  description: z
    .string()
    .max(500, "Description cannot exceed 500 characters")
    .trim()
    .optional()
    .default(""),
  category: z
    .string({ required_error: "Category is required" })
    .refine((val) => CATEGORIES.includes(val), {
      message: `Category must be one of: ${CATEGORIES.join(", ")}`,
    }),
});

export const updateMediaSchema = z.object({
  title: z
    .string()
    .min(1, "Title cannot be empty")
    .max(100, "Title cannot exceed 100 characters")
    .trim()
    .optional(),
  description: z
    .string()
    .max(500, "Description cannot exceed 500 characters")
    .trim()
    .optional(),
  category: z
    .string()
    .refine((val) => CATEGORIES.includes(val), {
      message: `Category must be one of: ${CATEGORIES.join(", ")}`,
    })
    .optional(),
  isActive: z.boolean().optional(),
});
