const Products = require("../Models/Products");

async function getProducts(req, res, next) {
  try {
    const products = await Products.find();

    return res.status(200).json({
      products,
    });
  } catch (err) {
    next(err);
  }
}

async function getOneProduct(req, res, next) {
  try {
    const id = Number(req.params.id);

    const product = await Products.findOne({
      id,
    });

    if (!product) {
      res.status(404).json({ message: "لا يوجد هذا المنتج" });
    }

    res.json({
      product,
    });
  } catch (err) {
    console.log(err);

    next(err);
  }
}
async function createProduct(req, res, next) {
  try {
    const { id, name, price, category, factory } = req.body;

    const product = Products.create({
      id: id,
      name: name.trim(),
      price: price,
      category: category,
      factory: factory,
      isActive: true,
    });

    res.status(201).json({ message: "تم إضافة المنتج بنجاح", product });
  } catch (error) {
    console.log(error);

    next(error);
  }
}
module.exports = {
  getProducts,
  getOneProduct,
  createProduct,
};
