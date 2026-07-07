import { db } from "../index.js";
import { invoiceFooter } from "../schema/organization.schema.js";

export const seedInvoiceFooter = async (orgId) => {
  const [footer] = await db
    .insert(invoiceFooter)
    .values({
      orgId,

      termsConditions:
        "Goods once sold will not be taken back or exchanged. Subject to local jurisdiction only.",

      refundPolicy:
        "Refund requests must be submitted within 7 days of purchase. Approved refunds will be processed within 5-7 business days.",

      paymentTerms:
        "Payment is due within 15 days from the invoice date. Late payments may attract additional charges.",

      signatureLable: "Authorized Signatory",

      thankYouMsg:
        "Thank you for your business. We appreciate your trust in Cryonix IT.",
    })
    .returning();

  console.log("✅ Invoice footer seeded");

  return footer;
};
