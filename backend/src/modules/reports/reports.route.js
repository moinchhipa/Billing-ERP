import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import {
  getGstr1,
  getTaxSummary,
  getHsnSummary,
  getOutstanding,
  getSalesSummary,
  getInvoiceStatusReport,
  getCustomerLedger,
  getPaymentReport,
  getProductSales,
  getInventory,
  getInventoryMovement,
} from "./reports.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/gstr1", getGstr1);
router.get("/tax-summary", getTaxSummary);
router.get("/hsn-summary", getHsnSummary);
router.get("/outstanding", getOutstanding);
router.get("/sales-summary", getSalesSummary);
router.get("/invoice-status", getInvoiceStatusReport);
router.get("/customer-ledger", getCustomerLedger);
router.get("/payment-report", getPaymentReport);
router.get("/product-sales", getProductSales);
router.get("/inventory", getInventory);
router.get("/inventory-movement", getInventoryMovement);

export default router;
