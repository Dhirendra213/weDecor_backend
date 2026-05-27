import { z } from "zod";

export const submitContactSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name cannot exceed 50 characters")
    .trim(),
  email: z
    .string({ required_error: "Email is required" })
    .email("Please enter a valid email address")
    .toLowerCase()
    .trim(),
  phone: z
    .string({ required_error: "Phone number is required" })
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number cannot exceed 15 digits")
    .trim(),
  eventType: z
    .string({ required_error: "Event type is required" })
    .min(1, "Event type is required")
    .trim(),
  eventDate: z
    .string()
    .optional()
    .transform((val) => (val ? new Date(val) : undefined)),
  message: z
    .string({ required_error: "Message is required" })
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message cannot exceed 1000 characters")
    .trim(),
});

export const replyContactSchema = z.object({
  replyMessage: z
    .string({ required_error: "Reply message is required" })
    .min(1, "Reply message cannot be empty")
    .max(2000, "Reply message cannot exceed 2000 characters")
    .trim(),
});
