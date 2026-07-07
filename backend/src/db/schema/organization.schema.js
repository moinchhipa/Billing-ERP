import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  pgEnum,
  integer,
} from "drizzle-orm/pg-core";

export const taxTypeEnum = pgEnum("tax_type", [
  "0%",
  "5%",
  "12%",
  "18%",
  "28%",
]);

export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),

  name: varchar("name", {
    length: 255,
  }).notNull(),

  email: varchar("email", {
    length: 255,
  }).notNull(),

  logoUrl: varchar("logo_url", {
    length: 255,
  }),

  tagline: varchar("tagline", {
    length: 255,
  }),

  businessType: varchar("business_type", {
    length: 255,
  }).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});

export const organizationAddresses = pgTable("organization_addresses", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  fullAddress: varchar("full_address", {
    length: 255,
  }).notNull(),

  city: varchar("city", {
    length: 255,
  }).notNull(),

  state: varchar("state", {
    length: 100,
  }).notNull(),

  pincode: varchar("pincode", {
    length: 10,
  }).notNull(),

  country: varchar("country", {
    length: 100,
  }).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});

export const organizationTaxDetails = pgTable("organization_tax_details", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  gstNumber: varchar("gst_number", {
    length: 255,
  }).notNull(),

  panNumber: varchar("pan_number", {
    length: 255,
  }).notNull(),

  msmeNumber: varchar("msme_number", {
    length: 255,
  }).notNull(),

  udhyamNumber: varchar("udhyam_number", {
    length: 255,
  }).notNull(),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});

export const billingSettings = pgTable("billing_settings", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  invoicePrefix: varchar("invoice_prefix", {
    length: 255,
  }).notNull(),

  quotationPrefix: varchar("quotation_prefix", {
    length: 255,
  }).notNull(),

  challanPrefix: varchar("challan_prefix", {
    length: 255,
  }).notNull(),

  currency: varchar("currency", {
    length: 255,
  }).notNull(),

  taxType: taxTypeEnum("tax_type").default("0%"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});

export const invoiceFooter = pgTable("invoice_footer", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  termsConditions: text("term_conditions"),

  refundPolicy: text("refund_policy"),

  paymentTerms: text("payment_terms"),

  signatureLable: varchar("signature_lable", { length: 255 }),

  thankYouMsg: varchar("thank_you_msg", { length: 255 }),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
