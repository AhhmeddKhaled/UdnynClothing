
const mongoose = require("mongoose");
const fs = require("fs/promises");
const path = require("path");
const Order = require("../Models/Order");
const Products = require("../Models/Products");
const SalesInvoice = require("../Models/SalesInvoice");
const XLSX = require("xlsx");

const {
  VALID_STATUSES,
  EGYPTIAN_GOVERNORATES,
  ALLOWED_TRANSITIONS,
} = require("../Data/OrdersData");

// ======================================================
// Error helpers
// ======================================================

function isAdmin(req) {
  const role = req.user?.role?.name;
  return role === "admin" || role === "owner";
}

function sendError(res, status, code, message) {
  return res.status(status).json({
    success: false,
    code,
    message,
  });
}

function createConflictError(code, message) {
  const error = new Error(message);
  error.statusCode = 409;
  error.code = code;
  return error;
}

function createNotFoundError(code, message) {
  const error = new Error(message);
  error.statusCode = 404;
  error.code = code;
  return error;
}

function sendTransactionError(res, error) {
  if (error.statusCode) {
    return sendError(
      res,
      error.statusCode,
      error.code || "ORDER_OPERATION_FAILED",
      error.message,
    );
  }

  if (error.code === 11000) {
    return sendError(
      res,
      409,
      "DUPLICATE_ORDER_DATA",
      "Order data already exists",
    );
  }

  return null;
}

// ======================================================
// Number helpers
// ======================================================

function getOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();

  return `UDN-${timestamp}-${random}`;
}

function getInvoiceNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();

  return `INV-${timestamp}-${random}`;
}

// ======================================================
// File helpers
// ======================================================

async function removeUploadedFiles(files = []) {
  await Promise.all(
    files.map(async (file) => {
      if (!file?.path) return;

      try {
        await fs.unlink(file.path);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error(
            "Unable to remove unused order image:",
            error.message,
          );
        }
      }
    }),
  );
}

// ======================================================
// Inventory helpers
// ======================================================

/*
 * Available quantity = stockQty - reservedQty
 */

async function reserveVariantStock({
  productId,
  variantId,
  quantity,
  session,
}) {
  return Products.updateOne(
    {
      _id: productId,
      isActive: true,

      $expr: {
        $let: {
          vars: {
            matchedVariant: {
              $arrayElemAt: [
                {
                  $filter: {
                    input: "$variants",
                    as: "variant",
                    cond: {
                      $eq: ["$$variant._id", variantId],
                    },
                  },
                },
                0,
              ],
            },
          },

          in: {
            $and: [
              {
                $ne: ["$$matchedVariant", null],
              },
              {
                $gte: [
                  {
                    $subtract: [
                      {
                        $ifNull: [
                          "$$matchedVariant.stockQty",
                          0,
                        ],
                      },
                      {
                        $ifNull: [
                          "$$matchedVariant.reservedQty",
                          0,
                        ],
                      },
                    ],
                  },
                  quantity,
                ],
              },
            ],
          },
        },
      },
    },

    [
      {
        $set: {
          variants: {
            $map: {
              input: "$variants",
              as: "variant",
              in: {
                $cond: [
                  {
                    $eq: ["$$variant._id", variantId],
                  },
                  {
                    $mergeObjects: [
                      "$$variant",
                      {
                        reservedQty: {
                          $add: [
                            {
                              $ifNull: [
                                "$$variant.reservedQty",
                                0,
                              ],
                            },
                            quantity,
                          ],
                        },
                      },
                    ],
                  },
                  "$$variant",
                ],
              },
            },
          },
        },
      },
    ],

    {
      session,
      updatePipeline: true,
    },
  );
}

/*
 * Release reserved stock.
 */

async function releaseVariantReservation({
  productId,
  variantId,
  quantity,
  session,
}) {
  return Products.updateOne(
    {
      _id: productId,
      variants: {
        $elemMatch: {
          _id: variantId,
          reservedQty: { $gte: quantity },
        },
      },
    },
    {
      $inc: {
        "variants.$.reservedQty": -quantity,
      },
    },
    { session },
  );
}

/*
 * Deduct actual stock and release reservation.
 */

