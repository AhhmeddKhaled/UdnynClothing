const API_URL = import.meta.env.VITE_API_URL;

/*######################
    Start Orders Data
########################*/
export const STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "shipping",
  "delivered",
  "cancelled",
  "returned",
];

export const GOVERNORATES = (t) => [
  { key: "cairo", label: t("addOrder", "cairo") },
  { key: "giza", label: t("addOrder", "giza") },
  { key: "alexandria", label: t("addOrder", "alexandria") },
  { key: "qalyubia", label: t("addOrder", "qalyubia") },
  { key: "beheira", label: t("addOrder", "beheira") },
  { key: "matrouh", label: t("addOrder", "matrouh") },
  { key: "damietta", label: t("addOrder", "damietta") },
  { key: "dakahlia", label: t("addOrder", "dakahlia") },
  { key: "kafrElSheikh", label: t("addOrder", "kafrElSheikh") },
  { key: "gharbia", label: t("addOrder", "gharbia") },
  { key: "monufia", label: t("addOrder", "monufia") },
  { key: "sharqia", label: t("addOrder", "sharqia") },
  { key: "portSaid", label: t("addOrder", "portSaid") },
  { key: "ismailia", label: t("addOrder", "ismailia") },
  { key: "suez", label: t("addOrder", "suez") },
  { key: "sharmElSheikh", label: t("addOrder", "sharmElSheikh") },
  { key: "faiyum", label: t("addOrder", "faiyum") },
  { key: "beniSuef", label: t("addOrder", "beniSuef") },
  { key: "minya", label: t("addOrder", "minya") },
  { key: "asyut", label: t("addOrder", "asyut") },
  { key: "sohag", label: t("addOrder", "sohag") },
  { key: "qena", label: t("addOrder", "qena") },
  { key: "luxor", label: t("addOrder", "luxor") },
  { key: "aswan", label: t("addOrder", "aswan") },
  { key: "redSea", label: t("addOrder", "redSea") },
];

export const PAYMENT_METHODS = [
  "cash",
  "cod",
  "credit",
  "bank_transfer",
  "vodafone_cash",
  "wallet",
  "card",
  "other",
];

export const EMPTY_FORM = {
  customerName: "",
  customerPhone: "",
  productId: "",
  productSearch: "",
  variantId: "",
  color: "",
  size: "",
  quantity: "1",
  items: [],
  shippingAddress: "",
  governorate: "",
  shippingCost: "0",
  customerNote: "",
  paymentMethod: "cash",
};

export const ORDERS_TABLE_DATA = (t) => [
  {
    label: t("orders", "order"),
    key: "_id",
  },
  {
    label: t("orders", "customer"),
    key: "customerName",
  },
  {
    label: t("orders", "status"),
    key: "status",
  },
  {
    label: t("orders", "items"),
    key: "items.length",
  },
  {
    label: t("orders", "total"),
    key: "totalAmount",
  },
  {
    label: t("orders", "date"),
    key: "createdAt",
  },
];

