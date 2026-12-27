const express = require("express");

const {
  getProducts,
  createProduct,
  getOneProduct,
  updateProduct,
  deleteProduct,
} = require("../Controllers/ProductsController");

const router = express.Router();

router.get("/", getProducts);

router.get("/:_id", getOneProduct);

router.post("/", createProduct);

router.patch("/:_id", updateProduct);

router.delete("/:_id", deleteProduct)

module.exports = router;