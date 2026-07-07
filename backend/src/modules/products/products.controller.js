import { db } from "../../db/index.js";
import { productServices } from "../../db/schema/productServices.schema.js";
import { eq, and } from "drizzle-orm";
import ApiResponse from "../../utils/ApiResponse.js";
import { validateProduct } from "./products.schema.js";

export const getProducts = async (req, res) => {
  try {
    const result = await db
      .select()
      .from(productServices)
      .where(eq(productServices.orgId, req.user.orgId));

    return res
      .status(200)
      .json(new ApiResponse(200, "Products fetched successfully", result));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const createProducts = async (req, res) => {
  try {
    const validate = validateProduct.safeParse(req.body);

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

    const {
      name,
      description,
      imgUrl,
      sku,
      productType,
      costPrice,
      sellingPrice,
      trackInventory,
      minimumStock,
      currentStock,
      unitType,
      hsnSacCode,
      gstPercent,
      discountPercent,
      isActive = true,
    } = validate.data;

    const [created] = await db
      .insert(productServices)
      .values({
        name,
        description,
        imgUrl,
        sku,
        productType,
        costPrice,
        sellingPrice,
        trackInventory,
        minimumStock,
        currentStock,
        unitType,
        hsnSacCode,
        gstPercent,
        discountPercent,
        isActive,
        orgId: req.user.orgId,
      })
      .returning();
    return res
      .status(201)
      .json(new ApiResponse(201, "Product created successfully", created));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const validate = validateProduct.safeParse(req.body);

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

    const {
      name,
      description,
      imgUrl,
      sku,
      productType,
      costPrice,
      sellingPrice,
      trackInventory,
      minimumStock,
      currentStock,
      unitType,
      hsnSacCode,
      gstPercent,
      discountPercent,
      isActive = true,
    } = validate.data;

    const [existing] = await db
      .select()
      .from(productServices)
      .where(
        and(
          eq(productServices.id, id),
          eq(productServices.orgId, req.user.orgId),
        ),
      );

    if (!existing) {
      return res.status(404).json(new ApiResponse(404, "Product not found"));
    }

    const [updated] = await db
      .update(productServices)
      .set({
        name,
        description,
        imgUrl,
        sku,
        productType,
        costPrice,
        sellingPrice,
        trackInventory,
        minimumStock,
        currentStock,
        unitType,
        hsnSacCode,
        gstPercent,
        discountPercent,
        isActive,
      })
      .where(
        and(
          eq(productServices.id, id),
          eq(productServices.orgId, req.user.orgId),
        ),
      )
      .returning();

    return res
      .status(200)
      .json(new ApiResponse(200, "Product updated successfully", updated));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    await db
      .delete(productServices)
      .where(
        and(
          eq(productServices.id, id),
          eq(productServices.orgId, req.user.orgId),
        ),
      );

    return res
      .status(200)
      .json(new ApiResponse(200, "Product deleted successfully"));
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};
