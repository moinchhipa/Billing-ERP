import { db } from "../index.js";
import { productServices } from "../schema/productServices.schema.js";

export const seedProducts = async (orgId) => {
  const insertedProducts = await db
    .insert(productServices)
    .values([
      // Software Service
      {
        orgId,
        name: "Website Development",
        sku: "SER-001",
        description: "Full stack MERN website development service",

        productType: "software",

        hsnSacCode: "998314",

        costPrice: "0.00",
        sellingPrice: "25000.00",

        gstPercent: "18",
        discountPercent: "0",

        trackInventory: false,

        currentStock: 0,
        minimumStock: 0,

        unitType: "service",

        isActive: true,
      },

      // Hardware Product
      {
        orgId,
        name: "Dell Inspiron Laptop",
        sku: "LAP-001",
        description: "Dell Inspiron Laptop",

        productType: "hardware",

        hsnSacCode: "847130",

        costPrice: "48000.00",
        sellingPrice: "55000.00",

        gstPercent: "18",
        discountPercent: "10",

        trackInventory: true,

        currentStock: 20,
        minimumStock: 5,

        unitType: "pcs",

        isActive: true,
      },

      // Hardware Product
      {
        orgId,
        name: "Mechanical Keyboard",
        sku: "KEY-001",
        description: "Mechanical Gaming Keyboard",

        productType: "hardware",

        hsnSacCode: "847160",

        costPrice: "1800.00",
        sellingPrice: "2500.00",

        gstPercent: "18",
        discountPercent: "0",

        trackInventory: true,

        currentStock: 100,
        minimumStock: 20,

        unitType: "pcs",

        isActive: true,
      },
    ])
    .returning();

  console.log("✅ Products seeded successfully");

  return insertedProducts;
};
