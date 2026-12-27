const mongoose = require("mongoose");

// Order Item Schema
const orderItemSchema = new mongoose.Schema(
  {
    // Legacy product ID
    itemId: {
      type: Number,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    color: {
      type: String,
      default: "",
      required: true,
      trim: true,
    },

    size: {
      type: String,
      default: "",
      required: true,
      trim: true,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    offerPrice: {
      type: Number,
      min: 0,
    },

    wholesalePrice: {
      type: Number,
      min: 0,
    },

    retailPrice: {
      type: Number,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer",
      },
    },

    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },

    realImagePath: {
      type: String,
      default: null,
      trim: true,
    },
  },
  { _id: false },
);

// Order Schema
const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    // Customer
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    // Sale Type
    saleType: {
      type: String,
      enum: ["retail", "wholesale"],
      default: "retail",
    },

    // Items
    items: {
      type: [orderItemSchema],
      default: [],
    },

    // Financial Data
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    shippingCost: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Shipping Data
    governorate: {
      type: String,
      required: true,
      trim: true,
    },

    shippingAddress: {
      type: String,
      required: true,
      trim: true,
    },

    shippingCompany: {
      type: String,
      default: "",
      trim: true,
    },

    trackingNumber: {
      type: String,
      default: "",
      trim: true,
    },

    // Customer Notes
    customerNote: {
      type: String,
      default: "",
      trim: true,
    },

    // Order Status
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "preparing",
        "shipping",
        "delivered",
        "cancelled",
        "delivery_failed",
        "returned",
      ],
      default: "pending",
      index: true,
    },

    // Payment
 
    // Payment
    paymentMethod: {
      type: String,
      enum: [
        "cash",
        "cod",
        "credit",
        "bank_transfer",
        "vodafone_cash",
        "wallet",
        "card",
        "other",
      ],
      default: "cash",
    },

    paymentStatus: {
      type: String,
      enum: [
        "unpaid",
        "partial",
        "paid",
        "refunded",
        "partially_refunded",
      ],
      default: "unpaid",
    },


    paymentStatus: {
      type: String,
      enum: ["unpaid", "partial", "paid", "refunded", "partially_refunded"],
      default: "unpaid",
    },

    stockStatus: {
      type: String,
      enum: ["reserved", "deducted", "released"],
      default: "reserved",
    },

    statusUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    statusUpdatedAt: {
      type: Date,
      default: null,
    },

    // Sales Invoice
    salesInvoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalesInvoice",
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
