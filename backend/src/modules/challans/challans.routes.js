import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";
import {
  getChallan,
  createChallan,
  createChallanPdf,
} from "./challans.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/", getChallan);
router.post("/", auditLog("challans"), createChallan);
router.get("/:id/pdf", auditLog("challans"), createChallanPdf);

export default router;
