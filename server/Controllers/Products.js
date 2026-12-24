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

    // Validate name
    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        code: "NAME_REQUIRED",
        message: "اسم المنتج مطلوب",
      });
    }

    // Validate prices
    if (
      purchasePrice == null ||
      wholesalePrice == null ||
      retailPrice == null ||
      [purchasePrice, wholesalePrice, retailPrice].some(
        (price) =>
          !Number.isFinite(Number(price)) || Number(price) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        code: "INVALID_PRICE",
        message: "يرجى إدخال أسعار صحيحة",
      });
    }

    // Validate colors and sizes
    if (!Array.isArray(colors) || !Array.isArray(sizes)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_VARIANTS",
        message: "الألوان والمقاسات يجب أن تكون قوائم",
      });
    }

    const cleanColors = [...new Set(
      colors
        .filter((color) => typeof color === "string")
        .map((color) => color.trim())
        .filter(Boolean)
    )];

    const cleanSizes = [...new Set(
      sizes
        .filter((size) => typeof size === "string")
        .map((size) => size.trim())
        .filter(Boolean)
    )];

    if (cleanColors.length === 0) {
      return res.status(400).json({
        success: false,
        code: "COLORS_REQUIRED",
        message: "يجب إضافة لون واحد على الأقل",
      });
    }

    if (cleanSizes.length === 0) {
      return res.status(400).json({
        success: false,
        code: "SIZES_REQUIRED",
        message: "يجب إضافة مقاس واحد على الأقل",
      });
    }

    // Generate variants
    const variants = cleanColors.flatMap((color) =>
      cleanSizes.map((size) => ({
        color,
        size,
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
      colors: cleanColors,
      sizes: cleanSizes,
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
    const { _id } = req.params;

    // Validate Product ID
    if (!mongoose.Types.ObjectId.isValid(_id)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_PRODUCT_ID",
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

    // Check empty update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        code: "NO_UPDATE_DATA",
        message: "لا توجد بيانات للتحديث",
      });
    }

    // Validate name
    if (
      updateData.name !== undefined &&
      !updateData.name?.trim()
    ) {
      return res.status(400).json({
        success: false,
        code: "NAME_REQUIRED",
        message: "اسم المنتج مطلوب",
      });
    }

    // Validate prices
    const priceFields = [
      "purchasePrice",
      "wholesalePrice",
      "retailPrice",
    ];

    for (const field of priceFields) {
      if (
        updateData[field] !== undefined &&
        (
          !Number.isFinite(Number(updateData[field])) ||
          Number(updateData[field]) < 0
        )
      ) {
        return res.status(400).json({
          success: false,
          code: "INVALID_PRICE",
          message: "يرجى إدخال أسعار صحيحة",
        });
      }
    }

    // Validate colors
    if (updateData.colors !== undefined) {
      if (!Array.isArray(updateData.colors)) {
        return res.status(400).json({
          success: false,
          code: "INVALID_VARIANTS",
          message: "صيغة الألوان والمقاسات غير صحيحة",
        });
      }

      if (updateData.colors.length === 0) {
        return res.status(400).json({
          success: false,
          code: "COLORS_REQUIRED",
          message: "يجب إضافة لون واحد على الأقل",
        });
      }
    }

    // Validate sizes
    if (updateData.sizes !== undefined) {
      if (!Array.isArray(updateData.sizes)) {
        return res.status(400).json({
          success: false,
          code: "INVALID_VARIANTS",
          message: "صيغة الألوان والمقاسات غير صحيحة",
        });
      }

      if (updateData.sizes.length === 0) {
        return res.status(400).json({
          success: false,
          code: "SIZES_REQUIRED",
          message: "يجب إضافة مقاس واحد على الأقل",
        });
      }
    }

    // Update Product
    const updatedProduct = await Products.findByIdAndUpdate(
      _id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    // Product not found
    if (!updatedProduct) {
      return res.status(404).json({
        success: false,
        code: "PRODUCT_NOT_FOUND",
        message: "المنتج غير موجود",
      });
    }

    return res.status(200).json({
      success: true,
      message: "تم تحديث المنتج بنجاح",
      product: updatedProduct,
    });

  } catch (error) {
    // Mongoose Validation Error
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: error.message,
      });
    }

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
