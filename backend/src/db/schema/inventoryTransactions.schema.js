import {
  integer,
  pgEnum,
  pgTable,
  serial,
  timestamp,
  text,
} from "drizzle-orm/pg-core";
import { invoices } from "./invoices.schema.js";
import { organizations } from "./organization.schema.js";
import { productServices } from "./productServices.schema.js";
import { users } from "./users.schema.js";

export const transactionTypeEnum = new pgEnum("transaction_type", [
  "purchase",
  "sale",
]);

export const inventoryReferenceTypeEnum = pgEnum(
  "inventory_reference_type_enum",
  ["manual", "invoice", "purchase"],
);

export const inventoryTransactions = pgTable("inventory_transactions", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id").references(() => organizations.id, {
    onDelete: "cascade",
  }),

  productId: integer("product_id").references(() => productServices.id).notNull(),

  transactionType: transactionTypeEnum("transaction_type").default("sale"),

  quantity: integer("quantity"),

  newStock: integer("new_stock"),

  referenceType: inventoryReferenceTypeEnum("reference_type").default("manual"),

  referenceId: integer("reference_id"),

  notes: text("notes"),

  createdBy: integer("created_by")
    .notNull()
    .references(() => users.id),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),
});
