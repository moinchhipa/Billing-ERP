import cron from "node-cron";
import { createBackup } from "../services/backup.service.js";

// Schedule the backup to run once a day at midnight
// "0 0 * * *" runs at 00:00 every day.
cron.schedule("0 0 * * *", async () => {
  console.log("=== CRON JOB: Running scheduled database backup ===");
  try {
    const result = await createBackup();
    if (result.success) {
      console.log(`Cron Backup Success: Uploaded ${result.details.filename}`);
    } else {
      console.error("Cron Backup Failed:", result.error);
    }
  } catch (err) {
    console.error("Cron Backup Exception:", err);
  }
});

console.log("Backup cron job initialized: Running once a day at midnight.");
