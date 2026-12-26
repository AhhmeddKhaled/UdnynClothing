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
  };

  if (code && successMessages[code]) {
    const [page, key] = successMessages[code];

    return {
      message: t(page, key),
      status: "success",
    };
  }

  // Validation errors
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