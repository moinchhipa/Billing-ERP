import { db } from "../../db/index.js";
import { payments } from "../../db/schema/payments.schema.js";
import { users } from "../../db/schema/users.schema.js";
import { eq, and, desc, inArray } from "drizzle-orm";
import ApiResponse from "../../utils/ApiResponse.js";
import { invoices } from "../../db/schema/invoices.schema.js";
import { invoiceItems } from "../../db/schema/invoiceItems.schema.js";
import { customers } from "../../db/schema/customers.schema.js";
import { billingSettings } from "../../db/schema/organization.schema.js";
import {
  organizations,
  organizationAddresses,
  organizationTaxDetails,
  invoiceFooter,
} from "../../db/schema/organization.schema.js";
import { productServices } from "../../db/schema/productServices.schema.js";
import { inventoryTransactions } from "../../db/schema/inventoryTransactions.schema.js";

export const getInvoices = async (req, res) => {
  try {
    const result = await db
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        invoiceDate: invoices.invoiceDate,
        dueDate: invoices.dueDate,
        status: invoices.status,
        total: invoices.total,
        customerName: customers.name,
      })
      .from(invoices)
      .leftJoin(customers, eq(invoices.customerId, customers.id))
      .where(eq(invoices.orgId, req.user.orgId))
      .orderBy(desc(invoices.createdAt));
    res
      .status(200)
      .json(new ApiResponse(200, "Invoices retrieved successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const [invoice] = await db
      .select()
      .from(invoices)
      .where(and(eq(invoices.id, id), eq(invoices.orgId, req.user.orgId)));
    if (!invoice) {
      return res.status(404).json(new ApiResponse(404, "Invoice not found"));
    }
    res
      .status(200)
      .json(new ApiResponse(200, "Invoice retrieved successfully", invoice));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const createInvoice = async (req, res) => {
  try {
    const {
      customerId,
      invoiceDate,
      dueDate,
      status,
      taxAmmount,
      discount,
      total,
      items = [],
      payment,
    } = req.body;

    if (!customerId || !invoiceDate || !total) {
      return res
        .status(400)
        .json(new ApiResponse(400, "Missing required fields"));
    }

    let prefix;

    if (req.user.userType === "software") {
      prefix = "SD";
    } else if (req.user.userType === "hardware") {
      prefix = "HD";
    } else {
      return res.status(400).json(new ApiResponse(400, "Invalid user type"));
    }

    // Get last invoice of same user type
    const [lastInvoice] = await db
      .select({
        invoiceNumber: invoices.invoiceNumber,
      })
      .from(invoices)
      .where(
        and(
          eq(invoices.orgId, req.user.orgId),
          eq(invoices.userType, req.user.userType),
        ),
      )
      .orderBy(desc(invoices.id))
      .limit(1);

    let nextNumber = 1;

    if (lastInvoice?.invoiceNumber) {
      const currentNumber = parseInt(
        lastInvoice.invoiceNumber.split("-")[2],
        10,
      );

      nextNumber = currentNumber + 1;
    }

    const serialNumber = String(nextNumber).padStart(7, "0");

    const invoiceNumber = `CIT-${prefix}-${serialNumber}`;

    const result = await db.transaction(async (tx) => {
      // Create Invoice
      const [invoice] = await tx
        .insert(invoices)
        .values({
          orgId: req.user.orgId,
          createdBy: req.user.id,
          userType: req.user.userType,
          invoiceNumber,
          customerId,
          invoiceDate,
          dueDate,
          status,
          taxAmmount,
          discount,
          total,
        })
        .returning();

      // Create Invoice Items
      let createdItems = [];

      if (items.length > 0) {
        createdItems = await tx
          .insert(invoiceItems)
          .values(
            items.map((item) => ({
              invoiceId: invoice.id,
              productId: item.productId,
              quantity: item.quantity,
              sellingPrice: item.sellingPrice,
              gstPercent: item.gstPercent || "0",
              discount: item.discount || "0",
              lineTotal: item.lineTotal,
            })),
          )
          .returning();
      }

      const productIds = [...new Set(items.map((item) => item.productId))];

      const products = await tx
        .select()
        .from(productServices)
        .where(inArray(productServices.id, productIds));

      const productMap = new Map();

      for (const product of products) {
        productMap.set(product.id, product);
      }

      const inventoryLogs = [];

      for (const item of items) {
        const product = productMap.get(item.productId);

        if (!product) {
          throw new ApiResponse(400, `${product.name} has insufficient stock`);
        }

        if (!product.trackInventory) {
          continue;
        }

        if (product.currentStock < item.quantity) {
          throw new ApiResponse(400, `${product.name} has insufficient stock`);
        }

        const newStock = product.currentStock - item.quantity;
        product.currentStock = newStock;

        await tx
          .update(productServices)
          .set({
            currentStock: newStock,
          })
          .where(eq(productServices.id, item.productId));

        inventoryLogs.push({
          orgId: req.user.orgId,

          productId: product.id,

          transactionType: "sale",

          quantity: item.quantity,

          newStock,

          referenceType: "invoice",

          referenceId: invoice.id,

          createdBy: req.user.id,

          notes: `Sale through invoice ${invoice.invoiceNumber}`,
        });
      }

      if (inventoryLogs.length > 0) {
        await tx.insert(inventoryTransactions).values(inventoryLogs);
      }

      let createdPayment = null;

      if (payment) {
        [createdPayment] = await tx
          .insert(payments)
          .values({
            invoiceId: invoice.id,
            amount: payment.amount,
            paymentDate: payment.paymentDate,
            method: payment.method,
            transactionId: payment.transactionId,
            cheuqueNumber: payment.cheuqueNumber,
            notes: payment.notes,
          })
          .returning();
      }

      return {
        invoice,
        items: createdItems,
        payment: createdPayment,
      };
    });

    return res
      .status(201)
      .json(new ApiResponse(201, "Invoice created successfully", result));
  } catch (e) {
    console.error(e);

    return res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      customerId,
      invoiceDate,
      dueDate,
      status,
      taxAmmount,
      discount,
      total,
    } = req.body;

    const [existing] = await db
      .select()
      .from(invoices)
      .where(and(eq(invoices.id, id), eq(invoices.orgId, req.user.orgId)));
    if (!existing) {
      return res.status(404).json(new ApiResponse(404, "Invoice not found"));
    }

    const [updated] = await db
      .update(invoices)
      .set({
        customerId,
        invoiceDate,
        dueDate,
        status,
        taxAmmount,
        discount,
        total,
      })
      .where(eq(invoices.id, id))
      .returning();

    res
      .status(200)
      .json(new ApiResponse(200, "Invoice updated successfully", updated));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db
      .select()
      .from(invoices)
      .where(and(eq(invoices.id, id), eq(invoices.orgId, req.user.orgId)));

    if (!existing) {
      return res.status(404).json(new ApiResponse(404, "Invoice not found"));
    }

    await db
      .delete(invoices)
      .where(and(eq(invoices.id, id), eq(invoices.orgId, req.user.orgId)));
    res.status(200).json(new ApiResponse(200, "Invoice deleted successfully"));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getInvoicePdf = async (req, res) => {
  try {
    const { id } = req.params;

    // Invoice + Customer + Organization
    const [invoiceData] = await db
      .select({
        invoice: invoices,
        customer: customers,
        organization: organizations,
      })
      .from(invoices)
      .leftJoin(customers, eq(invoices.customerId, customers.id))
      .leftJoin(organizations, eq(invoices.orgId, organizations.id))
      .where(
        and(eq(invoices.id, Number(id)), eq(invoices.orgId, req.user.orgId)),
      );

    if (!invoiceData) {
      return res.status(404).json(new ApiResponse(404, "Invoice not found"));
    }

    const orgId = invoiceData.organization.id;

    // Organization Address
    const [organizationAddress] = await db
      .select()
      .from(organizationAddresses)
      .where(eq(organizationAddresses.orgId, orgId));

    // Organization Tax Details
    const [organizationTax] = await db
      .select()
      .from(organizationTaxDetails)
      .where(eq(organizationTaxDetails.orgId, orgId));

    // Billing Settings
    const [billing] = await db
      .select()
      .from(billingSettings)
      .where(eq(billingSettings.orgId, orgId));

    // Invoice Footer
    const [footer] = await db
      .select()
      .from(invoiceFooter)
      .where(eq(invoiceFooter.orgId, orgId));

    // Invoice Items + Product Details
    const items = await db
      .select({
        item: invoiceItems,
        product: productServices,
      })
      .from(invoiceItems)
      .leftJoin(productServices, eq(invoiceItems.productId, productServices.id))
      .where(eq(invoiceItems.invoiceId, Number(id)));

    // Payment
    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.invoiceId, Number(id)));

    return res.status(200).json(
      new ApiResponse(200, "Invoice PDF data fetched successfully", {
        organization: invoiceData.organization,

        organizationAddress: organizationAddress || null,

        organizationTaxDetails: organizationTax || null,

        billingSettings: billing || null,

        invoiceFooter: footer || null,

        invoice: invoiceData.invoice,

        customer: invoiceData.customer,

        items,

        payment: payment || null,
      }),
    );
  } catch (e) {
    console.error(e);

    return res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};
