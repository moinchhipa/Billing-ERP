import { db } from "../../db/index.js";
import { users } from "../../db/schema/users.schema.js";
import { auditLogs } from "../../db/schema/auditlogs.schema.js";
import { eq, and, gte, lte } from "drizzle-orm";
import bcrypt from "bcrypt";
import ApiResponse from "../../utils/ApiResponse.js";

export const getUsers = async (req, res) => {
  try {
    const result = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        userType: users.userType,
      })
      .from(users)
      .where(and(eq(users.orgId, req.user.orgId), eq(users.id, req.user.id)));
    return res
      .status(200)
      .json(new ApiResponse(200, "Users fetched successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, userType } = req.body;

    const [existing] = await db
      .select()
      .from(users)
      .where(and(eq(users.id, id), eq(users.orgId, req.user.orgId)));

    if (!existing) {
      return res.status(404).json(new ApiResponse(404, "User not found"));
    }

    const [updated] = await db
      .update(users)
      .set({
        name,
        email,
        phone,
        userType,
        updatedAt: new Date(),
      })
      .where(and(eq(users.id, id), eq(users.orgId, req.user.orgId)))
      .returning();

    return res
      .status(200)
      .json(new ApiResponse(200, "User updated successfully", updated));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db
      .select()
      .from(users)
      .where(and(eq(users.id, id), eq(users.orgId, req.user.orgId)));

    if (!existing) {
      return res.status(404).json(new ApiResponse(404, "User not found"));
    }

    await db
      .delete(users)
      .where(and(eq(users.id, id), eq(users.orgId, req.user.orgId)));

    return res
      .status(200)
      .json(new ApiResponse(200, "User deleted successfully"));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getUserAuditLogs = async (req, res) => {
  try {
    const { startDate, endDate, tableName } = req.query;

    const conditions = [eq(auditLogs.userId, req.user.id)];

    if (startDate) {
      const start = new Date(startDate);
      start.setUTCHours(0, 0, 0, 0);
      conditions.push(gte(auditLogs.createdAt, start));
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setUTCHours(23, 59, 59, 999);
      conditions.push(lte(auditLogs.createdAt, end));
    }
    if (tableName && tableName !== "all") {
      conditions.push(eq(auditLogs.tableName, tableName));
    }

    const result = await db
      .select({
        id: auditLogs.id,
        userId: auditLogs.userId,
        action: auditLogs.action,
        tableName: auditLogs.tableName,
        recordId: auditLogs.recordId,
        oldValues: auditLogs.oldValues,
        newValues: auditLogs.newValues,
        createdAt: auditLogs.createdAt,
      })
      .from(auditLogs)
      .where(and(...conditions));
    return res
      .status(200)
      .json(
        new ApiResponse(200, "User audit logs fetched successfully", result),
      );
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};
