import { createBackup } from "../../services/backup.service.js";

export const backupDatabase = async (req, res) => {
  try {
    const result = await createBackup();
    
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(500).json(result);
    }
  } catch (error) {
    console.error("Controller Error in backupDatabase:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error during backup process.",
    });
  }
};
