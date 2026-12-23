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
  {
    label: t("products", "category"),
    key: "category",
  },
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

export const PRODUCT_FACTORIES = (t) => [
  { key: "hijab-hayat", label: t("factories", "hijab-hayat") },
  { key: "radium-maria", label: t("factories", "radium-maria") },
  { key: "razan", label: t("factories", "razan") },
  { key: "al-mohajaba", label: t("factories", "al-mohajaba") },
  { key: "mayada-fashion", label: t("factories", "mayada-fashion") },
  { key: "timia", label: t("factories", "timia") },
  { key: "istabraq", label: t("factories", "istabraq") },
  { key: "al-rashad", label: t("factories", "al-rashad") },
  { key: "rikaz", label: t("factories", "rikaz") },
  { key: "al-shaymaa", label: t("factories", "al-shaymaa") },
  { key: "al-farida", label: t("factories", "al-farida") },
  { key: "external", label: t("factories", "external") },
  { key: "maria-abdo-saber", label: t("factories", "maria-abdo-saber") },
  { key: "aisha", label: t("factories", "aisha") },
  { key: "dorra", label: t("factories", "dorra") },
  { key: "gory", label: t("factories", "gory") },
  { key: "hassanein-el-deeb", label: t("factories", "hassanein-el-deeb") },
  { key: "qareer", label: t("factories", "qareer") },
  { key: "rimas", label: t("factories", "rimas") },
  { key: "al-maha", label: t("factories", "al-maha") },
  { key: "raday", label: t("factories", "raday") },
  { key: "hijab-shop", label: t("factories", "hijab-shop") },
  { key: "al-salam-gloves", label: t("factories", "al-salam-gloves") },
  { key: "seville", label: t("factories", "seville") },
  { key: "hager", label: t("factories", "hager") },
  { key: "al-rawan", label: t("factories", "al-rawan") },
  { key: "al-samry", label: t("factories", "al-samry") },
  { key: "rayhan", label: t("factories", "rayhan") },
  { key: "abdullah-hammad", label: t("factories", "abdullah-hammad") },
  { key: "qurtuba", label: t("factories", "qurtuba") },
  { key: "kobra", label: t("factories", "kobra") },
  { key: "kayan", label: t("factories", "kayan") },
  { key: "sajda", label: t("factories", "sajda") },
  { key: "sidall", label: t("factories", "sidall") },
  { key: "kisaa", label: t("factories", "kisaa") },
];