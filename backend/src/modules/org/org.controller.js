import { application } from "express";
import { db } from "../../db/index.js";
import {
  billingSettings,
  organizationAddresses,
  organizations,
  organizationTaxDetails,
  taxTypeEnum,
} from "../../db/schema/organization.schema.js";
import { users } from "../../db/schema/users.schema.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { eq } from "drizzle-orm";

export const getProfile = async (req, res) => {
  try {
    const [result] = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        email: organizations.email,
        logo_url: organizations.logoUrl,
        tagline: organizations.tagline,
        bussiness_type: organizations.businessType,
      })
      .from(users)
      .innerJoin(organizations, eq(organizations.id, users.orgId))
      .where(eq(users.id, req.user.id));

    if (!result) {
      return res
        .status(404)
        .json(new ApiResponse(404, "Organization not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Profile fetched successfully", result));
  } catch (e) {
    console.log(e);

    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const updateProfile = async (req, res) => {
  const { name, email, logo_url, tagline, business_type } = req.body;
  try {
    const [user] = await db
      .select({
        orgId: users.orgId,
      })
      .from(users)
      .where(eq(users.id, req.user.id));

    if (!user) {
      return res.status(404).json(new ApiResponse(404, "User not found"));
    }
    const [updated] = await db
      .update(organizations)
      .set({
        name,
        email,
        logo_url,
        tagline,
        businessType: business_type,
        updatedAt: new Date(),
      })
      .where(eq(organizations.id, user.orgId))
      .returning();

    if (!updated) {
      return res
        .status(404)
        .json(new ApiResponse(404, "Organization not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Profile updated successfully", updated));

    res.status(200).json(new ApiResponse(200, "Updated successfully", updated));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const getAddress = async (req, res) => {
  try {
    const [result] = await db
      .select({
        id: organizationAddresses.id,
        fullAddress: organizationAddresses.fullAddress,
        city: organizationAddresses.city,
        state: organizationAddresses.state,
        pincode: organizationAddresses.pincode,
        country: organizationAddresses.country,
      })
      .from(users)
      .innerJoin(organizationAddresses, eq(users.id, req.user.id))
      .where(eq(users.orgId, organizationAddresses.orgId));

    if (!result) {
      return res
        .status(404)
        .json(new ApiResponse(404, "Organization Address not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Addresses fetched successfully", result));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const updateAddress = async (req, res) => {
  const { fullAddress, city, state, pincode, country } = req.body;
  try {
    const [user] = await db
      .select({
        orgId: users.orgId,
      })
      .from(users)
      .where(eq(users.id, req.user.id));

    if (!user) {
      return res.status(404).json(new ApiResponse(404, "User not found"));
    }

    const [updated] = await db
      .update(organizationAddresses)
      .set({
        fullAddress,
        city,
        state,
        pincode,
        country,
        updatedAt: new Date(),
      })
      .where(eq(organizationAddresses.orgId, user.orgId))
      .returning();

    if (!updated) {
      return res.status(404).json(new ApiResponse(404, "Address not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Address update successful", updated));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const getTaxDetails = async (req, res) => {
  try {
    const [result] = await db
      .select({
        id: organizationTaxDetails.id,
        gstNumber: organizationTaxDetails.gstNumber,
        panNumber: organizationTaxDetails.panNumber,
        msmeNumber: organizationTaxDetails.msmeNumber,
        udhyamNumber: organizationTaxDetails.udhyamNumber,
      })
      .from(users)
      .innerJoin(organizationTaxDetails, eq(users.id, req.user.id))
      .where(eq(users.orgId, organizationTaxDetails.orgId));

    if (!result) {
      return res
        .status(404)
        .json(new ApiResponse(404, "Tax details not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Tax details fetched successfully", result));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const updateTaxDetails = async (req, res) => {
  const { gstNumber, panNumber, msmeNumber, udhyamNumber } = req.body;
  try {
    const [user] = await db
      .select({
        orgId: users.orgId,
      })
      .from(users)
      .where(eq(users.id, req.user.id));

    if (!user) {
      return res.status(404).json(new ApiResponse(404, "User not found"));
    }

    const [updated] = await db
      .update(organizationTaxDetails)
      .set({
        gstNumber,
        panNumber,
        msmeNumber,
        udhyamNumber,
        updatedAt: new Date(),
      })
      .where(eq(organizationTaxDetails.orgId, user.orgId))
      .returning();

    if (!updated) {
      return res.status(404).json(new ApiResponse(404, "Address not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Tax details update successful", updated));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const getBillingSettings = async (req, res) => {
  try {
    const [result] = await db
      .select({
        id: billingSettings.id,
        invoicePrefix: billingSettings.invoicePrefix,
        quotationPrefix: billingSettings.quotationPrefix,
        challanPrefix: billingSettings.challanPrefix,
        currency: billingSettings.currency,
        taxType: billingSettings.taxType,
      })
      .from(users)
      .innerJoin(billingSettings, eq(users.orgId, billingSettings.orgId))
      .where(eq(users.id, req.user.id));

    if (!result) {
      return res
        .status(404)
        .json(new ApiResponse(404, "Tax details not found"));
    }

    return res
      .status(200)
      .json(
        new ApiResponse(200, "Billing settings fetched successfully", result),
      );
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};

export const updateBillingSettings = async (req, res) => {
  const { invoicePrefix, quotationPrefix, challanPrefix, currency, taxType } =
    req.body;
  try {
    const [user] = await db
      .select({
        orgId: users.orgId,
      })
      .from(users)
      .where(eq(users.id, req.user.id));

    if (!user) {
      return res.status(404).json(new ApiResponse(404, "User not found"));
    }

    const [updated] = await db
      .update(billingSettings)
      .set({
        invoicePrefix,
        quotationPrefix,
        challanPrefix,
        currency,
        taxType,
        updatedAt: new Date(),
      })
      .where(eq(billingSettings.orgId, user.orgId))
      .returning();

    if (!updated) {
      return res.status(404).json(new ApiResponse(404, "Address not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, "Billing Setting update successful", updated));
  } catch (e) {
    console.log(e);
    return res.status(500).json(new ApiResponse(500, "Server Error"));
  }
};
