const mongoose = require("mongoose");

const AvailableStockSchema = new mongoose.Schema(
  {
    itemId: {
      type: Number,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
    },

    qty: {
      type: Number,
      default: 0,
    },

    purchasePrice: {
      type: Number,
      default: 0,
    },

    wholesalePrice: {
      type: Number,
      default: 0,
    },

    retailPrice: {
      type: Number,
      default: 0,
    },

    offerPrice: {
      type: Number,
      default: 0,
    },

    category: {
      type: String,
      default: null,
    },

    manufacturer: {
      type: String,
      default: null,
    },

    imagePath: {
      type: String,
      default: null,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "AvailableStock",
  AvailableStockSchema
);

const AvailableStock = mongoose.model("AvailableStock", AvailableStockSchema);

console.log("AvailableStock Collection:", AvailableStock.collection.name);

module.exports = AvailableStock;