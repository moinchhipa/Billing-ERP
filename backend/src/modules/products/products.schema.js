import { z } from "zod";

export const validateProduct = z.object({

  name: z
    .string()
    .trim()
    .min(2, "Product name must be 2 characters long")
    .max(255, "Product name do not exceed from 255 characters"),

  description: z
    .string()
    .trim()
    .max(255, "Description do not exceed from 255 characters")
    .optional(),

  imgUrl: z
    .string()
    .trim()
    .max(255, "Product URL does not exceed from 255 characters")
    .optional(),

  sku: z
    .string()
    .trim()
    .max(100, "Product sku does not exceed from 100 characters")
    .optional(),

  productType: z.enum(["software", "hardware"], {
    error: "Product type must be software or hardware",
  }),

  hsnSacCode: z.string().trim().max(100).optional(),

  gstPercent: z.coerce
    .number()
    .min(0, "GST cannot be negative")
    .max(100, "GST cannot exceed 100%"),

  discountPercent: z.coerce.number().min(0).max(100).optional(),

  costPrice: z.coerce.number().min(0),

  sellingPrice: z.coerce
    .number()
    .positive("Selling price must be greater than 0"),

  trackInventory: z.boolean(),

  minimumStock: z.coerce.number().int().min(0),

  currentStock: z.coerce.number().int().min(0).optional(),

  unitType: z.string().trim().max(50),
  
  isActive: z.boolean().optional(),
});
