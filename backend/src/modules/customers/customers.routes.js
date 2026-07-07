import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "./customers.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/", getCustomers);
router.get("/:id", getCustomerById);
router.post("/", auditLog("customers"), createCustomer);
router.put("/:id", auditLog("customers"), updateCustomer);
router.delete("/:id", auditLog("customers"), deleteCustomer);

export default router;
