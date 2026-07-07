import express from "express";
import { backupDatabase } from "./system.controller.js";

const router = express.Router();

// Route to trigger a full database backup to S3
router.post("/backup", backupDatabase);

export default router;