async function deductVariantStock({
  productId,
  variantId,
  quantity,
  session,
}) {
  return Products.updateOne(
    {
      _id: productId,
      variants: {
        $elemMatch: {
          _id: variantId,
          stockQty: { $gte: quantity },
          reservedQty: { $gte: quantity },
        },
      },
    },
    {
      $inc: {
        "variants.$.stockQty": -quantity,
        "variants.$.reservedQty": -quantity,
      },
    },
    { session },
  );
}

// ======================================================
// Sales invoice helper
// ======================================================

async function createSalesInvoiceForOrder(order, session) {
  if (order.salesInvoice) {
    throw createConflictError(
      "ORDER_INVOICE_ALREADY_EXISTS",
      "This order already has a sales invoice",
    );
  }

  const existingInvoice = await SalesInvoice.findOne({
    order: order._id,
  }).session(session);

  if (existingInvoice) {
    throw createConflictError(
      "ORDER_INVOICE_ALREADY_EXISTS",
      "A sales invoice already exists for this order",
    );
  }

  const invoiceItems = order.items.map((item) => {
    if (!item.product || !item.variantId) {
      throw createConflictError(
        "ORDER_ITEM_REFERENCE_MISSING",
        `Order item ${item.name} is missing product or variant reference`,
      );
    }

    return {
      product: item.product,
      variantId: item.variantId,
      name: item.name,
      color: item.color || "",
      size: item.size || "",
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    };
  });

  const invoice = new SalesInvoice({
    invoiceNumber: getInvoiceNumber(),
    order: order._id,

    customer: order.customer || null,
    customerName: order.customerName,
    customerPhone: order.customerPhone,

    items: invoiceItems,

    subtotal: order.subtotal,
    discount: order.discount || 0,
    shippingCost: order.shippingCost || 0,
    totalAmount: order.totalAmount,

    paymentMethod: order.paymentMethod || "cash",
    paymentStatus: order.paymentStatus || "unpaid",

    status: "issued",

    createdBy: order.createdBy || null,
    notes: order.customerNote || "",
  });

  await invoice.save({ session });

  order.salesInvoice = invoice._id;

  return invoice;
}

// ======================================================
// Create order
// ======================================================

