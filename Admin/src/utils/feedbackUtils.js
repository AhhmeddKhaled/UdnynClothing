export function getFeedback(error, t, fallback = {}) {
  const code = error?.data?.code;
  const status = error?.status;

  const errorMessages = {
    NAME_REQUIRED: "nameRequired",
    INVALID_PRICE: "invalidPrice",
    INVALID_VARIANTS: "invalidVariants",
    COLORS_REQUIRED: "colorsRequired",
    SIZES_REQUIRED: "sizesRequired",
    INVALID_PRODUCT_ID: "invalidProductId",
    NO_UPDATE_DATA: "noUpdateData",
    PRODUCT_NOT_FOUND: "productNotFound",
  };

  // أخطاء التحقق الخاصة بالمنتجات
  if (code && errorMessages[code]) {
    return {
      message: t("products", errorMessages[code]),
      status: "warning",
    };
  }

  // أخطاء HTTP العامة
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
