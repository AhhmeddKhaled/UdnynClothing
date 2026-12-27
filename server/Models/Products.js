const mongoose = require("mongoose");

const VariantSchema = new mongoose.Schema(
  {
    color: {
      type: String,
      required: true,
      trim: true,
    },

    size: {
      type: String,
      required: true,
      trim: true,
    },

    stockQty: {
      type: Number,
      default: 0,
      min: 0,
    },

    reservedQty: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: true },
);

const ProductsSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    wholesalePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    retailPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    offerPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    category: String,

    factory: String,

    colors: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => value.length > 0,
        message: "At least one color is required",
      },
    },

    sizes: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => value.length > 0,
        message: "At least one size is required",
      },
    },

    variants: {
      type: [VariantSchema],
      required: true,
      validate: {
        validator: (value) => value.length > 0,
        message: "At least one variant is required",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);
const Products = mongoose.model("Product", ProductsSchema, "product_catalog");

module.exports = Products;
