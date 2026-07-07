import { db } from "../../db/index.js";
import { customers } from "../../db/schema/customers.schema.js";
import { challans } from "../../db/schema/challans.schema.js";
import { invoices } from "../../db/schema/invoices.schema.js";
import { organizations } from "../../db/schema/organization.schema.js";
import { invoiceFooter } from "../../db/schema/organization.schema.js";
import { billingSettings } from "../../db/schema/organization.schema.js";

export const getChallan = async (req, res) => {
  try {
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const createChallan = async (req, res) => {
  try {
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};

export const createChallanPdf = async (req, res) => {
  try {
  } catch (e) {
    console.log(e);
    res.status(500).json(new ApiResponse(500, "Internal server error"));
  }
};