async function createOrder(req, res, next) {
  let session;
  let orderCreated = false;

  const uploadedFiles = Array.isArray(req.files)
    ? req.files
    : [];

  try {
    const body = req.body || {};
    const creatorId = req.user?._id;

    if (!creatorId) {
      return sendError(
        res,
        401,
        "AUTHENTICATION_REQUIRED",
        "Authentication required",
      );
    }

    const {
      customerName,
      customerPhone,
      governorate,
      shippingAddress,
      customerNote = "",
      shippingCost = 0,
    } = body;

    const ALLOWED_PAYMENT_METHODS = [
      "cash",
      "cod",
      "credit",
      "bank_transfer",
      "vodafone_cash",
      "wallet",
      "card",
      "other",
    ];

    const paymentMethod = String(body.paymentMethod || "cash")
      .trim()
      .toLowerCase();

    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return sendError(
        res,
        400,
        "INVALID_PAYMENT_METHOD",
        "Invalid payment method",
      );
    }

    const paymentStatus =
      paymentMethod === "cash" ? "paid" : "unpaid";

    let items = body.items;

    if (typeof items === "string") {
      try {
        items = JSON.parse(items);
      } catch {
        return sendError(
          res,
          400,
          "INVALID_ORDER_ITEMS_FORMAT",
          "Invalid order items format",
        );
      }
    }

    if (
      typeof customerName !== "string" ||
      !customerName.trim() ||
      customerName.trim().length > 120
    ) {
      return sendError(
        res,
        400,
        "INVALID_CUSTOMER_NAME",
        "Valid customer name is required",
      );
    }

    if (
      typeof customerPhone !== "string" ||
      !customerPhone.trim() ||
      customerPhone.trim().length > 30
    ) {
      return sendError(
        res,
        400,
        "INVALID_CUSTOMER_PHONE",
        "Valid customer phone is required",
      );
    }

    if (
      typeof governorate !== "string" ||
      !EGYPTIAN_GOVERNORATES.includes(governorate.trim())
    ) {
      return sendError(
        res,
        400,
        "INVALID_GOVERNORATE",
        "Please select a valid governorate",
      );
    }

    if (
      typeof shippingAddress !== "string" ||
      !shippingAddress.trim() ||
      shippingAddress.trim().length > 1000
    ) {
      return sendError(
        res,
        400,
        "INVALID_SHIPPING_ADDRESS",
        "Valid shipping address is required",
      );
    }

    if (
      typeof customerNote !== "string" ||
      customerNote.length > 2000
    ) {
      return sendError(
        res,
        400,
        "INVALID_CUSTOMER_NOTE",
        "Invalid customer note",
      );
    }

    const parsedShippingCost = Number(shippingCost);

    if (
      !Number.isFinite(parsedShippingCost) ||
      parsedShippingCost < 0 ||
      !Number.isSafeInteger(
        Math.round(parsedShippingCost * 100),
      )
    ) {
      return sendError(
        res,
        400,
        "INVALID_SHIPPING_COST",
        "Invalid shipping cost",
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return sendError(
        res,
        400,
        "ORDER_ITEMS_REQUIRED",
        "Order must contain at least one item",
      );
    }

    if (items.length > 100) {
      return sendError(
        res,
        400,
        "TOO_MANY_ORDER_ITEMS",
        "Order contains too many items",
      );
    }

    // Associate uploaded images with variants.
    const imagePathByVariantId = new Map();

    for (const file of uploadedFiles) {
      const match = /^itemImage_([a-f\d]{24})$/i.exec(
        file.fieldname,
      );

      if (!match) {
        return sendError(
          res,
          400,
          "INVALID_IMAGE_FIELD_NAME",
          "An uploaded image has an invalid field name",
        );
      }

      const variantId = match[1].toLowerCase();

      if (imagePathByVariantId.has(variantId)) {
        return sendError(
          res,
          400,
          "DUPLICATE_VARIANT_IMAGE",
          "More than one image was uploaded for the same variant",
        );
      }

      imagePathByVariantId.set(
        variantId,
        `/uploads/order-items/${path.basename(file.filename)}`,
      );
    }

    // Validate and combine repeated variants.
    const quantitiesByVariantId = new Map();

    for (const item of items) {
      const productId = String(
        item?.productId || "",
      ).trim();

      const variantId = String(
        item?.variantId || "",
      ).trim().toLowerCase();

      const quantity = Number(item?.quantity);

      const priceType = String(
        item?.priceType || "",
      )
        .trim()
        .toLowerCase();

      if (!mongoose.isValidObjectId(productId)) {
        return sendError(
          res,
          400,
          "INVALID_PRODUCT_ID",
          "Each item must have a valid productId",
        );
      }

      if (!mongoose.isValidObjectId(variantId)) {
        return sendError(
          res,
          400,
          "INVALID_VARIANT_ID",
          "Each item must have a valid variantId",
        );
      }

      if (
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        return sendError(
          res,
          400,
          "INVALID_ITEM_QUANTITY",
          "Each quantity must be a positive integer",
        );
      }

      if (
        !["retail", "wholesale", "offer"].includes(priceType)
      ) {
        return sendError(
          res,
          400,
          "INVALID_PRICE_TYPE",
          "Invalid price type",
        );
      }

      const existing = quantitiesByVariantId.get(variantId);

      if (
        existing &&
        (
          existing.productId !== productId ||
          existing.priceType !== priceType
        )
      ) {
        return sendError(
          res,
          400,
          "CONFLICTING_VARIANT_DATA",
          "Conflicting data for the same variant",
        );
      }

      const combinedQuantity =
        (existing?.quantity || 0) + quantity;

      if (!Number.isSafeInteger(combinedQuantity)) {
        return sendError(
          res,
          400,
          "INVALID_COMBINED_QUANTITY",
          "Invalid combined item quantity",
        );
      }

      quantitiesByVariantId.set(variantId, {
        productId,
        variantId,
        quantity: combinedQuantity,
        priceType,
      });
    }

    for (const variantId of imagePathByVariantId.keys()) {
      if (!quantitiesByVariantId.has(variantId)) {
        return sendError(
          res,
          400,
          "IMAGE_VARIANT_NOT_IN_ORDER",
          "An uploaded image belongs to a variant that is not in the order",
        );
      }
    }

    const requestedItems = [
      ...quantitiesByVariantId.values(),
    ];

    session = await mongoose.startSession();

    let responseOrder = null;

    await session.withTransaction(async () => {
      const orderItems = [];
      let subtotal = 0;

      for (const {
        productId,
        variantId,
        quantity,
        priceType,
      } of requestedItems) {
        const product = await Products.findOne({
          _id: productId,
          isActive: true,
        }).session(session);

        if (!product) {
          throw createConflictError(
            "PRODUCT_UNAVAILABLE",
            `Product ${productId} is unavailable`,
          );
        }

        const variant = product.variants.id(variantId);

        if (!variant) {
          throw createConflictError(
            "VARIANT_NOT_FOUND",
            "The selected variant does not belong to this product",
          );
        }

        const priceMap = {
          retail: product.retailPrice,
          wholesale: product.wholesalePrice,
          offer: product.offerPrice,
        };

        const rawPrice = priceMap[priceType];
        const unitPrice = Number(rawPrice);

        if (
          rawPrice === null ||
          rawPrice === undefined ||
          rawPrice === "" ||
          !Number.isFinite(unitPrice) ||
          unitPrice < 0
        ) {
          throw createConflictError(
            "INVALID_PRODUCT_PRICE",
            `Invalid ${priceType} price for product ${product.name}`,
          );
        }

        // Atomic stock reservation.
        const reservation = await reserveVariantStock({
          productId: product._id,
          variantId: variant._id,
          quantity,
          session,
        });

        if (reservation.modifiedCount !== 1) {
          throw createConflictError(
            "INSUFFICIENT_STOCK",
            `Insufficient available stock for ${product.name} (${variant.color} - ${variant.size})`,
          );
        }

        const lineTotal = Number(
          (unitPrice * quantity).toFixed(2),
        );

        subtotal = Number(
          (subtotal + lineTotal).toFixed(2),
        );

        orderItems.push({
          product: product._id,
          variantId: variant._id,

          itemId: 0,

          name: product.name,
          color: variant.color,
          size: variant.size,

          unitPrice,

          [priceType === "retail"
            ? "retailPrice"
            : priceType === "wholesale"
              ? "wholesalePrice"
              : "offerPrice"]: unitPrice,

          quantity,
          lineTotal,

          realImagePath:
            imagePathByVariantId.get(variantId) || null,
        });
      }

      const totalAmount = Number(
        (subtotal + parsedShippingCost).toFixed(2),
      );

      const [createdOrder] = await Order.create(
        [
          {
            orderNumber: getOrderNumber(),
            createdBy: creatorId,

            customer: null,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),

            saleType: requestedItems.every(
              (item) => item.priceType === "wholesale",
            )
              ? "wholesale"
              : "retail",

            items: orderItems,
            subtotal,
            shippingCost: parsedShippingCost,
            totalAmount,

            governorate: governorate.trim(),
            shippingAddress: shippingAddress.trim(),
            customerNote: customerNote.trim(),

            paymentMethod,
            paymentStatus,

            status: "pending",
            stockStatus: "reserved",
          },
        ],
        { session },
      );

      responseOrder = createdOrder;
    });

    orderCreated = true;

    return res.status(201).json({
      success: true,
      code: "ORDER_CREATED",
      message: "Order created successfully",
      order: responseOrder,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);

    if (res.headersSent) {
      return next(error);
    }

    const handledError = sendTransactionError(res, error);

    if (handledError) return handledError;

    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }

    if (!orderCreated) {
      await removeUploadedFiles(uploadedFiles);
    }
  }
}

