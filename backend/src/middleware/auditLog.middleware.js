import { db } from "../db/index.js";
import { auditLogs } from "../db/schema/auditlogs.schema.js";
import { sql } from "drizzle-orm";

export const auditLog = (tableName, recordIdSource = "org_id") => {
  return async (req, res, next) => {
    try {
      // ── 1. Capture old values before any change ──────────────
      let oldValues = null;

      if (["PUT", "DELETE", "PATCH"].includes(req.method)) {
        const recordId = req.params.id
          ? parseInt(req.params.id)
          : req.user?.[recordIdSource]
            ? parseInt(req.user[recordIdSource])
            : null;

        if (recordId) {
          // rawQuery since table name is dynamic across all modules
          const result = await db.execute(
            sql`SELECT * FROM ${sql.identifier(tableName)} WHERE id = ${recordId} LIMIT 1`,
          );
          oldValues = result.rows?.[0] ?? null;
        }
      }

      req.auditOldValues = oldValues;

      // ── 2. Write log after response is sent ──────────────────
      res.on("finish", async () => {
        if (res.statusCode >= 400) return;

        try {
          const recordId = req.params.id
            ? parseInt(req.params.id)
            : res.locals.newRecordId
              ? parseInt(res.locals.newRecordId)
              : req.user?.orgId
                ? parseInt(req.user.orgId)
                : null;

          if (!recordId) {
            console.error("[AuditLog] Missing recordId");
            return;
          }

          await db.insert(auditLogs).values({
            userId: req.user?.id ?? null,
            action: methodToAction(req.method),
            tableName,
            recordId,
            oldValues: oldValues ?? null,
            newValues: req.method !== "DELETE" ? req.body : null,
          });
        } catch (logErr) {
          console.error("[AuditLog] Failed to write log:", logErr.message);
        }
      });

      next();
    } catch (err) {
      console.error("[AuditLog] Pre-request error:", err.message);
      next(); // never block the request
    }
  };
};

// ── Helper ────────────────────────────────────────────────────
function methodToAction(method) {
  const map = {
    POST: "CREATE",
    PUT: "UPDATE",
    PATCH: "UPDATE",
    DELETE: "DELETE",
  };
  return map[method] || method;
}
