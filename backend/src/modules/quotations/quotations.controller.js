import { db } from "../../db/index.js";
import { quotations } from "../../db/schema/quotations.schema.js";
import { quotationItems } from "../../db/schema/quotationItems.schema.js";
import { invoices } from "../../db/schema/invoices.schema.js";
import { customers } from "../../db/schema/customers.schema.js";
import { 
  billingSettings,
  organizations,
  organizationAddresses,
  organizationTaxDetails,
  invoiceFooter
} from "../../db/schema/organization.schema.js";
import { productServices } from "../../db/schema/productServices.schema.js";
import { eq, desc, and } from "drizzle-orm";
import ApiResponse from "../../utils/ApiResponse.js";

export const getQuotations = async (req, res) => {
  try {
    const result = await db
      .select({
        id: quotations.id,
        quotationNumber: quotations.quotationNumber,
        quotationDate: quotations.quotationDate,
        validUntil: quotations.validUntil,
        status: quotations.status,
        total: quotations.total,
        customerName: customers.name,
      })
      .from(quotations)
      .leftJoin(customers, eq(quotations.customerId, customers.id))
      .where(eq(quotations.orgId, req.user.orgId))
      .orderBy(desc(quotations.createdAt));
    res
      .status(200)
      .json(new ApiResponse(200, "Quotations retrieved successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const createQuotations = async (req, res) => {
  try {
    const { 
      customerId, 
      quotationDate, 
      validUntil, 
      taxAmmount, 
      discount, 
      total, 
      items = [] 
    } = req.body;

    if (!customerId || !quotationDate || !total) {
      return res
        .status(400)
        .json(new ApiResponse(400, "Missing required fields"));
    }

    const [user] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, customerId));

    if (!user) {
      return res.status(404).json(new ApiResponse(404, "Customer not found"));
    }

    const userType = req.user.userType;
    let prefix;

    if (userType === "software") {
      prefix = "SD";
    } else if (userType === "hardware") {
      prefix = "HD";
    } else {
      return res.status(400).json({
        message: "Invalid user type",
      });
    }

    const [lastQuotation] = await db
      .select({
        quotationNumber: quotations.quotationNumber,
      })
      .from(quotations)
      .where(
        and(
          eq(quotations.orgId, req.user.orgId),
          eq(quotations.userType, req.user.userType)
        )
      )
      .orderBy(desc(quotations.id))
      .limit(1);

    let nextNumber = 1;
    if (lastQuotation?.quotationNumber) {
      const parts = lastQuotation.quotationNumber.split("-");
      const currentNumber = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(currentNumber)) {
        nextNumber = currentNumber + 1;
      }
    }

    const serialNumber = String(nextNumber).padStart(7, "0");

    const [data] = await db
      .select()
      .from(billingSettings)
      .where(eq(billingSettings.orgId, req.user.orgId));

    const quotationPrefix = data?.quotationPrefix || "QUO";
    const quotationNumber = `${quotationPrefix}-${prefix}-${serialNumber}`;

    const result = await db.transaction(async (tx) => {
      const [quotation] = await tx
        .insert(quotations)
        .values({
          orgId: req.user.orgId,
          createdBy: req.user.id,
          userType: req.user.userType,
          customerId,
          quotationNumber,
          quotationDate,
          validUntil,
          taxAmmount,
          discount,
          total,
          status: "draft"
        })
        .returning();

      let createdItems = [];
      if (items.length > 0) {
        createdItems = await tx
          .insert(quotationItems)
          .values(
            items.map((item) => ({
              quotationId: quotation.id,
              productId: item.productId,
              quantity: item.quantity,
              sellingPrice: item.sellingPrice,
              gstPercent: item.gstPercent || "0",
              discount: item.discount || "0",
              lineTotal: item.lineTotal,
            }))
          )
          .returning();
      }

      return {
        quotation,
        items: createdItems,
      };
    });

    res
      .status(201)
      .json(new ApiResponse(201, "Quotation created successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getQuotationPdf = async (req, res) => {
  try {
    const { id } = req.params;

    const [quotationData] = await db
      .select({
        quotation: quotations,
        customer: customers,
        organization: organizations,
      })
      .from(quotations)
      .leftJoin(customers, eq(quotations.customerId, customers.id))
      .leftJoin(organizations, eq(quotations.orgId, organizations.id))
      .where(
        and(eq(quotations.id, Number(id)), eq(quotations.orgId, req.user.orgId))
      );

    if (!quotationData) {
      return res.status(404).json(new ApiResponse(404, "Quotation not found"));
    }

    const orgId = quotationData.organization.id;

    const [organizationAddress] = await db
      .select()
      .from(organizationAddresses)
      .where(eq(organizationAddresses.orgId, orgId));

    const [organizationTax] = await db
      .select()
      .from(organizationTaxDetails)
      .where(eq(organizationTaxDetails.orgId, orgId));

    const [billing] = await db
      .select()
      .from(billingSettings)
      .where(eq(billingSettings.orgId, orgId));

    const [footer] = await db
      .select()
      .from(invoiceFooter)
      .where(eq(invoiceFooter.orgId, orgId));

    const items = await db
      .select({
        item: quotationItems,
        product: productServices,
      })
      .from(quotationItems)
      .leftJoin(productServices, eq(quotationItems.productId, productServices.id))
      .where(eq(quotationItems.quotationId, Number(id)));

    return res.status(200).json(
      new ApiResponse(200, "Quotation PDF data fetched successfully", {
        organization: quotationData.organization,
        organizationAddress: organizationAddress || null,
        organizationTaxDetails: organizationTax || null,
        billingSettings: billing || null,
        invoiceFooter: footer || null,
        quotation: quotationData.quotation,
        customer: quotationData.customer,
        items,
        payment: null, // Quotations don't have payments
      })
    );
  } catch (e) {
    console.error(e);
    return res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const convertToInvoice = async (req, res) => {
  try {
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};
