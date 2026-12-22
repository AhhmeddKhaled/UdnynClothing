export const AVAILABLE_STOCK_TABLE_DATA = (t, canManageImages = false) => [
  {
    label: t("products", "id"),
    key: "_id",
  },
  // {
  //   label: t("products", "image"),
  //   key: "imagePath",
  // },
  {
    label: t("products", "productName"),
    key: "name",
  },
  {
    label: t("products", "status"),
    key: "isActive",
  },
  // {
  //   label: t("products", "quantity"),
  //   key: "qty",
  // },
  {
    label: t("products", "purchasePriceShort"),
    key: "purchasePrice",
  },
  {
    label: t("products", "wholesalePriceShort"),
    key: "wholesalePrice",
  },
  {
    label: t("products", "retailPriceShort"),
    key: "retailPrice",
  }
];

export const PRODUCT_STATUS = (t) => [
  {
    key: "available",
    className: "available",
    label: t("products", "available"),
    isActive: true,
  },
  {
    key: "outOfStock",
    className: "outOfStock",
    label: t("products", "outOfStock"),
    isActive: false,
  },
];

export const PRODUCTS_CATEGORIES = (t) => [
  { key: "khimar", label: t("products", "khimar") },
  { key: "niqab", label: t("products", "niqab") },
  { key: "hijab", label: t("products", "hijab") },
  { key: "abayas", label: t("products", "abayas") },
  { key: "isdal", label: t("products", "isdal") },
  { key: "sets", label: t("products", "sets") },
  { key: "skirts", label: t("products", "skirts") },
  { key: "dresses", label: t("products", "dresses") },
  { key: "cardigans", label: t("products", "cardigans") },
  { key: "sleeves", label: t("products", "sleeves") },
  { key: "socks", label: t("products", "socks") },
  { key: "accessories", label: t("products", "accessories") },
  { key: "other", label: t("products", "other") },
];