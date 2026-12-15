const express = require("express");
const { getProducts, createProduct, getOneProduct } = require("../Controllers/Products");
const router = express.Router();

router.get("/",getProducts);

router.get("/:id",getOneProduct);

router.post("/",createProduct);




module.exports = router;