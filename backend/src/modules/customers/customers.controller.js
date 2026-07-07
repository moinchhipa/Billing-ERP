import { db } from "../../db/index.js";
import { customers } from "../../db/schema/customers.schema.js";
import { payments } from "../../db/schema/payments.schema.js";
import { invoices } from "../../db/schema/invoices.schema.js";
import { users } from "../../db/schema/users.schema.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { organizations } from "../../db/schema/organization.schema.js";
import { eq, and } from "drizzle-orm";
import { customersSchema } from "./customers.schema.js";

export const getCustomers = async (req, res) => {
  try {
    const result = await db
      .select()
      .from(customers)
      .where(eq(customers.orgId, req.user.orgId));
    return res
      .status(200)
      .json(new ApiResponse(200, "Customers fetched successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db
      .select()
      .from(customers)
      .where(and(eq(customers.id, id), eq(customers.orgId, req.user.orgId)));
    if (!result) {
      return res.status(404).json(new ApiResponse(404, "Customer not found"));
    }
    return res
      .status(200)
      .json(new ApiResponse(200, "Customer fetched successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const createCustomer = async (req, res) => {
  try {
    const validate = customersSchema.safeParse(req.body);

    if (!validate.success) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Validation failed",
            null,
            validate.error.flatten().fieldErrors,
          ),
        );
    }

    const { name, companyName, email, phone, billingAddress, gstNumber } =
      validate.data;

    const [result] = await db
      .insert(customers)
      .values({
        name,
        companyName,
        email,
        phone,
        billingAddress,
        gstNumber,
        orgId: req.user.orgId,
        createdBy: req.user.id,
      })
      .returning();
    return res
      .status(201)
      .json(new ApiResponse(201, "Customer created successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { name, companyName, email, phone, billingAddress, gstNumber } =
      req.body;
    const { id } = req.params;

    const [existing] = await db
      .select()
      .from(customers)
      .where(and(eq(customers.id, id), eq(customers.orgId, req.user.orgId)));
    if (!existing) {
      return res.status(404).json(new ApiResponse(404, "Customer not found"));
    }

    const [updated] = await db
      .update(customers)
      .set({
        name,
        companyName,
        email,
        phone,
        billingAddress,
        gstNumber,
        updatedAt: new Date(),
      })
      .where(and(eq(customers.id, id), eq(customers.orgId, req.user.orgId)))
      .returning();
    return res
      .status(200)
      .json(new ApiResponse(200, "Customer updated successfully", updated));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    console.log("Delete customer called");
    const { id } = req.params;
    console.log(id);
    const [existing] = await db
      .select()
      .from(customers)
      .where(and(eq(customers.id, id), eq(customers.orgId, req.user.orgId)));

    if (!existing) {
      return res.status(404).json(new ApiResponse(404, "Customer not found"));
    }

    await db
      .delete(customers)
      .where(and(eq(customers.id, id), eq(customers.orgId, req.user.orgId)));
    return res
      .status(200)
      .json(new ApiResponse(200, "Customer deleted successfully"));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};
