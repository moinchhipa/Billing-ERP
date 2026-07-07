import {
  boolean,
  pgTable,
  serial,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const emailOtps = pgTable("email_otps", {
  id: serial("id").primaryKey(),

  email: varchar("email", { length: 255 }).notNull(),

  otp: varchar("otp", { length: 255 }).notNull(),

  expiresAt: timestamp("expires_at").notNull(),

  verified: boolean("verified").default(false),

  isUsed: boolean("is_used").default("false"),

  createdAt: timestamp("created_at").defaultNow(),
});
