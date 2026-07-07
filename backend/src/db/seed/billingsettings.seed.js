import { db } from "../index.js";
import { billingSettings } from "../schema/organization.schema.js";

export const seedBillingSettings = async (orgId) => {
  const [settings] = await db
    .insert(billingSettings)
    .values({
      orgId,

      invoicePrefix: "INV",

      quotationPrefix: "QUO",

      challanPrefix: "CHL",

      currency: "INR",

      taxType: "18%",
    })
    .returning();

  console.log("✅ Billing settings seeded");

  return settings;
};