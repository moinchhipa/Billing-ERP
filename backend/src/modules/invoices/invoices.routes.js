import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";
import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getInvoicePdf,
} from "./invoices.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/", getInvoices);
router.get("/:id", getInvoiceById);
router.post("/", auditLog("invoices"), createInvoice);
router.put("/:id", auditLog("invoices"), updateInvoice);
router.delete("/:id", auditLog("invoices"), deleteInvoice);
router.get("/:id/pdf", getInvoicePdf);

export default router;
