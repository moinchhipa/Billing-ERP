import { eq, and, gte, lte, desc } from "drizzle-orm";
import { db } from "../../db/index.js";
import { invoices } from "../../db/schema/invoices.schema.js";
import { nonGstBills } from "../../db/schema/nongstbills.schema.js";
import ApiResponse from "../../utils/ApiResponse.js";

export const getAccountsStats = async (req, res) => {
  try {
    const { filter = "month", startDate, endDate, category = "overall" } = req.query;
    let start, end;
    const now = new Date();

    if (filter === "day") {
      start = new Date(now.setHours(0, 0, 0, 0)).toISOString().split("T")[0];
      end = new Date(now.setHours(23, 59, 59, 999)).toISOString().split("T")[0];
    } else if (filter === "week") {
      const day = now.getDay();
      const diff = now.getDate() - day;
      const startOfWeek = new Date(now.setDate(diff));
      start = new Date(startOfWeek.setHours(0, 0, 0, 0)).toISOString().split("T")[0];
      end = new Date().toISOString().split("T")[0];
    } else if (filter === "month") {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      start = firstDay.toISOString().split("T")[0];
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0];
    } else if (filter === "year") {
      start = `${now.getFullYear()}-01-01`;
      end = `${now.getFullYear()}-12-31`;
    } else if (filter === "custom") {
      start = startDate;
      end = endDate;
    }

    // Query Regular Invoices
    const invoiceConditions = [eq(invoices.orgId, req.user.orgId)];
    if (start) invoiceConditions.push(gte(invoices.invoiceDate, start));
    if (end) invoiceConditions.push(lte(invoices.invoiceDate, end));
    if (category === "software" || category === "hardware") {
      invoiceConditions.push(eq(invoices.userType, category));
    }

    const invoiceData = await db
      .select({
        id: invoices.id,
        invoiceNumber: invoices.invoiceNumber,
        invoiceDate: invoices.invoiceDate,
        total: invoices.total,
        taxAmmount: invoices.taxAmmount,
        status: invoices.status,
      })
      .from(invoices)
      .where(and(...invoiceConditions))
      .orderBy(desc(invoices.createdAt));

    // Query Non-GST Bills
    const nonGstConditions = [eq(nonGstBills.orgId, req.user.orgId)];
    if (start) nonGstConditions.push(gte(nonGstBills.billDate, start));
    if (end) nonGstConditions.push(lte(nonGstBills.billDate, end));
    if (category === "software" || category === "hardware") {
      nonGstConditions.push(eq(nonGstBills.category, category));
    }

    const nonGstData = await db
      .select()
      .from(nonGstBills)
      .where(and(...nonGstConditions))
      .orderBy(desc(nonGstBills.createdAt));

    // Calculations
    const gstSales = invoiceData.reduce((sum, inv) => sum + Number(inv.total || 0), 0);
    const gstTax = invoiceData.reduce((sum, inv) => sum + Number(inv.taxAmmount || 0), 0);
    const nonGstSales = nonGstData.reduce((sum, bill) => sum + Number(bill.totalAmount || 0), 0);

    return res.status(200).json(
      new ApiResponse(200, "Accounts data retrieved successfully", {
        gstSales,
        gstTax,
        nonGstSales,
        invoices: invoiceData,
        nonGstBills: nonGstData,
      }),
    );
  } catch (error) {
    console.error("Error in getAccountsStats:", error);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const createNonGstBill = async (req, res) => {
  try {
    const { description, customerName, billDate, totalAmount, category = "software" } = req.body;

    if (!customerName || !billDate || !totalAmount) {
      return res.status(400).json(new ApiResponse(400, "Customer, date, and amount are required"));
    }

    const [newBill] = await db
      .insert(nonGstBills)
      .values({
        orgId: req.user.orgId,
        description,
        customerName,
        billDate,
        totalAmount: String(totalAmount),
        category,
        createdBy: req.user.id,
      })
      .returning();

    return res
      .status(201)
      .json(new ApiResponse(201, "Non-GST bill created successfully", newBill));
  } catch (error) {
    console.error("Error in createNonGstBill:", error);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};
