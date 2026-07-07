import { db } from "../../db/index.js";
import { invoices } from "../../db/schema/invoices.schema.js";
import { invoiceItems } from "../../db/schema/invoiceItems.schema.js";
import { customers } from "../../db/schema/customers.schema.js";
import { payments } from "../../db/schema/payments.schema.js";
import { inventoryTransactions } from "../../db/schema/inventoryTransactions.schema.js";
import {
  productServices,
  productTypeEnum,
} from "../../db/schema/productServices.schema.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { eq, and, desc, gte, lte, sql } from "drizzle-orm";

export const getGstr1 = async (req, res) => {
  try {
    const startDate = req.query.startDate || req.body?.startDate;
    const endDate = req.query.endDate || req.body?.endDate;

    const data = await db
      .select({
        invoiceNumber: invoices.invoiceNumber,
        invoiceDate: invoices.invoiceDate,
        customerName: customers.name,
        gstNumber: customers.gstNumber,
        taxAmount: invoices.taxAmmount,
        total: invoices.total,
        gstPercent: invoiceItems.gstPercent,
      })
      .from(invoices)
      .leftJoin(customers, eq(invoices.customerId, customers.id))
      .leftJoin(invoiceItems, eq(invoices.id, invoiceItems.invoiceId))
      .where(
        and(
          eq(invoices.orgId, req.user.orgId),
          gte(invoices.invoiceDate, startDate),
          lte(invoices.invoiceDate, endDate),
        ),
      );

    if (data.length === 0) {
      return res.status(404).json({ message: "No invoices found" });
    }

    const result = data.map((row) => {
      const total = Number(row.total || 0);
      const taxAmount = Number(row.taxAmount || 0);
      const gstAmount = Number(row.gstAmount || 0);

      return {
        invoiceNumber: row.invoiceNumber,
        invoiceDate: row.invoiceDate,
        customerName: row.customerName,
        gstNumber: row.gstNumber,
        gstRate: row.gstPercent,

        taxableValue: total - taxAmount,

        gstAmount: taxAmount,

        invoiceTotal: total,
      };
    });

    res
      .status(200)
      .json(new ApiResponse(200, "GSTR-1 data retrieved successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getTaxSummary = async (req, res) => {
  try {
    const startDate = req.query.startDate || req.body?.startDate;
    const endDate = req.query.endDate || req.body?.endDate;

    const data = await db
      .select({
        invoiceId: invoices.id,
        total: invoices.total,
        taxAmount: invoices.taxAmmount,
        gstPercent: invoiceItems.gstPercent,
      })
      .from(invoices)
      .leftJoin(invoiceItems, eq(invoices.id, invoiceItems.invoiceId))
      .where(
        and(
          eq(invoices.orgId, req.user.orgId),
          gte(invoices.invoiceDate, startDate),
          lte(invoices.invoiceDate, endDate),
        ),
      );

    if (!data.length) {
      return res.status(404).json(new ApiResponse(404, "No tax data found"));
    }

    const summary = {};

    data.forEach((row) => {
      const gstRate = Number(row.gstPercent || 0);
      const total = Number(row.total || 0);
      const taxAmount = Number(row.taxAmount || 0);

      const taxableValue = total - taxAmount;

      if (!summary[gstRate]) {
        summary[gstRate] = {
          gstRate,
          taxableAmount: 0,
          taxAmount: 0,
          invoiceIds: new Set(),
        };
      }

      summary[gstRate].taxableAmount += taxableValue;
      summary[gstRate].taxAmount += taxAmount;
      summary[gstRate].invoiceIds.add(row.invoiceId);
    });

    const result = Object.values(summary).map((item) => ({
      gstRate: item.gstRate,
      taxableAmount: Number(item.taxableAmount.toFixed(2)),
      taxAmount: Number(item.taxAmount.toFixed(2)),
      invoiceCount: item.invoiceIds.size,
    }));

    result.sort((a, b) => a.gstRate - b.gstRate);

    return res
      .status(200)
      .json(new ApiResponse(200, "Tax summary retrieved successfully", result));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getHsnSummary = async (req, res) => {
  try {
    const startDate = req.query.startDate || req.body?.startDate;
    const endDate = req.query.endDate || req.body?.endDate;
    const data = await db
      .select({
        hsnCode: productServices.hsnSacCode,
        productName: productServices.name,
        quantity: invoiceItems.quantity,
        price: invoiceItems.sellingPrice,
        gstPercent: invoiceItems.gstPercent,
      })
      .from(invoiceItems)
      .leftJoin(productServices, eq(invoiceItems.productId, productServices.id))
      .leftJoin(invoices, eq(invoiceItems.invoiceId, invoices.id))
      .where(
        and(
          eq(invoices.orgId, req.user.orgId),
          gte(invoices.invoiceDate, startDate),
          lte(invoices.invoiceDate, endDate),
        ),
      );

    if (!data.length) {
      return res.status(404).json(new ApiResponse(404, "No HSN data found"));
    }

    const summary = {};

    data.forEach((row) => {
      const hsnCode = row.hsnCode || "N/A";
      const quantity = Number(row.quantity || 0);
      const price = Number(row.price || 0);
      const gstPercent = Number(row.gstPercent || 0);

      const taxableValue = quantity * price;
      const gstAmount = (taxableValue * gstPercent) / 100;
      const totalValue = taxableValue + gstAmount;

      if (!summary[hsnCode]) {
        summary[hsnCode] = {
          hsnCode,
          description: row.productName,
          quantity: 0,
          taxableValue: 0,
          gstAmount: 0,
          totalValue: 0,
        };
      }

      summary[hsnCode].quantity += quantity;
      summary[hsnCode].taxableValue += taxableValue;
      summary[hsnCode].gstAmount += gstAmount;
      summary[hsnCode].totalValue += totalValue;
    });

    const result = Object.values(summary).map((item) => ({
      hsnCode: item.hsnCode,
      description: item.description,
      quantity: item.quantity,
      taxableValue: Number(item.taxableValue.toFixed(2)),
      gstPercent: Number(
        (item.gstAmount / item.taxableValue) * 100 || 0,
      ).toFixed(2),
      gstAmount: Number(item.gstAmount.toFixed(2)),
      totalValue: Number(item.totalValue.toFixed(2)),
    }));

    return res
      .status(200)
      .json(new ApiResponse(200, "HSN summary retrieved successfully", result));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getOutstanding = async (req, res) => {
  try {
    const data = await db
      .select({
        invoiceId: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        dueDate: invoices.dueDate,
        total: invoices.total,

        customerName: customers.name,

        paidAmount: payments.amount,
      })
      .from(invoices)
      .leftJoin(customers, eq(invoices.customerId, customers.id))
      .leftJoin(payments, eq(invoices.id, payments.invoiceId))
      .where(eq(invoices.orgId, req.user.orgId));

    const result = data.map((row) => {
      const total = Number(row.total || 0);
      const paid = Number(row.paidAmount || 0);

      return {
        invoiceId: row.invoiceId,
        invoiceNumber: row.invoiceNumber,
        customerName: row.customerName,
        dueDate: row.dueDate,
        invoiceTotal: total,
        paidAmount: paid,
        outstandingAmount: total - paid,
      };
    });
    // .filter((row) => row.outstandingAmount > 0);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          "Outstanding report retrieved successfully",
          result,
        ),
      );
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getSalesSummary = async (req, res) => {
  try {
    const startDate = req.query.startDate || req.body?.startDate;
    const endDate = req.query.endDate || req.body?.endDate;

    const data = await db
      .select({
        total: invoices.total,
        taxAmount: invoices.taxAmmount,
      })
      .from(invoices)
      .where(
        and(
          eq(invoices.orgId, req.user.orgId),
          gte(invoices.invoiceDate, startDate),
          lte(invoices.invoiceDate, endDate),
        ),
      );

    const summary = data.reduce(
      (acc, row) => {
        const total = Number(row.total || 0);
        const tax = Number(row.taxAmount || 0);

        acc.totalInvoices++;
        acc.totalSales += total;
        acc.totalTax += tax;
        acc.netSales += total - tax;

        return acc;
      },
      {
        totalInvoices: 0,
        totalSales: 0,
        totalTax: 0,
        netSales: 0,
      },
    );

    return res.status(200).json(new ApiResponse(200, "Sales summary", summary));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getInvoiceStatusReport = async (req, res) => {
  try {
    const startDate = req.query.startDate || req.body?.startDate;
    const endDate = req.query.endDate || req.body?.endDate;

    const data = await db
      .select({
        status: invoices.status,
      })
      .from(invoices)
      .where(
        eq(invoices.orgId, req.user.orgId),
        gte(invoices.invoiceDate, startDate),
        lte(invoices.invoiceDate, endDate),
      );

    const result = {
      draft: 0,
      sent: 0,
      paid: 0,
      partially_paid: 0,
      overdue: 0,
      cancelled: 0,
    };

    data.forEach((row) => {
      if (row.status) {
        result[row.status]++;
      }
    });

    return res
      .status(200)
      .json(new ApiResponse(200, "Invoice status report", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getCustomerLedger = async (req, res) => {
  try {
    const data = await db
      .select({
        customerId: customers.id,
        customerName: customers.name,
        invoiceId: invoices.id,
        invoiceTotal: invoices.total,
      })
      .from(customers)
      .leftJoin(invoices, eq(customers.id, invoices.customerId))
      .where(eq(customers.orgId, req.user.orgId));

    const paymentData = await db
      .select({
        invoiceId: payments.invoiceId,
        amount: payments.amount,
      })
      .from(payments);

    const paymentMap = {};

    paymentData.forEach((p) => {
      const invoiceId = p.invoiceId;

      if (!paymentMap[invoiceId]) {
        paymentMap[invoiceId] = 0;
      }

      paymentMap[invoiceId] += Number(p.amount);
    });

    const ledger = {};

    data.forEach((row) => {
      if (!ledger[row.customerId]) {
        ledger[row.customerId] = {
          customerId: row.customerId,
          customerName: row.customerName,
          totalInvoices: 0,
          totalBilled: 0,
          totalPaid: 0,
          outstanding: 0,
        };
      }

      const invoiceTotal = Number(row.invoiceTotal || 0);
      const paid = Number(paymentMap[row.invoiceId] || 0);

      ledger[row.customerId].totalInvoices += row.invoiceId ? 1 : 0;
      ledger[row.customerId].totalBilled += invoiceTotal;
      ledger[row.customerId].totalPaid += paid;
      ledger[row.customerId].outstanding += invoiceTotal - paid;
    });

    return res
      .status(200)
      .json(new ApiResponse(200, "Customer ledger", Object.values(ledger)));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getPaymentReport = async (req, res) => {
  try {
    const data = await db
      .select({
        paymentId: payments.id,
        amount: payments.amount,
        paymentDate: payments.paymentDate,
        method: payments.method,

        invoiceNumber: invoices.invoiceNumber,

        customerName: customers.name,
      })
      .from(payments)
      .leftJoin(invoices, eq(payments.invoiceId, invoices.id))
      .leftJoin(customers, eq(invoices.customerId, customers.id))
      .where(eq(invoices.orgId, req.user.orgId));

    return res
      .status(200)
      .json(
        new ApiResponse(200, "Payment report retrieved successfully", data),
      );
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getProductSales = async (req, res) => {
  const startDate = req.query.startDate || req.body?.startDate;
  const endDate = req.query.endDate || req.body?.endDate;

  const data = await db
    .select({
      productId: invoiceItems.productId,
      productName: productServices.name,

      totalQuantity: sql`SUM(${invoiceItems.quantity})`.mapWith(Number),

      totalSales:
        sql`SUM(${invoiceItems.quantity} * ${invoiceItems.sellingPrice})`.mapWith(
          Number,
        ),
    })
    .from(invoiceItems)
    .innerJoin(invoices, eq(invoiceItems.invoiceId, invoices.id))
    .innerJoin(productServices, eq(invoiceItems.productId, productServices.id))
    .where(
      and(
        eq(invoices.orgId, req.user.orgId),
        gte(invoices.invoiceDate, startDate),
        lte(invoices.invoiceDate, endDate),
      ),
    )
    .groupBy(invoiceItems.productId, productServices.name)
    .orderBy(
      desc(sql`SUM(${invoiceItems.quantity} * ${invoiceItems.sellingPrice})`),
    );

  return res
    .status(200)
    .json((200, new ApiResponse(200, "Products sales report", data)));
};

export const getInventory = async (req, res) => {
  try {
    const startDate = req.query.startDate || req.body?.startDate;
    const endDate = req.query.endDate || req.body?.endDate;

    const conditions = [eq(productServices.orgId, req.user.orgId)];
    if (startDate) {
      const start = new Date(startDate);
      start.setUTCHours(0, 0, 0, 0);
      conditions.push(gte(productServices.createdAt, start));
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setUTCHours(23, 59, 59, 999);
      conditions.push(lte(productServices.createdAt, end));
    }

    const data = await db
      .select({
        name: productServices.name,
        sku: productServices.sku,
        productType: productServices.productType,
        currentStock: productServices.currentStock,
        minimumStock: productServices.minimumStock,
        trackInventory: productServices.trackInventory,
        isActive: productServices.isActive,
        updatedAt: productServices.updatedAt,
      })
      .from(productServices)
      .where(and(...conditions));
    console.log(data);

    return res
      .status(200)
      .json(new ApiResponse(200, "Inventory details fetched successfully", data));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getInventoryMovement = async (req, res) => {
  try {
    const startDate = req.query.startDate || req.body?.startDate;
    const endDate = req.query.endDate || req.body?.endDate;

    const conditions = [eq(inventoryTransactions.orgId, req.user.orgId)];
    if (startDate) {
      const start = new Date(startDate);
      start.setUTCHours(0, 0, 0, 0);
      conditions.push(gte(inventoryTransactions.createdAt, start));
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setUTCHours(23, 59, 59, 999);
      conditions.push(lte(inventoryTransactions.createdAt, end));
    }

    const data = await db
      .select({
        productId: inventoryTransactions.productId,
        name: productServices.name,
        transactionType: inventoryTransactions.transactionType,
        quantity: inventoryTransactions.quantity,
        newStock: inventoryTransactions.newStock,
        referenceType: inventoryTransactions.referenceType,
        date: inventoryTransactions.createdAt,
      })
      .from(inventoryTransactions)
      .innerJoin(
        productServices,
        eq(productServices.id, inventoryTransactions.productId),
      )
      .where(and(...conditions));

    return res
      .status(200)
      .json(
        new ApiResponse(200, "Inventory movement fetched successfully", data),
      );
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};
