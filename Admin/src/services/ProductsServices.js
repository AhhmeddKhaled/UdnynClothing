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

export const PRODUCT_STATUS =  (t) => [
  {
    key: "isActive",
    label: t("common", "isActive")
  },
    {
    key: "inActive",
    label: t("common", "inActive")
  },
]
