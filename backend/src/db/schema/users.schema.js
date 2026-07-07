import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";
import { organizations } from "./organization.schema.js";

export const userTypeEnum = pgEnum("user_type", ["hardware", "software"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),

  orgId: integer("org_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),

  name: varchar("name", {
    length: 255,
  }).notNull(),

  email: varchar("email", {
    length: 255,
  })
    .unique()
    .notNull(),

  phone: varchar("phone", {
    length: 20,
  }).notNull(),

  password: text("password").notNull(),

  userType: userTypeEnum("user_type").default("software").notNull(),

  jwtRefreshToken: text("jwt_refresh_token"),

  lastLoginTime: timestamp("last_login_time"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),

  updatedAt: timestamp("updated_at", {
    withTimezone: true,
  }).defaultNow(),
});
