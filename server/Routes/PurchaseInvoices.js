
const express = require("express");

const {
  createPurchaseInvoice,
  getPurchaseInvoices,
  getOnePurchaseInvoice,
  updatePurchaseInvoice,
  deletePurchaseInvoice,
} = require("../Controllers/PurchaseInvoices");

const router = express.Router();

// Get all purchase invoices
router.get("/", getPurchaseInvoices);

// Get one purchase invoice
router.get("/:_id", getOnePurchaseInvoice);

// Create purchase invoice
router.post("/", createPurchaseInvoice);

// Update purchase invoice
router.patch("/:_id", updatePurchaseInvoice);

// Delete purchase invoice
router.delete("/:_id", deletePurchaseInvoice);

module.exports = router;
