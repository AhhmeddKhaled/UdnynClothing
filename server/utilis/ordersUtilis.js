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

async function removeUploadedFiles(files = []) {
  await Promise.all(
    files.map(async (file) => {
      if (!file?.path) return;

      try {
        await fs.unlink(file.path);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error("Unable to remove unused order image:", error.message);
        }
      }
    }),
  );
}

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

async function deductVariantStock({ productId, variantId, quantity, session }) {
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


module.exports = {
  isAdmin,
  sendError,
  createConflictError,
  sendTransactionError,
  createNotFoundError,
  getOrderNumber,
  getInvoiceNumber,
  removeUploadedFiles,
  releaseVariantReservation,
  deductVariantStock,
  createSalesInvoiceForOrder
};
