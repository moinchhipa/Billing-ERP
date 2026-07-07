import express from "express";
import { verifyAccesstoken } from "../../middleware/auth.middleware.js";
import { auditLog } from "../../middleware/auditLog.middleware.js";
import {
  getUsers,
  getUserAuditLogs,
  updateUser,
  deleteUser,
} from "./users.controller.js";

const router = express.Router();

router.use(verifyAccesstoken);

router.get("/", getUsers);
router.put("/:id", auditLog("users"), updateUser);
router.delete("/:id", auditLog("users"), deleteUser);
router.get("/audit-logs", getUserAuditLogs);

export default router;
