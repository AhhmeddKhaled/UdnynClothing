
const express = require("express");

const {
  createPurchaseInvoice,
  getPurchaseInvoices,
  getOnePurchaseInvoice,
} = require("../Controllers/PurchaseInvoices");

const router = express.Router();

// Get all purchase invoices
router.get("/", getPurchaseInvoices);

// Get one purchase invoice
router.get("/:_id", getOnePurchaseInvoice);

// Create purchase invoice
router.post("/", createPurchaseInvoice);

module.exports = router;
