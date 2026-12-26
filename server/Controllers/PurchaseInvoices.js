const mongoose = require("mongoose");

const PurchaseInvoice = require("../Models/PurchaseInvoices");
const Products = require("../Models/Products");
const Supplier = require("../Models/Supplier");

// Create Purchase Invoice

// Create Purchase Invoice
async function createPurchaseInvoice(req, res, next) {
  const session = await mongoose.startSession();

  try {
    const { invoiceNumber, supplier, invoiceDate, items, notes } = req.body;

    // Basic validation
    if (!invoiceNumber?.trim()) {
      return res.status(400).json({
        success: false,
        message: "رقم فاتورة الشراء مطلوب",
      });
    }

    if (!supplier || !mongoose.Types.ObjectId.isValid(supplier)) {
      return res.status(400).json({
        success: false,
        message: "المورد غير صحيح",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "يجب إضافة منتج واحد على الأقل",
      });
    }

    if (invoiceDate && !Number.isFinite(new Date(invoiceDate).getTime())) {
      return res.status(400).json({
        success: false,
        message: "تاريخ الفاتورة غير صحيح",
      });
    }

    // Validate supplier
    const supplierExists = await Supplier.findById(supplier);

    if (!supplierExists || !supplierExists.isActive) {
      return res.status(404).json({
        success: false,
        message: "المورد غير موجود أو غير نشط",
      });
    }

    // Validate invoice number
    const existingInvoice = await PurchaseInvoice.findOne({
      invoiceNumber: invoiceNumber.trim(),
    });

    if (existingInvoice) {
      return res.status(409).json({
        success: false,
        message: "رقم فاتورة الشراء مسجل بالفعل",
      });
    }

    const preparedItems = [];
    const usedVariants = new Set();

    let totalAmount = 0;
    let totalQuantity = 0;

    // Validate products and variants
    for (const item of items) {
      const { product, variantId, quantity, purchasePrice } = item;

      if (!mongoose.Types.ObjectId.isValid(product)) {
        return res.status(400).json({
          success: false,
          message: "معرف المنتج غير صحيح",
        });
      }

      if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
        return res.status(400).json({
          success: false,
          message: "الكمية يجب أن تكون عددًا صحيحًا أكبر من صفر",
        });
      }

      if (
        purchasePrice == null ||
        !Number.isFinite(Number(purchasePrice)) ||
        Number(purchasePrice) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "سعر الشراء غير صحيح",
        });
      }

      const productDoc = await Products.findById(product);

      if (!productDoc || !productDoc.isActive) {
        return res.status(404).json({
          success: false,
          message: "المنتج غير موجود أو غير نشط",
        });
      }

      // Every product must have variants
      if (
        !Array.isArray(productDoc.variants) ||
        productDoc.variants.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: `المنتج ${productDoc.name} لا يحتوي على تركيبات ألوان ومقاسات`,
        });
      }

      // Variant is required
      if (!variantId || !mongoose.Types.ObjectId.isValid(variantId)) {
        return res.status(400).json({
          success: false,
          message: `يجب تحديد اللون والمقاس للمنتج: ${productDoc.name}`,
        });
      }

      const variant = productDoc.variants.id(variantId);

      if (!variant) {
        return res.status(404).json({
          success: false,
          message: `التركيبة غير موجودة في المنتج: ${productDoc.name}`,
        });
      }

      // Prevent duplicate product/variant
      const variantKey = `${product}_${variant._id}`;

      if (usedVariants.has(variantKey)) {
        return res.status(400).json({
          success: false,
          message: "لا يمكن تكرار نفس التركيبة في الفاتورة",
        });
      }

      usedVariants.add(variantKey);

      const itemQuantity = Number(quantity);
      const itemPrice = Number(purchasePrice);
      const itemTotal = itemQuantity * itemPrice;

      preparedItems.push({
        product: productDoc._id,
        variantId: variant._id,
        productName: productDoc.name,
        color: variant.color,
        size: variant.size,
        quantity: itemQuantity,
        purchasePrice: itemPrice,
        total: itemTotal,
      });

      totalQuantity += itemQuantity;
      totalAmount += itemTotal;
    }

    // Create invoice and update stock atomically
    let createdInvoice;

    await session.withTransaction(async () => {
      const [invoice] = await PurchaseInvoice.create(
        [
          {
            invoiceNumber: invoiceNumber.trim(),
            supplier,
            invoiceDate: invoiceDate || new Date(),
            items: preparedItems,
            totalQuantity,
            totalAmount,
            status: "received",
            notes,
          },
        ],
        { session },
      );

      // Increase variant stock only
      for (const item of preparedItems) {
        const result = await Products.updateOne(
          {
            _id: item.product,
            "variants._id": item.variantId,
          },
          {
            $inc: {
              "variants.$.stockQty": item.quantity,
            },
          },
          { session },
        );

        if (result.matchedCount !== 1) {
          throw new Error(`فشل تحديث مخزون التركيبة ${item.variantId}`);
        }
      }

      createdInvoice = invoice;
    });

    return res.status(201).json({
      success: true,
      code: "PURCHASE_CREATED",
      invoice: createdInvoice,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "رقم فاتورة الشراء مسجل بالفعل",
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
}

// Get All Purchase Invoices
async function getPurchaseInvoices(req, res, next) {
  try {
    const invoices = await PurchaseInvoice.find()
      .populate("supplier", "name phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: invoices.length,
      invoices,
    });
  } catch (error) {
    next(error);
  }
}

