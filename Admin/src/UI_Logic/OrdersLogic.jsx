import { useCallback, useEffect, useMemo, useState } from "react";
import { authFetch } from "../services/UsersServices.js";
import { Audio } from "../services/audio.js";
import { getRole, getUser } from "../services/UsersServices.js";

import { useFetchData } from "../Hooks/useFetchData.jsx";

import useDeleteItem from "../Hooks/useDeleteItem.jsx";
import useFormLogic from "./FormLogic.jsx";

import {
  validateOrderForm,
  getCustomerName,
  getCustomerPhone,
  getCustomerEmail,
  getItemCount,
  getItemName,
  getProductPrice,
  getStockForProduct,
  formatMoney,
  formatDate,
  getOrderSubtotal,
  getItemLineTotal,
  getOrderTotal,
  readResponse,
  STATUSES,
  GOVERNORATES,
  EMPTY_FORM,
} from "../services/OrdersServices.js";
import { useLanguage } from "../context/LanguageContext.jsx";


export function useOrdersLogic() {
  
  const { t  } = useLanguage();

const STATUSES = [
  { key: "all", label: t("orders", "all") },
  { key: "pending", label: t("orders", "pending") },
  { key: "confirmed", label: t("orders", "confirmed") },
  { key: "preparing", label: t("orders", "preparing") },
  { key: "shipping", label: t("orders", "shipping") },
  { key: "delivered", label: t("orders", "delivered") },
  { key: "cancelled", label: t("orders", "cancelled") },
  { key: "returned", label: t("orders", "returned") },
];

  const userRole = getRole()
  const userId = getUser() ? getUser().id : null;

  const { deleteItem, isDeleting, error: deleteError } = useDeleteItem();

  const {
    data,
    setData: setOrders,
    loading,
    setLoading,
    error,
    setError,
  } = useFetchData("/api/orders", { initialData: [], enabled: true });

  const {
    handleChange,
    selectValid,
    textValid,
    phoneValid,
    handleShowPassword,
    showPassword,
  } = useFormLogic();

  const orders = Array.isArray(data.orders) ? data.orders : [];

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [addingOrder, setAddingOrder] = useState(false);
  const [unit, setUnitPrice] = useState("retail");
  const [productsError, setProductsError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [changeOrderStatus, setChangeOderStatus] = useState(false);
  const [showAddOrder, setShowAddOrder] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formError, setFormError] = useState("");
  const [feedBack, setFeedBack] = useState({message: "", status: ""})

  const getStatusLabel = (status) => {
  const statusMap = {
    pending: "pending",
    confirmed: "confirmed",
    preparing: "preparing",
    shipping: "shipping",
    delivered: "delivered",
    cancelled: "cancelled",
    returned: "returned",

    "قيد الانتظار": "pending",
    "مؤكد": "confirmed",
    "جاري التجهيز": "preparing",
    "قيد الشحن": "shipping",
    "تم التسليم": "delivered",
    "ملغي": "cancelled",
    "مرتجع": "returned",
  };

  const key = statusMap[status?.trim()?.toLowerCase()];

  return key ? t("orders", key) : status;
};

  const filteredOrdersByModerator = () => {
    if (userRole === 'admin') {
      return orders
    } else {
      return orders.filter((order) => order.createdBy === userId)
    }
  }

  const updateFormField = useCallback((field, value, type = "") => {
    const fieldTypes = {
      customerName: "text",
      customerPhone: "tel",
      shippingCost: "number",
      quantity: "number",
      governorate: "select",
    };

    const validationType = type || fieldTypes[field];

    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");

    if (validationType) {
      handleChange(value, validationType);
    }
  }, [handleChange]);

  const setItemRealImage = useCallback((itemId, file) => {
    setForm((current) => ({
      ...current,
      items: current.items.map((item) =>
        String(item.itemId) === String(itemId)
          ? { ...item, realImageFile: file || null }
          : item,
      ),
    }));

    setFormError("");
  }, []);

  setTimeout(() => {
    setSuccessMessage("");
  }, 10000);

  const refreshOrders = useCallback(async () => {
    setOrders(orders);
    return orders;
  }, []);

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError("");

    try {
      const response = await authFetch("/api/availableStock");
      const data = await readResponse(response);

      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      setProducts([]);
      setProductsError(err.message || "Unable to load products.");
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await refreshOrders();
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }

    await refreshProducts();
  }, [refreshOrders, refreshProducts]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      refreshAll();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [refreshAll]);

  const addOrder = useCallback(
    async ({
      customerName,
      customerPhone,
      items,
      shippingAddress,
      governorate,
      customerNote = "",
      shippingCost = 0,
    }) => {
      setAddingOrder(true);
      setError("");
      setSuccessMessage("");

      try {
        if (typeof customerName !== "string" || !customerName.trim()) {
          throw new Error("Customer name is required.");
        }

        if (typeof customerPhone !== "string" || !customerPhone.trim()) {
          throw new Error("Customer phone is required.");
        }

        if (typeof shippingAddress !== "string" || !shippingAddress.trim()) {
          throw new Error("Shipping address is required.");
        }

        if (!Array.isArray(items) || items.length === 0) {
          throw new Error("Please add at least one product.");
        }

        const parsedShippingCost = Number(shippingCost);

        if (!Number.isFinite(parsedShippingCost) || parsedShippingCost < 0) {
          throw new Error("Shipping cost must be zero or greater.");
        }

        const formData = new FormData();

        formData.append("customerName", customerName.trim());
        formData.append("customerPhone", customerPhone.trim());
        formData.append("governorate", governorate);
        formData.append("shippingAddress", shippingAddress.trim());
        formData.append("customerNote", customerNote.trim());
        formData.append("shippingCost", String(parsedShippingCost));

        const orderItems = items.map((item) => ({
          itemId: Number(item.itemId),
          quantity: Number(item.quantity),
          priceType: String(item.priceType || "")
            .trim()
            .toLowerCase(),
        }));

        ("ORDER ITEMS:", orderItems);

        formData.append("items", JSON.stringify(orderItems));

        items.forEach((item) => {
          if (item.realImageFile instanceof File) {
            formData.append(
              `itemImage_${item.itemId}`,
              item.realImageFile,
              item.realImageFile.name,
            );
          }
        });

        const response = await authFetch("/api/orders", {
          method: "POST",
          body: formData,
        });

        const data = await readResponse(response);

        setSuccessMessage(data.message || "Order created successfully.");

        await Promise.all([refreshOrders(), refreshProducts()]);

        return data.order;
      } catch (err) {
        setError(err.message || "Unable to create order.");
        throw err;
      } finally {
        setAddingOrder(false);
      }
    },
    [refreshOrders, refreshProducts],
  );

  const statusCounts = () => {
    const counts = { all: orders.length };

    for (const status of STATUSES) {
      counts[status] = orders.filter((order) => order.status === status).length;
    }

    return counts;
  }

  const stats = () => {
    const countByStatus = (status) =>
      orders.filter((order) => order.status === status).length;

    return {
      total: orders.length,
      pending: countByStatus("pending"),
      inProgress: orders.filter((order) =>
        ["confirmed", "processing"].includes(order.status),
      ).length,
      shipped: countByStatus("shipped"),
      delivered: countByStatus("delivered"),
      cancelled: countByStatus("cancelled"),
      revenue: orders
        .filter((order) => order.status !== "cancelled")
        .reduce((total, order) => total + Number(order.totalAmount || 0), 0),
    };
  }

  const filteredOrders = () => {
    const query = search.trim().toLowerCase();

    const orders = filteredOrdersByModerator();

    return orders
      .filter((order) => {
        const matchesStatus =
          statusFilter === "all" || order.status === statusFilter;

        const itemNames = (Array.isArray(order.items) ? order.items : [])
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
  }

  const translatedOrders = filteredOrders().map((order) => ({
  ...order,
  status: getStatusLabel(order.status),
}));

  const filteredProducts = () => {
    const query = (form.productSearch || "").trim().toLowerCase();
    const list = Array.isArray(products) ? products : [];

    return list.filter((product) => {
      if (!query) return true;

      return (
        String(product.name || "").toLowerCase().includes(query) ||
        String(product.itemId ?? "").toLowerCase().includes(query)
      );
    });
  }


  const selectedProduct = useMemo(
    () =>
      (Array.isArray(products) ? products : []).find(
        (product) => String(product.itemId) === form.productId,
      ) || null,
    [products, form.productId],
  );

  const estimatedSubtotal = (form.items || []).reduce(
  (total, item) =>
    total + Number(item.unitPrice || 0) * Number(item.quantity || 0),
  0,
);

  const parsedShippingCost = Number(form.shippingCost);

  const validShippingCost =
    Number.isFinite(parsedShippingCost) && parsedShippingCost >= 0
      ? parsedShippingCost
      : 0;

  const estimatedTotal = estimatedSubtotal + validShippingCost;

  const openAddOrder = useCallback(() => {
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setError("");
    setSuccessMessage("");
    setShowAddOrder(true);
  }, []);

  const closeAddOrder = useCallback(() => {
    if (addingOrder) return;

    setShowAddOrder(false);
    setFormError("");
  }, [addingOrder]);

  const handleAddItem = useCallback(() => {
    setFormError("");

    if (!selectedProduct) {
      setFormError("Please select a product.");
      return;
    }

    const requestedQuantity = Number(form.quantity);
    const stock = getStockForProduct(selectedProduct);

    if (!Number.isSafeInteger(requestedQuantity) || requestedQuantity < 1) {
      setFormError("Quantity must be a positive whole number.");
      return;
    }

    const itemId = Number(selectedProduct.itemId);

    const priceType = String(unit || "")
      .trim()
      .toLowerCase();

    if (!["retail", "wholesale", "offer"].includes(priceType)) {
      setFormError("Please select a valid price type.");
      return;
    }

    const unitPrice = getProductPrice(selectedProduct, priceType);

    if (
      unitPrice === null ||
      unitPrice === undefined ||
      !Number.isFinite(Number(unitPrice)) ||
      Number(unitPrice) < 0
    ) {
      setFormError("Invalid product price for selected price type.");
      return;
    }

    const existingItem = form.items.find(
      (item) => Number(item.itemId) === itemId,
    );

    if (existingItem && existingItem.priceType !== priceType) {
      setFormError(
        "This product already exists with a different price type. Remove it first.",
      );
      return;
    }

    const totalRequested =
      requestedQuantity + Number(existingItem?.quantity || 0);

    if (totalRequested > stock) {
      setFormError(`Only ${stock} unit(s) are currently available.`);
      return;
    }

    setForm((current) => {
      const existing = current.items.find(
        (item) => Number(item.itemId) === itemId,
      );

      const nextItems = existing
        ? current.items.map((item) =>
          Number(item.itemId) === itemId
            ? {
              ...item,
              quantity: Number(item.quantity) + requestedQuantity,
              availableStock: stock,
            }
            : item,
        )
        : [
          ...current.items,
          {
            itemId,
            name: selectedProduct.name || `Item ${itemId}`,
            quantity: requestedQuantity,
            priceType,
            unitPrice: Number(unitPrice),
            availableStock: stock,
            imagePath: selectedProduct.imagePath || null,
            realImageFile: null,
          },
        ];

      return {
        ...current,
        items: nextItems,
        productId: "",
        productSearch: "",
        quantity: "1",
      };
    });
  }, [selectedProduct, form.quantity, form.items, unit]);

  const changeItemQuantity = useCallback(
    (itemId, value) => {
      const nextQuantity = Number(value);

      const product = products.find(
        (entry) => String(entry.itemId) === String(itemId),
      );

      const stock = product ? Number(getStockForProduct(product)) : 0;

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
          String(entry.itemId) === String(itemId)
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

  const removeItem = useCallback((itemId) => {
    setForm((current) => ({
      ...current,
      items: current.items.filter(
        (item) => String(item.itemId) !== String(itemId),
      ),
    }));

    setFormError("");
  }, []);

  const submitNewOrder = useCallback(
    async (event) => {
      event?.preventDefault?.();

      const validationError = validateOrderForm(form);

      if (validationError) {
        setFormError(validationError);
        return false;
      }

      setFormError("");

      try {
        await addOrder({
          customerName: form.customerName,
          customerPhone: form.customerPhone,

          items: form.items,

          shippingAddress: form.shippingAddress,
          governorate: form.governorate,
          customerNote: form.customerNote,
          shippingCost: Number(form.shippingCost),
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

  const hasActiveFilters = Boolean(search.trim()) || statusFilter !== "all";

  const [exportingOrders, setExportingOrders] = useState(false);

  const exportQPExpresse = useCallback(async () => {
    setExportingOrders(true);
    setError("");

    try {
      const response = await authFetch("/api/orders/export/qp-expresse");

      if (!response.ok) {
        let message = "فشل تصدير الأوردرات";

        try {
          const data = await response.json();
          message = data.message || data.error || message;
        } catch {
          // The response may not contain JSON.
        }

        throw new Error(message);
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

      setSuccessMessage("The data has been successfully exported.");
      Audio("/audio/success.mp3");
    } catch (err) {
      setError(err.message || "فشل تصدير الأوردرات");
    } finally {
      setExportingOrders(false);
    }
  }, []);


  const deleteOrder = async (id) => {
    try {
      await deleteItem(id,setFeedBack);

      // Refresh after successful deletion
      await refreshOrders();
    } catch (err) {
      console.error("Delete order failed:", err.message);
    }
  };

  return {
    statuses: STATUSES,
    orders,
    governorates: GOVERNORATES,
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

    feedBack
  };
}