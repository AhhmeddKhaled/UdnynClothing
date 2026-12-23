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
        (price) => !Number.isFinite(Number(price)) || Number(price) < 0,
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
      })),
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

    console.log("CATEGORY AFTER CREATE:", product.category);

    const savedProduct = await Products.findById(product._id).lean();

    console.log("CATEGORY FROM DATABASE:", savedProduct.category);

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
    const { _id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(_id)) {
      return res.status(400).json({
        success: false,
        message: "رقم المنتج غير صحيح",
      });
    }

    const allowedFields = [
      "name",
      "purchasePrice",
      "wholesalePrice",
      "retailPrice",
      "category",
      "factory",
      "colors",
      "sizes",
      "variants",
      "isActive",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "لا توجد بيانات للتحديث",
      });
    }

    const updatedProduct = await Products.findByIdAndUpdate(
      _id,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        message: "المنتج غير موجود",
      });
    }

    return res.status(200).json({
      success: true,
      message: "تم تحديث المنتج بنجاح",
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
  deleteProduct,
};
