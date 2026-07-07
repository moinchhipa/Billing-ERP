import { db } from "../index.js";
import { customers } from "../schema/customers.schema.js";

export const seedCustomers = async (orgId) => {
  const insertedCustomers = await db
    .insert(customers)
    .values([
      {
        orgId,
        name: "Sohail Chhipa",
        createdBy: 1,
        companyName: "Cryonix IT",
        phone: "9876543210",
        email: "sohail@example.com",
        billingAddress:
          "Ahmedabad, Gujarat, India - 380001",
        gstNumber: "24ABCDE1234F1Z5",
      },
      {
        orgId,
        name: "Rahul Sharma",
        createdBy: 1,
        companyName: "TechNova Solutions",
        phone: "9988776655",
        email: "rahul@example.com",
        billingAddress:
          "Surat, Gujarat, India - 395003",
        gstNumber: "24FGHIJ5678K1Z2",
      },
    ])
    .returning();

  return insertedCustomers;
};