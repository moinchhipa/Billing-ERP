import { db } from "../index.js";
import { organizationAddresses } from "../schema/organization.schema.js";

export const seedAddress = async (orgId) => {
  const [address] = await db
    .insert(organizationAddresses)
    .values({
      orgId,
      fullAddress: "Modhera circle, Near Bus Stand, Mehsana",
      city: "Mehsana",
      state: "Gujarat",
      pincode: "384001",
      country: "India",
    })
    .returning();

  console.log("✅ Address seeded");

  return address;
};