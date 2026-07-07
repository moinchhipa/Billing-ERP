import {
  boolean,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  varchar,
  timestamp,
  text,
} from "drizzle-orm/pg-core";

import { organizations } from "./organization.schema.js";

export const productTypeEnum = pgEnum("product_type_enum", [
  "software",
  "hardware",
]);

export const productServices = pgTable("product_services", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, {
      onDelete: "cascade",
    }),

  name: varchar("name", {
    length: 255,
  }).notNull(),

  imgUrl: varchar("img_url", {
    length: 255,
  }),

  sku: varchar("sku", {
    length: 100,
  }),

  description: text("description"),

  productType: productTypeEnum("product_type").notNull().default("software"),

  hsnSacCode: varchar("hsn_sac_code", {
    length: 100,
  }),

  gstPercent: numeric("gst_percent", {
    precision: 5,
    scale: 2,
  })
    .notNull()
    .default("18"),

  discountPercent: numeric("discount_percent", {
    precision: 5,
    scale: 2,
  })
    .notNull()
    .default("0"),

  costPrice: numeric("cost_price", {
    precision: 12,
    scale: 2,
  })
    .notNull()
    .default("0"),

  sellingPrice: numeric("selling_price", {
    precision: 12,
    scale: 2,
  }).notNull(),

  trackInventory: boolean("track_inventory").notNull().default(false),

  currentStock: integer("current_stock").notNull().default(0),

  minimumStock: integer("minimum_stock").notNull().default(0),

  unitType: varchar("unit_type", {
    length: 50,
  })
    .notNull()
    .default("pcs"),

  isActive: boolean("is_active").notNull().default(true),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
