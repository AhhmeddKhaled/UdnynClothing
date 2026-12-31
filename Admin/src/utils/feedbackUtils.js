
export function getFeedback(result, t, fallback = {}) {
  const code = result?.data?.code;
  const status = result?.status;

  // Success messages
  const successMessages = {
    // Products
    PRODUCT_CREATED: ["products", "productCreated"],
    PRODUCT_UPDATED: ["products", "productUpdated"],
    PRODUCT_DELETED: ["products", "productDeleted"],

    // Purchases
    PURCHASE_CREATED: ["purchases", "purchaseCreated"],
    PURCHASE_UPDATED: ["purchases", "purchaseUpdated"],
    PURCHASE_DELETED: ["purchases", "purchaseDeleted"],

    // Orders
    ORDER_CREATED: ["orders", "orderCreated"],
    ORDER_STATUS_UPDATED: ["orders", "orderStatusUpdated"],
    ORDER_DELETED: ["orders", "orderDeleted"],

    // SUPPLIERS 
    SUPPLIER_CREATED_SUCCESSFULLY: ["suppliers","supplierCreatedSuccessfully"],
    SUPPLIER_DELETED_SUCCESSFULLY: ["suppliers","supplierDeletedSuccessfully"]
  };

  if (code && successMessages[code]) {
    const [page, key] = successMessages[code];

    return {
      message: t(page, key),
      status: "success",
    };
  }

  // Validation and business errors
  const errorMessages = {
    // Products
    NAME_REQUIRED: ["products", "nameRequired"],
    INVALID_PRICE: ["products", "invalidPrice"],
    INVALID_VARIANTS: ["products", "invalidVariants"],
    COLORS_REQUIRED: ["products", "colorsRequired"],
    SIZES_REQUIRED: ["products", "sizesRequired"],
    INVALID_PRODUCT_ID: ["products", "invalidProductId"],
    NO_UPDATE_DATA: ["products", "noUpdateData"],
    PRODUCT_NOT_FOUND: ["products", "productNotFound"],

    // Purchases
    INVALID_PURCHASE_ID: ["purchases", "invalidPurchaseId"],
    PURCHASE_NOT_FOUND: ["purchases", "purchaseNotFound"],
    INSUFFICIENT_STOCK: ["purchases", "insufficientStock"],

    // Orders
    AUTHENTICATION_REQUIRED: ["orders", "authenticationRequired"],
    INVALID_PAYMENT_METHOD: ["orders", "invalidPaymentMethod"],
    INVALID_ORDER_ITEMS_FORMAT: ["orders", "invalidOrderItemsFormat"],
    INVALID_CUSTOMER_NAME: ["orders", "invalidCustomerName"],
    INVALID_CUSTOMER_PHONE: ["orders", "invalidCustomerPhone"],
    INVALID_GOVERNORATE: ["orders", "invalidGovernorate"],
    INVALID_SHIPPING_ADDRESS: ["orders", "invalidShippingAddress"],
    INVALID_CUSTOMER_NOTE: ["orders", "invalidCustomerNote"],
    INVALID_SHIPPING_COST: ["orders", "invalidShippingCost"],
    ORDER_ITEMS_REQUIRED: ["orders", "orderItemsRequired"],
    TOO_MANY_ORDER_ITEMS: ["orders", "tooManyOrderItems"],
    INVALID_IMAGE_FIELD_NAME: ["orders", "invalidImageFieldName"],
    DUPLICATE_VARIANT_IMAGE: ["orders", "duplicateVariantImage"],
    INVALID_PRODUCT_ID: ["orders", "invalidProductId"],
    INVALID_VARIANT_ID: ["orders", "invalidVariantId"],
    INVALID_ITEM_QUANTITY: ["orders", "invalidItemQuantity"],
    INVALID_PRICE_TYPE: ["orders", "invalidPriceType"],
    CONFLICTING_VARIANT_DATA: ["orders", "conflictingVariantData"],
    INVALID_COMBINED_QUANTITY: ["orders", "invalidCombinedQuantity"],
    IMAGE_VARIANT_NOT_IN_ORDER: ["orders", "imageVariantNotInOrder"],
    PRODUCT_UNAVAILABLE: ["orders", "productUnavailable"],
    VARIANT_NOT_FOUND: ["orders", "variantNotFound"],
    INVALID_PRODUCT_PRICE: ["orders", "invalidProductPrice"],
    INSUFFICIENT_STOCK: ["orders", "insufficientStock"],

    INVALID_ORDER_ID: ["orders", "invalidOrderId"],
    INVALID_CUSTOMER_NAME: ["orders", "invalidCustomerName"],
    INVALID_ORDER_STATUS: ["orders", "invalidOrderStatus"],
    ORDER_NOT_FOUND: ["orders", "orderNotFound"],
    ORDER_ALREADY_IN_STATUS: ["orders", "orderAlreadyInStatus"],
    INVALID_ORDER_TRANSITION: ["orders", "invalidOrderTransition"],
    ORDER_RESERVATION_NOT_AVAILABLE: ["orders", "orderReservationNotAvailable"],
    ORDER_ITEM_REFERENCE_MISSING: ["orders", "orderItemReferenceMissing"],
    ORDER_RESERVATION_RELEASE_FAILED: ["orders", "orderReservationReleaseFailed"],
    ORDER_STOCK_DEDUCTION_FAILED: ["orders", "orderStockDeductionFailed"],
    ORDER_INVOICE_ALREADY_EXISTS: ["orders", "orderInvoiceAlreadyExists"],
    ORDER_DELETE_FORBIDDEN: ["orders", "orderDeleteForbidden"],
    ORDER_CANNOT_BE_DELETED: ["orders", "orderCannotBeDeleted"],
    INVALID_ORDER_STOCK_STATUS: ["orders", "invalidOrderStockStatus"],
    ORDER_DELETE_FAILED: ["orders", "orderDeleteFailed"],
    DUPLICATE_ORDER_DATA: ["orders", "duplicateOrderData"],
    ORDER_NUMBER_CONFLICT: ["orders", "orderNumberConflict"],
    ORDER_OPERATION_FAILED: ["orders", "orderOperationFailed"],

    // SUPPLIERS 
    NAME_EMPTY: ["suppliers", "nameEmpty"],
    SUPPLIER_NOT_FOUND: ["suppliers","supplierNotFound"]

  };

  if (code && errorMessages[code]) {
    const [page, key] = errorMessages[code];

    return {
      message: t(page, key),
      status: "warning",
    };
  }

  // General HTTP errors
  const statusMessages = {
    401: "unauthorized",
    403: "forbidden",
    404: "notFound",
    409: "duplicate",
  };

  if (statusMessages[status]) {
    return {
      message: t("feedback", statusMessages[status]),
      status: status === 404 || status === 409 ? "warning" : "error",
    };
  }

  if (status >= 500) {
    return {
      message: t("feedback", "serverError"),
      status: "error",
    };
  }

  if (!status) {
    return {
      message: t("feedback", "networkError"),
      status: "error",
    };
  }

  return {
    message: fallback.error || t("feedback", "generalError"),
    status: "error",
  };
}
