const mongoose = require("mongoose");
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
    const { _id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(_id)) {
      return res.status(400).json({
        success: false,
        message: "رقم المنتج غير صحيح",
      });
    }

    const product = await Products.findById(_id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "لا يوجد هذا المنتج",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });

  } catch (err) {
    next(err);
  }
}


async function createProduct(req, res, next) {
  try {
    const {
      name,
      purchasePrice,
      wholesalePrice,
      retailPrice,
      category,
      factory,
      colors = [],
      sizes = [],
    } = req.body;

    // Validation
    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "اسم المنتج مطلوب",
      });
    }

    if (
      purchasePrice == null ||
      wholesalePrice == null ||
      retailPrice == null ||
      [purchasePrice, wholesalePrice, retailPrice].some(
        (price) => !Number.isFinite(Number(price)) || Number(price) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "يرجى إدخال أسعار صحيحة",
      });
    }

    if (!Array.isArray(colors) || !Array.isArray(sizes)) {
      return res.status(400).json({
        success: false,
        message: "الألوان والمقاسات يجب أن تكون قوائم",
      });
    }

    // Create variants automatically
    const variants = colors.flatMap((color) =>
      sizes.map((size) => ({
        color: color.trim(),
        size: size.trim(),
        stockQty: 0,
      }))
    );

    const product = await Products.create({
      name: name.trim(),
      purchasePrice: Number(purchasePrice),
      wholesalePrice: Number(wholesalePrice),
      retailPrice: Number(retailPrice),
      category,
      factory,
      colors,
      sizes,
      variants,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "تم إضافة المنتج بنجاح",
      product,
    });

  } catch (error) {
  next(error);
}
}

async function updateProduct(req, res, next) {
  try {
    const productId = Number(req.params.id);

    if (!Number.isFinite(productId)) {
      return res.status(400).json({
        success: false,
        message: "رقم المنتج غير صحيح",
      });
    }

    const { name, price, category, factory, image, isActive } = req.body;

    const existingProduct = await Products.findOne({ id: productId });

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "المنتج غير موجود",
      });
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (price !== undefined) updateData.price = price;
    if (category !== undefined) updateData.category = category;
    if (factory !== undefined) updateData.factory = factory;
    if (image !== undefined) updateData.image = image;
    if (isActive !== undefined) updateData.isActive = isActive;

    // تعديل المنتج
    const updatedProduct = await Products.findOneAndUpdate(
      { id: productId },
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "تم تعديل المنتج بنجاح",
      product: updatedProduct,
    });

  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const { _id } = req.params;

    if (!_id || !mongoose.Types.ObjectId.isValid(_id)) {
      return res.status(400).json({
        success: false,
        message: "رقم المنتج غير صحيح",
      });
    }

    const product = await Products.findById(_id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "المنتج غير موجود",
      });
    }

    await Products.deleteOne({ _id: product._id });

    return res.status(200).json({
      success: true,
      message: "تم حذف المنتج بنجاح",
    });

  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getOneProduct,
  createProduct,
  updateProduct,
  deleteProduct
};
