import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";
import {
  getProfile,
  updateProfile,
  getAddress,
  updateAddress,
  getTaxDetails,
  updateTaxDetails,
  getBillingSettings,
  updateBillingSettings,
} from "./org.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/profile", getProfile);
router.put("/profile/:id", auditLog("organizations"), updateProfile);

router.get("/address", getAddress);
router.put("/address/:id", auditLog("organization_addresses"), updateAddress);

router.get("/tax-details", getTaxDetails);
router.put(
  "/tax-details/:id",
  auditLog("organization_tax_details"),
  updateTaxDetails,
);

router.get("/billing-settings", getBillingSettings);
router.put(
  "/billing-settings/:id",
  auditLog("billing_settings"),
  updateBillingSettings,
);

export default router;
