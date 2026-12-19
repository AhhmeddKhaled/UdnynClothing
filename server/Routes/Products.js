const express = require("express");

const {
  getProducts,
  createProduct,
  getOneProduct,
  updateProduct,
} = require("../Controllers/Products");

const router = express.Router();

router.get("/", getProducts);

router.get("/:_id", getOneProduct);

router.post("/", createProduct);

router.put("/:_id", updateProduct);

module.exports = router;