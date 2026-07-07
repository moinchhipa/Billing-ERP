import fs from "fs/promises";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { S3Client, PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { db } from "../db/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createBackup = async () => {
  try {
    const bucketName = process.env.AWS_S3_BUCKET || process.env.AWS_BUCKET_NAME;
    if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY || !bucketName) {
        throw new Error("Missing AWS S3 credentials or bucket name in environment variables.");
    }

    const s3Client = new S3Client({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    console.log("Starting full database backup...");
    const schemaDir = path.join(__dirname, "../db/schema");
    const files = await fs.readdir(schemaDir);
    const jsFiles = files.filter((f) => f.endsWith(".js"));

    const backupData = {};
    let totalTables = 0;
    let totalRecords = 0;

    for (const file of jsFiles) {
      const modulePath = pathToFileURL(path.join(schemaDir, file)).href;
      const module = await import(modulePath);

      for (const [key, exportedItem] of Object.entries(module)) {
        // Duck-typing to check if the export is a Drizzle Table
        if (
          exportedItem &&
          typeof exportedItem === "object" &&
          (exportedItem[Symbol.for("drizzle:Name")] || exportedItem._?.name || exportedItem.name)
        ) {
          // Filter out relations and non-tables if they accidentally match
          // Drizzle tables typically have getSQL or config properties
          if (typeof exportedItem.getSQL !== "function" && !exportedItem._?.columns) {
              continue;
          }

          const tableName =
            exportedItem[Symbol.for("drizzle:Name")] || exportedItem._?.name || exportedItem.name || key;
          
          console.log(`Processing table: ${tableName}`);
          
          try {
            const records = await db.select().from(exportedItem);
            backupData[tableName] = records;
            totalTables++;
            totalRecords += records.length;
          } catch (err) {
            console.error(`Error fetching data for table ${tableName}:`, err);
            backupData[tableName] = [];
          }
        }
      }
    }

    if (totalTables === 0) {
        throw new Error("No tables found to backup. Ensure schema files are correctly exporting Drizzle tables.");
    }

    const backupObject = {
      metadata: {
        createdAt: new Date().toISOString(),
        version: 1,
        application: "ERP",
        totalTables,
        totalRecords,
      },
      data: backupData,
    };

    const jsonString = JSON.stringify(backupObject);
    const buffer = Buffer.from(jsonString, "utf-8");
    console.log(`Backup JSON generated successfully. Size: ${(buffer.length / 1024).toFixed(2)} KB.`);

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `backup_${timestamp}.json`;

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: filename,
      Body: buffer,
      ContentType: "application/json",
    });

    console.log(`Uploading backup as ${filename} to S3...`);
    const startTime = Date.now();
    await s3Client.send(command);
    const timeTaken = Date.now() - startTime;
    console.log(`Backup successfully uploaded to S3 in ${timeTaken}ms.`);

    // ─────────────────────────────────────────────────────────────────
    // RETENTION POLICY: Keep only 7 most recent backups
    // ─────────────────────────────────────────────────────────────────
    try {
      console.log("Checking backup retention policy (Max 7 backups)...");
      const listCmd = new ListObjectsV2Command({
        Bucket: bucketName,
        Prefix: "backup_",
      });
      const listResponse = await s3Client.send(listCmd);
      
      let existingBackups = listResponse.Contents || [];
      
      if (existingBackups.length > 7) {
        // Sort oldest first based on LastModified
        existingBackups.sort((a, b) => new Date(a.LastModified) - new Date(b.LastModified));
        
        // Calculate how many to delete
        const deleteCount = existingBackups.length - 7;
        const backupsToDelete = existingBackups.slice(0, deleteCount);
        
        for (const backup of backupsToDelete) {
          console.log(`Deleting old backup from S3: ${backup.Key}`);
          await s3Client.send(
            new DeleteObjectCommand({
              Bucket: bucketName,
              Key: backup.Key,
            })
          );
        }
        console.log(`Successfully deleted ${deleteCount} old backup(s).`);
      } else {
        console.log(`Total backups: ${existingBackups.length}. No cleanup required.`);
      }
    } catch (cleanupErr) {
      console.error("Error during backup retention cleanup:", cleanupErr);
      // We don't throw here because the backup itself was successful
    }

    return {
      success: true,
      message: "Backup completed successfully.",
      details: {
        filename,
        totalTables,
        totalRecords,
        sizeKB: (buffer.length / 1024).toFixed(2),
        timeTakenMs: timeTaken,
      },
    };
  } catch (error) {
    console.error("Backup failed:", error);
    return {
      success: false,
      error: error.message || "Failed to create backup",
    };
  }
};
