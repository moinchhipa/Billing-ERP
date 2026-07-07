import { seedOrganization } from "./organization.seed.js";
import { seedAddress } from "./address.seed.js";
import { seedUsers } from "./users.seed.js";
import { seedTaxDetails } from "./taxdetails.seed.js";
import { seedBillingSettings } from "./billingsettings.seed.js";
import { seedCustomers } from "./customers.seed.js";
import { seedProducts } from "./products.seed.js";
import { seedQuotations } from "./quotation.seed.js";
import { seedInvoiceFooter } from "./invoicefooter.seed.js";

const seed = async () => {
  try {
    console.log("🌱 Seeding database...");

    // Organization
    const org = await seedOrganization();

    // Address
    const address = await seedAddress(org.id);

    // Users
    const { user, user2 } = await seedUsers(org.id);

    // Tax Details
    const taxDetails = await seedTaxDetails(org.id);

    // Billing Settings
    const billingSettings = await seedBillingSettings(org.id);

    // Customers
    const customers = await seedCustomers(org.id);

    //Products
    const products = await seedProducts(org.id);

    //Quotations
    const quotations = await seedQuotations(
      org.id,
      customers[0].id, // first customer
      user.id, // created by first user
    );

    // Invoice Footer
    const invoiceFooter = await seedInvoiceFooter(org.id);

    console.log("✅ Database seeded successfully");

    console.log({
      org,
      address,
      user,
      user2,
      taxDetails,
      billingSettings,
      customers,
      products,
      quotations,
      invoiceFooter,
    });

    process.exit(0);
  } catch (error) {
    console.log("❌ Seed failed");
    console.error(error);

    process.exit(1);
  }
};

seed();
