import { db } from "../index.js";
import { organizationTaxDetails } from "../schema/organization.schema.js";

export const seedTaxDetails = async (orgId) => {
  const [taxDetails] = await db
    .insert(organizationTaxDetails)
    .values({
      orgId,
      gstNumber: "24ABCDE1234F1Z5",
      panNumber: "ABCDE1234F",
      msmeNumber: "MSME123456789",
      udhyamNumber: "UDHYAM-GJ-12-1234567",
    })
    .returning();

  console.log("✅ Tax details seeded");

  return taxDetails;
};