export const statusTransitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["shipping", "cancelled"],
  shipping: ["returned", "delivered"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export const PriceTypesList = ["Retail", "Wholesale", "Offer"];

/*######################
    End Orders Data
########################*/

/*######################
    Start Orders Logic
########################*/
export function getImageUrl(imagePath) {
  if (!imagePath || typeof imagePath !== "string") {
    return "";
  }

  const path = imagePath.trim();

  if (!path) return "";

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  if (path.startsWith("/")) {
    return path;
  }

  return `/${path}`;
}

export function StatusTransitions({ status, currentStatus }) {
  const canTransitions = statusTransitions[status].includes(currentStatus);

  const isCurrentStatus = status === currentStatus;

  return { canTransitions, isCurrentStatus };
}

export function validateOrderForm(form,t) {
  const customerName = form.customerName.trim();
  const customerPhone = form.customerPhone.trim();
  const shippingAddress = form.shippingAddress.trim();
  const shippingCost = Number(form.shippingCost);

  if (!form.governorate) {
    return "Please select the governorate.";
  }

  GOVERNORATES(t).some((governorate) => governorate.key === form.governorate);

  if (!customerName) {
    return "Please enter the customer's name.";
  }

  if (customerName.length > 120) {
    return "Customer name must not exceed 120 characters.";
  }

  if (!customerPhone) {
    return "Please enter the customer's phone number.";
  }

  if (customerPhone.length > 30) {
    return "Phone number must not exceed 30 characters.";
  }

  if (!shippingAddress) {
    return "Please enter the shipping address.";
  }

  if (shippingAddress.length > 1000) {
    return "Shipping address must not exceed 1000 characters.";
  }

  if (!Array.isArray(form.items) || form.items.length === 0) {
    return "Add at least one product to the order.";
  }

  if (!Number.isFinite(shippingCost) || shippingCost < 0) {
    return "Shipping cost must be zero or greater.";
  }

  if (!PAYMENT_METHODS.includes(form.paymentMethod)) {
    return "Please select a valid payment method.";
  }

  if (form.customerNote.trim().length > 2000) {
    return "Customer note must not exceed 2000 characters.";
  }

  for (const item of form.items) {
    if (
      !Number.isSafeInteger(Number(item.quantity)) ||
      Number(item.quantity) < 1
    ) {
      return `Enter a valid quantity for ${item.name}.`;
    }

    if (Number(item.quantity) > Number(item.availableStock)) {
      return `Only ${item.availableStock} unit(s) of ${item.name} are available.`;
    }

    if (item.realImageFile && !(item.realImageFile instanceof File)) {
      return `Invalid actual photo for ${item.name}.`;
    }

    if (item.realImageFile && !item.realImageFile.type.startsWith("image/")) {
      return `The file selected for ${item.name} is not an image.`;
    }
  }

  return "";
}

export function getCustomerName(order) {
  return (
    order?.customerName ||
    (order?.customer && typeof order.customer === "object"
      ? order.customer.name || order.customer.fullName
      : "") ||
    "Unknown Customer"
  );
}

export function getCustomerPhone(order) {
  return order?.customerPhone || "";
}

export function getCustomerEmail(order) {
  return order?.customer && typeof order.customer === "object"
    ? order.customer.email || ""
    : "";
}

export function getItemCount(order) {
  return (order?.items || []).reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );
}

export function getItemName(item) {
  return item?.name || item?.productName || `Item ${item?.itemId || ""}`;
}

export function getProductPrice(item, priceType) {
  const priceMap = {
    offer: item?.offerPrice,
    retail: item?.retailPrice,
    wholesale: item?.wholesalePrice,
  };

  const price = priceMap[priceType];

  if (
    price === undefined ||
    price === null ||
    price === "" ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    return null;
  }

  return Number(price);
}

export function getStockForProduct(variant) {
  const stockQty = Number(variant?.stockQty || 0);
  const reservedQty = Number(variant?.reservedQty || 0);

  return Math.max(0, stockQty - reservedQty);
}

export function getProductVariant(product, variantId) {
  if (!product || !Array.isArray(product.variants)) {
    return null;
  }

  return (
    product.variants.find(
      (variant) => String(variant._id) === String(variantId),
    ) || null
  );
}

export function formatMoney(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

export function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatID(id) {
  return id.slice(8, 16);
}

export function getOrderSubtotal(order) {
  if (order?.subtotal != null) {
    return Number(order.subtotal);
  }

  return (order?.items || []).reduce(
    (total, item) =>
      total +
      Number(
        item.lineTotal ??
          Number(item.unitPrice ?? item.price ?? 0) *
            Number(item.quantity || 0),
      ),
    0,
  );
}

export function getItemLineTotal(item) {
  return Number(
    item?.lineTotal ??
      Number(item?.unitPrice ?? item?.price ?? 0) * Number(item?.quantity || 0),
  );
}

export function getOrderTotal(order) {
  if (order?.totalAmount != null) {
    return Number(order.totalAmount);
  }

  return getOrderSubtotal(order) + Number(order?.shippingCost || 0);
}

export async function readResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || `Request failed (${response.status})`,
    );
  }

  return data;
}
/*######################
    End Orders Logic
########################*/
