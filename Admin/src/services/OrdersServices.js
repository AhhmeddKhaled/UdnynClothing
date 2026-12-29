const API_URL = import.meta.env.VITE_API_URL;

/*######################
    Start Orders Data
########################*/
export const STATUSES = (t) => [
  { key: "pending", value: t("orders", "pending") },
  { key: "confirmed", value: t("orders", "confirmed") },
  { key: "preparing", value: t("orders", "preparing") },
  { key: "shipping", value: t("orders", "shipping") },
  { key: "delivered", value: t("orders", "delivered") },
  { key: "cancelled", value: t("orders", "cancelled") },
  { key: "returned", value: t("orders", "returned") },
];

export const GOVERNORATES = (t) => [
  { key: "cairo", label: t("addOrder", "cairo"), fee: 70 },
  { key: "giza", label: t("addOrder", "giza"), fee: 70 },
  { key: "alexandria", label: t("addOrder", "alexandria"), fee: 85 },
  { key: "qalyubia", label: t("addOrder", "qalyubia"), fee: 90 },
  { key: "beheira", label: t("addOrder", "beheira"), fee: 90 },
  { key: "matrouh", label: t("addOrder", "matrouh"), fee: 110 },
  { key: "damietta", label: t("addOrder", "damietta"), fee: 90 },
  { key: "dakahlia", label: t("addOrder", "dakahlia"), fee: 90 },
  { key: "kafrElSheikh", label: t("addOrder", "kafrElSheikh"), fee: 90 },
  { key: "gharbia", label: t("addOrder", "gharbia"), fee: 90 },
  { key: "monufia", label: t("addOrder", "monufia"), fee: 90 },
  { key: "sharqia", label: t("addOrder", "sharqia"), fee: 90 },
  { key: "portSaid", label: t("addOrder", "portSaid"), fee: 85 },
  { key: "ismailia", label: t("addOrder", "ismailia"), fee: 85 },
  { key: "suez", label: t("addOrder", "suez"), fee: 85 },
  { key: "sharmElSheikh", label: t("addOrder", "sharmElSheikh"), fee: 125 },
  { key: "faiyum", label: t("addOrder", "faiyum"), fee: 100 },
  { key: "beniSuef", label: t("addOrder", "beniSuef"), fee: 100 },
  { key: "minya", label: t("addOrder", "minya"), fee: 100 },
  { key: "asyut", label: t("addOrder", "asyut"), fee: 100 },
  { key: "sohag", label: t("addOrder", "sohag"), fee: 100 },
  { key: "qena", label: t("addOrder", "qena"), fee: 100 },
  { key: "luxor", label: t("addOrder", "luxor"), fee: 100 },
  { key: "aswan", label: t("addOrder", "aswan"), fee: 100 },
  { key: "redSea", label: t("addOrder", "redSea"), fee: 110 },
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

export const PRICE_TYPES_LIST = (t) => [
  {
    key: "retail",
    label: t("addOrder", "retail"),
  },
  {
    key: "wholesale",
    label: t("addOrder", "wholesale"),
  },
  {
    key: "offer",
    label: t("addOrder", "offer"),
  },
];

export const PAYMENT_METHODS = (t) => [
  { value: "cash", label: t("addOrder", "cash") },
  { value: "cod", label: t("addOrder", "cod") },
  { value: "credit", label: t("addOrder", "credit") },
  {
    value: "bank_transfer",
    label: t("addOrder", "bankTransfer"),
  },
  {
    value: "vodafone_cash",
    label: t("addOrder", "vodafoneCash"),
  },
  { value: "wallet", label: t("addOrder", "wallet") },
  { value: "card", label: t("addOrder", "card") },
  { value: "other", label: t("addOrder", "other") },
];

/*######################
    End Orders Data
########################*/

/*######################
    Start Orders Logic
########################*/
export const normalizeArabic = (s) =>
  String(s ?? "")
    .replace(/[\u064B-\u0652]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

export const normalizeDigits = (s) =>
  String(s ?? "")
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 1632)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776);

const govKey = (s) =>
  normalizeArabic(s)
    .trim()
    .toLowerCase()
    .replace(/^ال(?=\S)/, "");

export function matchGovernorateIndex(option, t) {
  const n = govKey(option);
  if (!n) return -1;

  const governorates = GOVERNORATES(t);

  const exact = governorates.findIndex(
    (g) => govKey(g.key) === n || govKey(g.label) === n,
  );

  if (exact !== -1) return exact;

  let best = -1;
  let bestLen = 0;

  governorates.forEach((g, i) => {
    [govKey(g.key), govKey(g.label)].forEach((name) => {
      if (name.length > bestLen && n.includes(name)) {
        best = i;
        bestLen = name.length;
      }
    });
  });

  return best;
}

export function findGovernorateOption(index, options = [], t) {
  if (index < 0) return null;

  const governorates = GOVERNORATES(t);
  const key = governorates[index]?.key;

  if (!key) return null;

  return (
    options.find(
      (option) => String(option?.value ?? option?.key ?? option) === key,
    ) ?? null
  );
}

export function getShippingFeeFor(option, t) {
  const index = matchGovernorateIndex(option, t);

  if (index < 0) return null;

  return GOVERNORATES(t)[index].fee;
}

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

// export function validateOrderForm(form, t) {
//   const customerName = form.customerName.trim();
//   const customerPhone = form.customerPhone.trim();
//   const shippingAddress = form.shippingAddress.trim();
//   const shippingCost = Number(form.shippingCost);

//   GOVERNORATES(t).some((governorate) => governorate.key === form.governorate);

//   if (!customerName) {
//     return "Please enter the customer's name.";
//   }

//   if (customerName.length > 120) {
//     return "Customer name must not exceed 120 characters.";
//   }

//   if (!customerPhone) {
//     return "Please enter the customer's phone number.";
//   }

//   if (customerPhone.length > 30) {
//     return "Phone number must not exceed 30 characters.";
//   }

//   if (!shippingAddress) {
//     return "Please enter the shipping address.";
//   }

//   if (shippingAddress.length > 1000) {
//     return "Shipping address must not exceed 1000 characters.";
//   }

//   if (!Array.isArray(form.items) || form.items.length === 0) {
//     return "Add at least one product to the order.";
//   }

//   if (!Number.isFinite(shippingCost) || shippingCost < 0) {
//     return "Shipping cost must be zero or greater.";
//   }

//   if (!PAYMENT_METHODS.includes(form.paymentMethod)) {
//     return "Please select a valid payment method.";
//   }

//   if (form.customerNote.trim().length > 2000) {
//     return "Customer note must not exceed 2000 characters.";
//   }

//   for (const item of form.items) {
//     if (
//       !Number.isSafeInteger(Number(item.quantity)) ||
//       Number(item.quantity) < 1
//     ) {
//       return `Enter a valid quantity for ${item.name}.`;
//     }

//     if (Number(item.quantity) > Number(item.availableStock)) {
//       return `Only ${item.availableStock} unit(s) of ${item.name} are available.`;
//     }

//     if (item.realImageFile && !(item.realImageFile instanceof File)) {
//       return `Invalid actual photo for ${item.name}.`;
//     }

//     if (item.realImageFile && !item.realImageFile.type.startsWith("image/")) {
//       return `The file selected for ${item.name} is not an image.`;
//     }
//   }

//   return "";
// }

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
    const error = new Error(
      data.message || data.error || `Request failed (${response.status})`,
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

/*######################
    End Orders Logic
########################*/
