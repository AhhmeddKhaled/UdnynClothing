
import { useCallback, useEffect, useMemo, useState } from "react";

import { authFetch, getRole, getUser } from "../services/UsersServices.js";
import { Audio } from "../services/audio.js";

import { useFetchData } from "../Hooks/useFetchData.jsx";
import useDeleteItem from "../Hooks/useDeleteItem.jsx";
import useFormLogic from "./FormLogic.jsx";

import {
  getCustomerName,
  getCustomerPhone,
  getCustomerEmail,
  getItemCount,
  getItemName,
  getProductPrice,
  getStockForProduct,
  getProductVariant,
  formatMoney,
  formatDate,
  getOrderSubtotal,
  getItemLineTotal,
  getOrderTotal,
  readResponse,
  GOVERNORATES,
  EMPTY_FORM,
  findGovernorateOption,
  getShippingFeeFor,
  STATUSES,
} from "../services/OrdersServices.js";

import { useLanguage } from "../context/LanguageContext.jsx";
import { getFeedback } from "../utils/feedbackUtils.js";

export function useOrdersLogic() {
  const { t } = useLanguage();

  const [feedBack, setFeedBack] = useState({
    message: "",
    status: "",
  });

  const statusOptions = [
    { key: "all", label: t("orders", "all") },
    { key: "pending", label: t("orders", "pending") },
    { key: "confirmed", label: t("orders", "confirmed") },
    { key: "preparing", label: t("orders", "preparing") },
    { key: "shipping", label: t("orders", "shipping") },
    { key: "delivered", label: t("orders", "delivered") },
    { key: "cancelled", label: t("orders", "cancelled") },
    { key: "returned", label: t("orders", "returned") },
  ];

  const userRole = getRole();
  const userId = getUser() ? getUser().id : null;

  // Orders
  const {
    data,
    setData: setOrders,
    loading,
    setLoading,
    error,
    setError,
    load,
  } = useFetchData("/api/orders", {
    initialData: [],
    enabled: true,
  });

  // Delete order
  const {
    deleteItem,
    isDeleting,
    error: deleteError,
  } = useDeleteItem(
    "/api/orders/",
    setOrders,
    setFeedBack,
    t,
    "orders",
  );

  // Products
  const {
    data: productsArray,
    loading: productsLoading,
    error: productsError,
  } = useFetchData("/api/products", {
    initialData: [],
    enabled: true,
  });

  const {
    handleChange,
    selectValid,
    textValid,
    phoneValid,
    handleShowPassword,
    showPassword,
  } = useFormLogic();

  const orders = Array.isArray(data?.orders) ? data.orders : [];

  const products = Array.isArray(productsArray?.products)
    ? productsArray.products
    : Array.isArray(productsArray)
      ? productsArray
      : [];

  const [addingOrder, setAddingOrder] = useState(false);
  const [unit, setUnitPrice] = useState("retail");

  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [changeOrderStatus, setChangeOderStatus] = useState(false);
  const [showAddOrder, setShowAddOrder] = useState(false);

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formError, setFormError] = useState("");

  // Update order status immediately in the main orders state
  const updateOrderStatus = useCallback(
    (orderId, newStatus) => {
      const normalizedId = String(orderId);

      setOrders((currentData) => {
        if (Array.isArray(currentData)) {
          return currentData.map((order) =>
            String(order._id) === normalizedId
              ? { ...order, status: newStatus }
              : order,
          );
        }

        if (Array.isArray(currentData?.orders)) {
          return {
            ...currentData,
            orders: currentData.orders.map((order) =>
              String(order._id) === normalizedId
                ? { ...order, status: newStatus }
                : order,
            ),
          };
        }

        return currentData;
      });

      // Keep the selected order in the modal synchronized too
      setSelectedOrder((currentOrder) => {
        if (
          !currentOrder ||
          String(currentOrder._id) !== normalizedId
        ) {
          return currentOrder;
        }

        return {
          ...currentOrder,
          status: newStatus,
        };
      });
    },
    [setOrders],
  );

  // Clear old success message
  useEffect(() => {
    if (!successMessage) return;

    const timeoutId = window.setTimeout(() => {
      setSuccessMessage("");
    }, 10000);

    return () => window.clearTimeout(timeoutId);
  }, [successMessage]);

  const filteredOrdersByModerator = () => {
    if (userRole === "admin") {
      return orders;
    }

    return orders.filter((order) => {
      const createdBy =
        typeof order.createdBy === "object"
          ? order.createdBy?._id
          : order.createdBy;

      return String(createdBy) === String(userId);
    });
  };

  const updateFormField = useCallback(
    (field, value, type = "") => {
      const fieldTypes = {
        customerName: "text",
        customerPhone: "tel",
        shippingCost: "number",
        quantity: "number",
        governorate: "select",
        paymentMethod: "select",
        productId: "select",
        variantId: "select",
      };

      const validationType = type || fieldTypes[field];

      setForm((current) => ({
        ...current,
        [field]: value,
      }));

      setFormError("");

      if (validationType) {
        handleChange(value, validationType);
      }
    },
    [handleChange],
  );

  const applyGovernorate = (GOVERNORATES) => {
    updateFormField("governorate", GOVERNORATES, "select");

    const fee = getShippingFeeFor(GOVERNORATES, t);

    if (fee !== null && fee !== undefined) {
      updateFormField("shippingCost", String(fee));
    }
  };

  // Attach actual image using variantId
  const setItemRealImage = useCallback((variantId, file) => {
    setForm((current) => ({
      ...current,
      items: current.items.map((item) =>
        String(item.variantId) === String(variantId)
          ? { ...item, realImageFile: file || null }
          : item,
      ),
    }));

    setFormError("");
  }, []);

  // Refresh orders
  const refreshOrders = useCallback(async () => {
    return await load();
  }, [load]);

  const refreshAll = useCallback(async () => {
    setError("");
    return await load();
  }, [load, setError]);

  // Create order
  const addOrder = useCallback(
    async ({
      customerName,
      customerPhone,
      items,
      shippingAddress,
      governorate,
      customerNote = "",
      shippingCost = "",
      paymentMethod = "",
    }) => {
      setAddingOrder(true);
      setError("");
      setSuccessMessage("");
      setFeedBack({
        message: "",
        status: "",
      });

      try {
        const orderItems = (Array.isArray(items) ? items : []).map(
          (item) => ({
            productId: String(item.productId ?? ""),
            variantId: String(item.variantId ?? ""),
            quantity: item.quantity ?? "",
            priceType: String(item.priceType ?? "")
              .trim()
              .toLowerCase(),
          }),
        );

        const formData = new FormData();

        formData.append("customerName", customerName ?? "");
        formData.append("customerPhone", customerPhone ?? "");
        formData.append("governorate", governorate ?? "");
        formData.append("shippingAddress", shippingAddress ?? "");
        formData.append("customerNote", customerNote ?? "");
        formData.append("shippingCost", shippingCost ?? "");
        formData.append("paymentMethod", paymentMethod ?? "");

        formData.append("items", JSON.stringify(orderItems));

        (Array.isArray(items) ? items : []).forEach((item) => {
          if (
            typeof File !== "undefined" &&
            item.realImageFile instanceof File
          ) {
            formData.append(
              `itemImage_${item.variantId}`,
              item.realImageFile,
              item.realImageFile.name,
            );
          }
        });

        const response = await authFetch("/api/orders", {
          method: "POST",
          body: formData,
        });

        const responseData = await readResponse(response);

        setFeedBack(
          getFeedback(
            {
              data: responseData,
              status: response.status,
            },
            t,
          ),
        );

        return responseData.order;
      } catch (err) {
        setError(err.message || "Unable to create order.");

        const feedback =
          err.status || err.data?.code
            ? getFeedback(err, t)
            : {
                message: t("feedback", "generalError"),
                status: "error",
              };

        const errorTarget = getOrderErrorTarget(err);

        setFeedBack({
          ...feedback,
          field: errorTarget.field,
          variantId: errorTarget.variantId,
        });

        throw err;
      } finally {
        setAddingOrder(false);
      }
    },
    [setError, t],
  );

  const statusCounts = () => {
    const counts = { all: orders.length };

    for (const status of STATUSES(t)) {
      counts[status.key] = orders.filter(
        (order) => order.status === status.key,
      ).length;
    }

    return counts;
  };

  const stats = () => {
    const countByStatus = (status) =>
      orders.filter((order) => order.status === status).length;

    return {
      total: orders.length,
      pending: countByStatus("pending"),
      inProgress: orders.filter((order) =>
        ["confirmed", "preparing"].includes(order.status),
      ).length,
      shipped: countByStatus("shipping"),
      delivered: countByStatus("delivered"),
      cancelled: countByStatus("cancelled"),
      revenue: orders
        .filter((order) => order.status !== "cancelled")
        .reduce(
          (total, order) =>
            total + Number(order.totalAmount || 0),
          0,
        ),
    };
  };

  const filteredOrders = () => {
    const query = search.trim().toLowerCase();
    const visibleOrders = filteredOrdersByModerator();

    return visibleOrders
      .filter((order) => {
        const matchesStatus =
          statusFilter === "all" ||
          order.status === statusFilter;

        const itemNames = (
          Array.isArray(order.items) ? order.items : []
        )
          .map((item) => item.name || item.productName || "")
          .join(" ");

        const searchableText = [
          order.orderNumber,
          getCustomerName(order),
          getCustomerPhone(order),
          getCustomerEmail(order),
          order.shippingAddress,
          itemNames,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return matchesStatus && searchableText.includes(query);
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime(),
      );
  };

  // Search products
  const filteredProducts = () => {
    const query = (form.productSearch || "")
      .trim()
      .toLowerCase();

    return products.filter((product) => {
      if (!query) return true;

      return (
        String(product.name || "")
          .toLowerCase()
          .includes(query) ||
        String(product._id || "")
          .toLowerCase()
          .includes(query)
      );
    });
  };

  const getStatusLabel = (status) => {
    const normalizedStatus = status?.trim()?.toLowerCase();

    const statusItem = STATUSES(t).find(
      (item) => item.key === normalizedStatus,
    );

    return (
      statusItem || {
        key: normalizedStatus,
        value: status || "--",
      }
    );
  };

  const translatedOrders = filteredOrders().map((order) => ({
    ...order,
    status: getStatusLabel(order.status),
  }));

  // Selected product
  const selectedProduct = useMemo(
    () =>
      products.find(
        (product) =>
          String(product._id) === String(form.productId),
      ) || null,
    [products, form.productId],
  );

  // Selected variant
  const selectedVariant = useMemo(
    () => getProductVariant(selectedProduct, form.variantId),
    [selectedProduct, form.variantId],
  );

  const estimatedSubtotal = (form.items || []).reduce(
    (total, item) =>
      total +
      Number(item.unitPrice || 0) *
        Number(item.quantity || 0),
    0,
  );

  const parsedShippingCost = Number(form.shippingCost);

  const validShippingCost =
    Number.isFinite(parsedShippingCost) && parsedShippingCost >= 0
      ? parsedShippingCost
      : 0;

  const estimatedTotal =
    estimatedSubtotal + validShippingCost;

  const openAddOrder = useCallback(() => {
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setError("");
    setSuccessMessage("");
    setShowAddOrder(true);
  }, [setError]);

  const closeAddOrder = useCallback(() => {
    if (addingOrder) return;

    setShowAddOrder(false);
    setFormError("");
  }, [addingOrder]);

  // Add product variant to order
  const handleAddItem = useCallback(() => {
    setFormError("");

    if (!selectedProduct) {
      setFormError("Please select a product.");
      return;
    }

    if (!selectedVariant) {
      setFormError("Please select a color and size.");
      return;
    }

    const requestedQuantity = Number(form.quantity);

    if (
      !Number.isSafeInteger(requestedQuantity) ||
      requestedQuantity < 1
    ) {
      setFormError("Quantity must be a positive whole number.");
      return;
    }

    const stock = getStockForProduct(selectedVariant);

    if (stock <= 0) {
      setFormError("This variant is currently out of stock.");
      return;
    }

    const priceType = String(unit || "")
      .trim()
      .toLowerCase();

    if (!["retail", "wholesale", "offer"].includes(priceType)) {
      setFormError("Please select a valid price type.");
      return;
    }

    const unitPrice = getProductPrice(
      selectedProduct,
      priceType,
    );

    if (
      unitPrice === null ||
      unitPrice === undefined ||
      !Number.isFinite(Number(unitPrice)) ||
      Number(unitPrice) < 0
    ) {
      setFormError(
        "Invalid product price for selected price type.",
      );
      return;
    }

    const productId = String(selectedProduct._id);
    const variantId = String(selectedVariant._id);

    const existingItem = form.items.find(
      (item) => String(item.variantId) === variantId,
    );

    if (existingItem && existingItem.priceType !== priceType) {
      setFormError(
        "This variant already exists with a different price type. Remove it first.",
      );
      return;
    }

    const totalRequested =
      requestedQuantity +
      Number(existingItem?.quantity || 0);

    if (totalRequested > stock) {
      setFormError(
        `Only ${stock} unit(s) are currently available.`,
      );
      return;
    }

    setForm((current) => {
      const existing = current.items.find(
        (item) => String(item.variantId) === variantId,
      );

      const nextItems = existing
        ? current.items.map((item) =>
            String(item.variantId) === variantId
              ? {
                  ...item,
                  quantity:
                    Number(item.quantity) + requestedQuantity,
                  availableStock: stock,
                }
              : item,
          )
        : [
            ...current.items,
            {
              productId,
              variantId,
              name: selectedProduct.name || "Product",
              color: selectedVariant.color || "",
              size: selectedVariant.size || "",
              quantity: requestedQuantity,
              priceType,
              unitPrice: Number(unitPrice),
              availableStock: stock,
              imagePath:
                selectedProduct.imagePath ||
                selectedProduct.realImagePath ||
                null,
              realImageFile: null,
            },
          ];

      return {
        ...current,
        items: nextItems,
        productId: "",
        productSearch: "",
        variantId: "",
        quantity: "1",
      };
    });
  }, [
    selectedProduct,
    selectedVariant,
    form.quantity,
    form.items,
    unit,
  ]);

  // Change item quantity
  const changeItemQuantity = useCallback(
    (variantId, value) => {
      const nextQuantity = Number(value);

      const item = form.items.find(
        (entry) =>
          String(entry.variantId) === String(variantId),
      );

      if (!item) return;

      const product = products.find(
        (entry) =>
          String(entry._id) === String(item.productId),
      );

      const variant = getProductVariant(product, variantId);

      const stock = variant
        ? getStockForProduct(variant)
        : Number(item.availableStock || 0);

      if (
        !Number.isSafeInteger(nextQuantity) ||
        nextQuantity < 1 ||
        nextQuantity > stock
      ) {
        return;
      }

      setForm((current) => ({
        ...current,
        items: current.items.map((entry) =>
          String(entry.variantId) === String(variantId)
            ? {
                ...entry,
                quantity: nextQuantity,
                availableStock: stock,
              }
            : entry,
        ),
      }));

      setFormError("");
    },
    [form.items, products],
  );

  // Remove item
  const removeItem = useCallback((variantId) => {
    setForm((current) => ({
      ...current,
      items: current.items.filter(
        (item) =>
          String(item.variantId) !== String(variantId),
      ),
    }));

    setFormError("");
  }, []);

  // Submit order
  const submitNewOrder = useCallback(
    async (event) => {
      event?.preventDefault?.();

      setFormError("");

      try {
        await addOrder({
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          items: form.items,
          shippingAddress: form.shippingAddress,
          governorate: form.governorate,
          customerNote: form.customerNote,
          shippingCost: form.shippingCost,
          paymentMethod: form.paymentMethod,
        });

        setShowAddOrder(false);
        setForm({ ...EMPTY_FORM });

        return true;
      } catch (err) {
        setFormError(err.message || "Could not create this order.");

        return false;
      }
    },
    [form, addOrder],
  );

  const clearFilters = useCallback(() => {
    setSearch("");
    setStatusFilter("all");
  }, []);

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== "all";

  const [exportingOrders, setExportingOrders] = useState(false);

  // Export orders
  const exportQPExpresse = useCallback(async () => {
    setExportingOrders(true);
    setError("");

    try {
      const response = await authFetch(
        "/api/orders/export/qp-expresse",
      );

      if (!response.ok) {
        let data = {};

        try {
          data = await response.json();
        } catch {
          // Response may not contain JSON.
        }

        const err = new Error(
          data.message || data.error || "Failed to export orders.",
        );

        err.status = response.status;
        err.data = data;

        throw err;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "qp-expresse-orders.xlsx";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      setFeedBack({
        message: t("orders", "ordersExported"),
        status: "success",
      });

      Audio("/audio/success.mp3");
    } catch (err) {
      setError(err.message || "Failed to export orders.");

      if (err.status || err.data?.code) {
        setFeedBack(getFeedback(err, t));
      } else {
        setFeedBack({
          message: t("feedback", "generalError"),
          status: "error",
        });
      }
    } finally {
      setExportingOrders(false);
    }
  }, [setError, t]);

  // Delete order
  const deleteOrder = useCallback(
    async (id) => {
      try {
        await deleteItem(id);
        await refreshOrders();
      } catch (err) {
        console.error("Delete order failed:", err.message);
      }
    },
    [deleteItem, refreshOrders],
  );

  // Determine which field should receive focus after a backend validation error.
  function getOrderErrorTarget(error) {
    const data = error?.data || {};
    const firstError = Array.isArray(data.errors)
      ? data.errors[0]
      : null;

    const code = String(data.code || "").toUpperCase();

    const variantId =
      data.variantId ||
      data.details?.variantId ||
      firstError?.variantId ||
      firstError?.details?.variantId ||
      firstError?.meta?.variantId ||
      null;

    const backendField =
      data.field ||
      firstError?.field ||
      firstError?.path ||
      firstError?.param ||
      null;

    const fieldMap = {
      customerName: "ao-name",
      customer_name: "ao-name",
      name: "ao-name",

      customerPhone: "ao-phone",
      customer_phone: "ao-phone",
      phone: "ao-phone",

      governorate: "ao-governorate",

      shippingAddress: "ao-address",
      shipping_address: "ao-address",
      address: "ao-address",

      customerNote: "note",
      customer_note: "note",
      note: "note",

      shippingCost: "ao-shipping",
      shipping_cost: "ao-shipping",

      paymentMethod: "ao-payment-method",
      payment_method: "ao-payment-method",

      quantity: variantId
        ? `ao-quantity-${variantId}`
        : "ao-quantity",

      product: "add-order-product-search",
      productId: "add-order-product-search",
      product_id: "add-order-product-search",
      variantId: "add-order-product-search",
      variant_id: "add-order-product-search",
      items: "add-order-product-search",
    };

    if (backendField) {
      const mappedField = fieldMap[backendField];

      return {
        field: mappedField || backendField,
        variantId,
      };
    }

    const quantityErrorCodes = [
      "INVALID_ITEM_QUANTITY",
      "INVALID_COMBINED_QUANTITY",
      "INSUFFICIENT_STOCK",
      "CONFLICTING_VARIANT_DATA",
    ];

    if (quantityErrorCodes.includes(code)) {
      return {
        field: variantId
          ? `ao-quantity-${variantId}`
          : "ao-quantity",
        variantId,
      };
    }

    const errorFields = {
      INVALID_CUSTOMER_NAME: "ao-name",
      INVALID_CUSTOMER_PHONE: "ao-phone",
      INVALID_GOVERNORATE: "ao-governorate",
      INVALID_SHIPPING_ADDRESS: "ao-address",
      INVALID_CUSTOMER_NOTE: "note",
      INVALID_SHIPPING_COST: "ao-shipping",
      INVALID_PAYMENT_METHOD: "ao-payment-method",

      ORDER_ITEMS_REQUIRED: "add-order-product-search",
      INVALID_ORDER_ITEMS_FORMAT: "add-order-product-search",
      TOO_MANY_ORDER_ITEMS: "add-order-product-search",
      INVALID_PRODUCT_ID: "add-order-product-search",
      INVALID_VARIANT_ID: "add-order-product-search",
      INVALID_PRICE_TYPE: "add-order-product-search",
      INVALID_PRODUCT_PRICE: "add-order-product-search",
      PRODUCT_UNAVAILABLE: "add-order-product-search",
      VARIANT_NOT_FOUND: "add-order-product-search",
      IMAGE_VARIANT_NOT_IN_ORDER: "add-order-product-search",
    };

    return {
      field: errorFields[code] || null,
      variantId,
    };
  }

  return {
    statuses: statusOptions,

    orders,
    governorates: GOVERNORATES(t),

    products,
    loading,
    productsLoading,
    addingOrder,

    error,
    setError,
    productsError,
    successMessage,
    setSuccessMessage,

    filteredOrders: filteredOrders(),
    stats,
    statusCounts,

    search,
    setSearch,
    statusFilter,
    setStatusFilter,

    selectedOrder,
    setSelectedOrder,

    changeOrderStatus,
    setChangeOderStatus,

    // Expose the immediate status updater
    updateOrderStatus,

    clearFilters,
    hasActiveFilters,

    refreshOrders,
    refreshAll,
    addOrder,

    translatedOrders,

    deleteOrder,
    isDeleting,
    deleteError,

    showAddOrder,
    openAddOrder,
    closeAddOrder,

    form,
    updateFormField,
    formError,

    filteredProducts,
    selectedProduct,
    selectedVariant,

    estimatedSubtotal,
    validShippingCost,
    estimatedTotal,

    handleAddItem,
    changeItemQuantity,
    removeItem,
    setItemRealImage,
    submitNewOrder,

    exportQPExpresse,
    exportingOrders,

    getCustomerName,
    getCustomerPhone,
    getCustomerEmail,
    getItemCount,
    getItemName,

    applyGovernorate,
    findGovernorateOption,
    getShippingFeeFor,

    getProductPrice,
    getStockForProduct,

    getOrderSubtotal,
    getItemLineTotal,
    getOrderTotal,

    formatMoney,
    formatDate,

    selectValid,
    textValid,
    phoneValid,
    handleShowPassword,
    showPassword,
    handleChange,

    setUnitPrice,
    unit,

    feedBack,
    setFeedBack,
  };
}
