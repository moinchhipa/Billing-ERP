import { z } from "zod";

export const customersSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name at least 2 character long")
    .max(255, "Name can not exceed from 255 characters"),

  companyName: z
    .string()
    .trim()
    .max(255, "Company name cannot exceed 255 characters")
    .optional(),

  email: z
    .string()
    .trim()
    .max(50, "Email length can not exceed from 50 characters")
    .optional(),

  phone: z
    .string()
    .trim()
    .min(10, "Phone number at least one digit")
    .max(20, "Phone number can not exceed 20 characters")
    .regex(/^[0-9+\-\s()]+$/, "Invalid phone number")
    .optional(),

  billingAddress: z.string().trim().min(2, "Billing address is required"),

  gstNumber: z
    .string()
    .trim()
    .max(50, "GST number cannot exceed 50 characters")
    .optional()
    .or(z.literal("")),
});
