const mongoose = require("mongoose");

const ProductsSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      require: true,
      unique: true,
    },

    name: {
      type: String,
      require: true,
      unique: true,
    },
    price: {
      type: Number,
      require: true,
    },
    category: {
      type: String,
      require: false,
    },
    factory: {
      type: String,
      require: false,
    },
    // image: {
    //   type: String,
    // },
    isActive: {
      type: Boolean,
      require: true,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

const Products = mongoose.model("Product", ProductsSchema, "product_catalog");

module.exports = Products;
