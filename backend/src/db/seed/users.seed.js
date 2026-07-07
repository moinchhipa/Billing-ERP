import bcrypt from "bcrypt";
import { db } from "../index.js";
import { users } from "../schema/users.schema.js";

export const seedUsers = async (orgId) => {
  // First User
  const hashedPassword = await bcrypt.hash("moin", 10);

  const [user] = await db
    .insert(users)
    .values({
      orgId,
      name: "Moin",
      email: "moin@gmail.com",
      phone: "8990708789",
      password: hashedPassword,
    })
    .returning();

  // Second User
  const hashedPassword2 = await bcrypt.hash("tirth", 10);

  const [user2] = await db
    .insert(users)
    .values({
      orgId,
      name: "Tirth",
      email: "chhipamoin249@gmail.com",
      phone: "9876543210",
      password: hashedPassword2,
    })
    .returning();

  console.log("✅ Users seeded");

  return { user, user2 };
};