// Get One Purchase Invoice
async function getOnePurchaseInvoice(req, res, next) {
  try {
    const { _id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(_id)) {
      return res.status(400).json({
        success: false,
        message: "معرف الفاتورة غير صحيح",
      });
    }

    const invoice = await PurchaseInvoice.findById(_id).populate(
      "supplier",
      "name phone address",
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "فاتورة الشراء غير موجودة",
      });
    }

    return res.status(200).json({
      success: true,
      invoice,
    });
  } catch (error) {
    next(error);
  }
}

async function updatePurchaseInvoice(req, res, next) {
  const session = await mongoose.startSession();

  try {
    const { _id } = req.params;
    const { invoiceNumber, supplier, invoiceDate, items, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(_id)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_PURCHASE_ID",
        message: "معرف فاتورة الشراء غير صحيح",
      });
    }

    if (!invoiceNumber?.trim()) {
      return res.status(400).json({
        success: false,
        message: "رقم فاتورة الشراء مطلوب",
      });
    }

    if (!supplier || !mongoose.Types.ObjectId.isValid(supplier)) {
      return res.status(400).json({
        success: false,
        message: "المورد غير صحيح",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "يجب إضافة منتج واحد على الأقل",
      });
    }

    if (invoiceDate && !Number.isFinite(new Date(invoiceDate).getTime())) {
      return res.status(400).json({
        success: false,
        message: "تاريخ الفاتورة غير صحيح",
      });
    }

    let updatedInvoice;

    await session.withTransaction(async () => {
      const purchase = await PurchaseInvoice.findById(_id).session(session);

      if (!purchase) {
        const error = new Error("فاتورة الشراء غير موجودة");
        error.status = 404;
        error.code = "PURCHASE_NOT_FOUND";
        throw error;
      }

      if (purchase.status !== "received") {
        const error = new Error("لا يمكن تعديل فاتورة غير مستلمة");
        error.status = 400;
        error.code = "PURCHASE_NOT_RECEIVED";
        throw error;
      }

      // Check duplicate invoice number
      const existingInvoice = await PurchaseInvoice.findOne({
        _id: { $ne: _id },
        invoiceNumber: invoiceNumber.trim(),
      }).session(session);

      if (existingInvoice) {
        const error = new Error("رقم فاتورة الشراء مسجل بالفعل");
        error.status = 409;
        error.code = "DUPLICATE_INVOICE_NUMBER";
        throw error;
      }

      // Validate supplier
      const supplierExists = await Supplier.findById(supplier).session(session);

      if (!supplierExists || !supplierExists.isActive) {
        const error = new Error("المورد غير موجود أو غير نشط");
        error.status = 404;
        error.code = "SUPPLIER_NOT_FOUND";
        throw error;
      }

      // Prepare new items
      const preparedItems = [];
      const usedVariants = new Set();

      let totalAmount = 0;
      let totalQuantity = 0;

      for (const item of items) {
        const { product, variantId, quantity, purchasePrice } = item;

        if (!mongoose.Types.ObjectId.isValid(product)) {
          const error = new Error("معرف المنتج غير صحيح");
          error.status = 400;
          error.code = "INVALID_PRODUCT_ID";
          throw error;
        }

        if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
          const error = new Error("الكمية يجب أن تكون عددًا صحيحًا أكبر من صفر");
          error.status = 400;
          error.code = "INVALID_QUANTITY";
          throw error;
        }

        if (
          purchasePrice == null ||
          purchasePrice === "" ||
          !Number.isFinite(Number(purchasePrice)) ||
          Number(purchasePrice) < 0
        ) {
          const error = new Error("سعر الشراء غير صحيح");
          error.status = 400;
          error.code = "INVALID_PURCHASE_PRICE";
          throw error;
        }

        if (!variantId || !mongoose.Types.ObjectId.isValid(variantId)) {
          const error = new Error("يجب تحديد اللون والمقاس للمنتج");
          error.status = 400;
          error.code = "INVALID_VARIANT_ID";
          throw error;
        }

        const productDoc = await Products.findById(product).session(session);

        if (!productDoc || !productDoc.isActive) {
          const error = new Error("المنتج غير موجود أو غير نشط");
          error.status = 404;
          error.code = "PRODUCT_NOT_FOUND";
          throw error;
        }

        const variant = productDoc.variants.id(variantId);

        if (!variant) {
          const error = new Error("التركيبة غير موجودة في المنتج");
          error.status = 404;
          error.code = "VARIANT_NOT_FOUND";
          throw error;
        }

        const variantKey = `${product}_${variantId}`;

        if (usedVariants.has(variantKey)) {
          const error = new Error("لا يمكن تكرار نفس التركيبة في الفاتورة");
          error.status = 400;
          error.code = "DUPLICATE_VARIANT";
          throw error;
        }

        usedVariants.add(variantKey);

        const itemQuantity = Number(quantity);
        const itemPrice = Number(purchasePrice);
        const itemTotal = itemQuantity * itemPrice;

        preparedItems.push({
          product: productDoc._id,
          variantId: variant._id,
          productName: productDoc.name,
          color: variant.color,
          size: variant.size,
          quantity: itemQuantity,
          purchasePrice: itemPrice,
          total: itemTotal,
        });

        totalQuantity += itemQuantity;
        totalAmount += itemTotal;
      }

      // 1. Reverse old invoice quantities
      for (const item of purchase.items) {
        const result = await Products.updateOne(
          {
            _id: item.product,
            variants: {
              $elemMatch: {
                _id: item.variantId,
                stockQty: { $gte: item.quantity },
              },
            },
          },
          {
            $inc: {
              "variants.$.stockQty": -item.quantity,
            },
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          const error = new Error(
            `لا يمكن تعديل الفاتورة لأن مخزون ${item.productName} غير كافٍ`
          );
          error.status = 409;
          error.code = "INSUFFICIENT_STOCK";
          throw error;
        }
      }

      // 2. Apply new invoice quantities
      for (const item of preparedItems) {
        const result = await Products.updateOne(
          {
            _id: item.product,
            "variants._id": item.variantId,
          },
          {
            $inc: {
              "variants.$.stockQty": item.quantity,
            },
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          const error = new Error("فشل تحديث مخزون أحد المنتجات");
          error.status = 409;
          error.code = "STOCK_UPDATE_FAILED";
          throw error;
        }
      }

      // 3. Update invoice
      purchase.invoiceNumber = invoiceNumber.trim();
      purchase.supplier = supplier;
      purchase.invoiceDate = invoiceDate || purchase.invoiceDate;
      purchase.items = preparedItems;
      purchase.totalQuantity = totalQuantity;
      purchase.totalAmount = totalAmount;
      purchase.notes = notes;

      await purchase.save({ session });

      updatedInvoice = purchase;
    });

    return res.status(200).json({
      success: true,
      code: "PURCHASE_UPDATED",
      message: "تم تعديل فاتورة الشراء وتحديث المخزون بنجاح",
      invoice: updatedInvoice,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        code: "DUPLICATE_INVOICE_NUMBER",
        message: "رقم فاتورة الشراء مسجل بالفعل",
      });
    }

    if (error.status) {
      return res.status(error.status).json({
        success: false,
        code: error.code,
        message: error.message,
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
}

async function deletePurchaseInvoice(req, res, next) {
  const session = await mongoose.startSession();

  try {
    const { _id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(_id)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_PURCHASE_ID",
        message: "رقم فاتورة الشراء غير صحيح",
      });
    }

    let deletedPurchase;

    await session.withTransaction(async () => {
      const purchase = await PurchaseInvoice.findById(_id).session(session);

      if (!purchase) {
        const error = new Error("فاتورة الشراء غير موجودة");
        error.status = 404;
        error.code = "PURCHASE_NOT_FOUND";
        throw error;
      }

      for (const item of purchase.items) {
        const result = await Products.updateOne(
          {
            _id: item.product,
            variants: {
              $elemMatch: {
                _id: item.variantId,
                stockQty: { $gte: item.quantity },
              },
            },
          },
          {
            $inc: {
              "variants.$.stockQty": -item.quantity,
            },
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          const error = new Error(
            `لا يمكن حذف الفاتورة لأن مخزون ${item.productName} غير كافٍ`
          );
          error.status = 409;
          error.code = "INSUFFICIENT_STOCK";
          throw error;
        }
      }

      await PurchaseInvoice.deleteOne(
        { _id: purchase._id },
        { session }
      );

      deletedPurchase = purchase;
    });

    return res.status(200).json({
      success: true,
      code: "PURCHASE_DELETED",
      message: "تم حذف فاتورة الشراء وتحديث المخزون بنجاح",
      purchase: deletedPurchase,
    });

  } catch (error) {
    if (error.code === "PURCHASE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        code: error.code,
        message: error.message,
      });
    }

    if (
      error.code === "INSUFFICIENT_STOCK" ||
      error.status === 409
    ) {
      return res.status(409).json({
        success: false,
        code: error.code || "INSUFFICIENT_STOCK",
        message: error.message,
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
}


module.exports = {
  createPurchaseInvoice,
  getPurchaseInvoices,
  getOnePurchaseInvoice,
  updatePurchaseInvoice,
  deletePurchaseInvoice
};
