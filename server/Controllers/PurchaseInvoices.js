
const mongoose = require("mongoose");

const PurchaseInvoice = require("../Models/PurchaseInvoices");
const Products = require("../Models/Products");
const Supplier = require("../Models/Supplier");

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

      const hasVariants =
        Array.isArray(productDoc.variants) &&
        productDoc.variants.length > 0;

      let variant = null;

      // Product with variants
      if (hasVariants) {
        if (
          !variantId ||
          !mongoose.Types.ObjectId.isValid(variantId)
        ) {
          return res.status(400).json({
            success: false,
            message: `يجب تحديد اللون والمقاس للمنتج: ${productDoc.name}`,
          });
        }

        variant = productDoc.variants.id(variantId);

        if (!variant) {
          return res.status(404).json({
            success: false,
            message: `التركيبة غير موجودة في المنتج: ${productDoc.name}`,
          });
        }
      } else {
        // Product without variants
        if (variantId) {
          return res.status(400).json({
            success: false,
            message: `المنتج ${productDoc.name} لا يحتوي على تركيبات`,
          });
        }
      }

      // Prevent duplicate product/variant
      const variantKey = `${product}_${variant?._id || "base"}`;

      if (usedVariants.has(variantKey)) {
        return res.status(400).json({
          success: false,
          message: "لا يمكن تكرار نفس المنتج أو التركيبة في الفاتورة",
        });
      }

      usedVariants.add(variantKey);

      const itemQuantity = Number(quantity);
      const itemPrice = Number(purchasePrice);
      const itemTotal = itemQuantity * itemPrice;

      preparedItems.push({
        product: productDoc._id,
        variantId: variant?._id || null,
        productName: productDoc.name,
        color: variant?.color || "",
        size: variant?.size || "",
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

      // Increase stock
      for (const item of preparedItems) {
        let result;

        if (item.variantId) {
          // Product with variants
          result = await Products.updateOne(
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
        } else {
          // Product without variants
          result = await Products.updateOne(
            {
              _id: item.product,
              variants: { $size: 0 },
            },
            {
              $inc: {
                stockQty: item.quantity,
              },
            },
            { session },
          );
        }

        if (result.matchedCount !== 1) {
          throw new Error(
            `فشل تحديث مخزون المنتج ${item.product}`,
          );
        }
      }

      createdInvoice = invoice;
    });

    return res.status(201).json({
      success: true,
      message: "تم إنشاء فاتورة الشراء وتحديث المخزون بنجاح",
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

module.exports = {
  createPurchaseInvoice,
  getPurchaseInvoices,
  getOnePurchaseInvoice,
};
