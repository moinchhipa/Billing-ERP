import { db } from "../index.js";
import { organizations } from "../schema/organization.schema.js";

export const seedOrganization = async () => {
  const [org] = await db
    .insert(organizations)
    .values({
      name: "Cryonix IT",
      email: "cryonix@gmail.com",
      logoUrl: "https://dummyimage.com/logo.png",
      tagline: "Billing made easy",
      businessType: "Software",
    })
    .returning();

  console.log("✅ Organization seeded");

  return org;
};