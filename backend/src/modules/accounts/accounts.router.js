import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";
import { getAccountsStats, createNonGstBill } from "./accounts.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/stats", getAccountsStats);
router.post("/non-gst", auditLog("non_gst_bills"), createNonGstBill);

export default router;