// ======================================================
// Get my orders
// ======================================================

async function getMyOrders(req, res, next) {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1,
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10),
    );

    const filter = {
      customer: req.user._id,
    };

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
}

// ======================================================
// Get all orders
// ======================================================

async function getAllOrders(req, res, next) {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1,
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20),
    );

    const filter = {};

    if (req.query.status) {
      if (!VALID_STATUSES.includes(req.query.status)) {
        return sendError(
          res,
          400,
          "INVALID_ORDER_STATUS",
          "Invalid order status filter",
        );
      }

      filter.status = req.query.status;
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
}

// ======================================================
// Get order by ID
// ======================================================

async function getOrderById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return sendError(
        res,
        400,
        "INVALID_ORDER_ID",
        "Invalid order ID",
      );
    }

    const order = await Order.findById(id)
      .populate("customer", "name email")
      .populate("createdBy", "name email")
      .populate("statusUpdatedBy", "name email")
      .lean();

    if (!order) {
      return sendError(
        res,
        404,
        "ORDER_NOT_FOUND",
        "Order not found",
      );
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return next(error);
  }
}

// ======================================================
// Update order status
// ======================================================

async function updateOrderStatus(req, res, next) {
  let session;

  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return sendError(
        res,
        400,
        "INVALID_ORDER_ID",
        "Invalid order ID",
      );
    }

    if (!VALID_STATUSES.includes(status)) {
      return sendError(
        res,
        400,
        "INVALID_ORDER_STATUS",
        "Invalid order status",
      );
    }

    session = await mongoose.startSession();

    let updatedOrder = null;
    let createdInvoice = null;

    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);

      if (!order) {
        throw createNotFoundError(
          "ORDER_NOT_FOUND",
          "Order not found",
        );
      }

      if (order.status === status) {
        throw createConflictError(
          "ORDER_ALREADY_IN_STATUS",
          `Order is already in ${status} status`,
        );
      }

      const allowedNextStatuses =
        ALLOWED_TRANSITIONS[order.status] || [];

      if (!allowedNextStatuses.includes(status)) {
        throw createConflictError(
          "INVALID_ORDER_TRANSITION",
          `Cannot change order status from ${order.status} to ${status}`,
        );
      }

      // Cancel an unshipped order: release reserved stock.
      if (status === "cancelled") {
        if (order.stockStatus !== "reserved") {
          throw createConflictError(
            "ORDER_RESERVATION_NOT_AVAILABLE",
            "Order stock reservation is not available for release",
          );
        }

        for (const item of order.items) {
          if (!item.product || !item.variantId) {
            throw createConflictError(
              "ORDER_ITEM_REFERENCE_MISSING",
              "Order item is missing product or variant reference",
            );
          }

          const result = await releaseVariantReservation({
            productId: item.product,
            variantId: item.variantId,
            quantity: item.quantity,
            session,
          });

          if (result.modifiedCount !== 1) {
            throw createConflictError(
              "ORDER_RESERVATION_RELEASE_FAILED",
              `Cannot release reservation for ${item.name}`,
            );
          }
        }

        order.stockStatus = "released";
      }

      /*
       * Shipping:
       * 1. Deduct actual stock.
       * 2. Release reservation.
       * 3. Create sales invoice.
       * 4. Update order status.
       *
       * All operations happen in one transaction.
       */
      if (status === "shipping") {
        if (order.stockStatus !== "reserved") {
          throw createConflictError(
            "ORDER_RESERVATION_NOT_AVAILABLE",
            "Order does not have an active stock reservation",
          );
        }

        if (order.salesInvoice) {
          throw createConflictError(
            "ORDER_INVOICE_ALREADY_EXISTS",
            "This order already has a sales invoice",
          );
        }

        for (const item of order.items) {
          if (!item.product || !item.variantId) {
            throw createConflictError(
              "ORDER_ITEM_REFERENCE_MISSING",
              "Order item is missing product or variant reference",
            );
          }

          const result = await deductVariantStock({
            productId: item.product,
            variantId: item.variantId,
            quantity: item.quantity,
            session,
          });

          if (result.modifiedCount !== 1) {
            throw createConflictError(
              "ORDER_STOCK_DEDUCTION_FAILED",
              `Cannot deduct stock for ${item.name}`,
            );
          }
        }

        createdInvoice = await createSalesInvoiceForOrder(
          order,
          session,
        );

        order.stockStatus = "deducted";
      }

      order.status = status;
      order.statusUpdatedBy = req.user?._id || null;
      order.statusUpdatedAt = new Date();

      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      code: "ORDER_STATUS_UPDATED",
      message: "Order status updated successfully",
      order: updatedOrder,
      invoice: createdInvoice,
    });
  } catch (error) {
    const handledError = sendTransactionError(res, error);

    if (handledError) return handledError;

    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

// ======================================================
// Delete order
// ======================================================

async function deleteOrder(req, res, next) {
  let session;

  try {
    if (!isAdmin(req)) {
      return sendError(
        res,
        403,
        "ORDER_DELETE_FORBIDDEN",
        "Only admins can delete orders",
      );
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return sendError(
        res,
        400,
        "INVALID_ORDER_ID",
        "Invalid order ID",
      );
    }

    session = await mongoose.startSession();

    let deletedOrder = null;

    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);

      if (!order) {
        throw createNotFoundError(
          "ORDER_NOT_FOUND",
          "Order not found",
        );
      }

      // Never delete an order after stock deduction or invoicing.
      if (
        order.stockStatus === "deducted" ||
        order.salesInvoice ||
        ["shipping", "delivered", "returned"].includes(
          order.status,
        )
      ) {
        throw createConflictError(
          "ORDER_CANNOT_BE_DELETED",
          "Shipped or invoiced orders cannot be deleted. Use a return or adjustment.",
        );
      }

      if (
        !["reserved", "released"].includes(order.stockStatus)
      ) {
        throw createConflictError(
          "INVALID_ORDER_STOCK_STATUS",
          "Order stock status is invalid. Manual review is required before deletion.",
        );
      }

      // Release reservation before deleting.
      if (order.stockStatus === "reserved") {
        for (const item of order.items) {
          if (!item.product || !item.variantId) {
            throw createConflictError(
              "ORDER_ITEM_REFERENCE_MISSING",
              "Order item is missing product or variant reference",
            );
          }

          const result = await releaseVariantReservation({
            productId: item.product,
            variantId: item.variantId,
            quantity: item.quantity,
            session,
          });

          if (result.modifiedCount !== 1) {
            throw createConflictError(
              "ORDER_RESERVATION_RELEASE_FAILED",
              `Cannot release reservation for ${item.name}`,
            );
          }
        }
      }

      const result = await Order.deleteOne(
        { _id: order._id },
        { session },
      );

      if (result.deletedCount !== 1) {
        throw createConflictError(
          "ORDER_DELETE_FAILED",
          "Order could not be deleted",
        );
      }

      deletedOrder = {
        _id: order._id,
        orderNumber: order.orderNumber,
      };
    });

    return res.status(200).json({
      success: true,
      code: "ORDER_DELETED",
      message: "Order deleted successfully",
      order: deletedOrder,
    });
  } catch (error) {
    const handledError = sendTransactionError(res, error);

    if (handledError) return handledError;

    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

// ======================================================
// Export orders
// ======================================================

async function exportQPExpresse(req, res, next) {
  try {
    const filter = {};

    if (req.query.status) {
      if (!VALID_STATUSES.includes(req.query.status)) {
        return sendError(
          res,
          400,
          "INVALID_ORDER_STATUS",
          "Invalid order status filter",
        );
      }

      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate("customer", "name")
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      "full name",
      "phone",
      "address",
      "customer serial",
      "total amount",
      "notes",
      "order date",
      "shipment contents",
      "weight",
      "city",
    ];

    const rows = [
      headers,

      ...orders.map((order) => [
        order.customerName || order.customer?.name || "",
        order.customerPhone || "",
        order.shippingAddress || "",
        "",
        Number(order.totalAmount) || 0,
        order.customerNote || "",

        order.createdAt
          ? new Date(order.createdAt).toLocaleDateString("en-GB")
          : "",

        "ملابس",
        "",
        order.governorate || "",
      ]),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(rows);

    worksheet["!cols"] = [
      { wch: 25 },
      { wch: 18 },
      { wch: 40 },
      { wch: 18 },
      { wch: 15 },
      { wch: 30 },
      { wch: 15 },
      { wch: 22 },
      { wch: 10 },
      { wch: 20 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "QP Expresse",
    );

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="qp-expresse-orders.xlsx"',
    );

    res.setHeader("Content-Length", buffer.length);

    return res.status(200).send(buffer);
  } catch (error) {
    return next(error);
  }
}

// ======================================================
// Exports
// ======================================================

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  exportQPExpresse,
  deleteOrder,
};
