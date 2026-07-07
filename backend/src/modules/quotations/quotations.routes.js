import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";
import {
  getQuotations,
  createQuotations,
  convertToInvoice,
  getQuotationPdf,
} from "./quotations.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/", getQuotations);
router.post("/", auditLog("quotations"), createQuotations);
router.post("/:id/convert", auditLog("quotations"), convertToInvoice);
router.get("/:id/pdf", getQuotationPdf);

export default router;
