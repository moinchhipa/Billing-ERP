import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";
import {
  getProducts,
  createProducts,
  updateProduct,
  deleteProduct,
} from "./products.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/", getProducts);
router.post("/", auditLog("product_services"), createProducts);
router.put("/:id", auditLog("product_services"), updateProduct);
router.delete("/:id", auditLog("product_services"), deleteProduct);

export default router;
