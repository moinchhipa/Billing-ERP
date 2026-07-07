// src/db/seeds/quotations.seed.js

import { db } from "../index.js";
import { quotations } from "../schema/quotations.schema.js";

export const seedQuotations = async (
  orgId,
  customerId,
  createdBy
) => {
  const insertedQuotations = await db
    .insert(quotations)
    .values([
      {
        orgId,
        customerId,
        createdBy,
        quotationNumber: "QT-SD-0000001",
        userType: "software",
        quotationDate: "2026-06-20",
        validUntil: "2026-07-04",
        status: "draft",
        total: "25000.00",
      },
      {
        orgId,
        customerId,
        createdBy,
        quotationNumber: "QT-SD-0000002",
        userType: "software",
        quotationDate: "2026-06-20",
        validUntil: "2026-07-15",
        status: "sent",
        total: "45000.00",
      },
      {
        orgId,
        customerId,
        createdBy,
        quotationNumber: "QT-SD-0000003",
        userType: "hardware",
        quotationDate: "2026-06-20",
        validUntil: "2026-08-01",
        status: "paid",
        total: "15000.00",
      },
    ])
    .returning();

  console.log("✅ Quotations seeded successfully");

  return insertedQuotations;
};