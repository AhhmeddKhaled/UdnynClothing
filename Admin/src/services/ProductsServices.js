export const AVAILABLE_STOCK_TABLE_DATA = (t, canManageImages = false) => [
  {
    label: t("availableStock", "id"),
    key: "itemId",
  },
  {
    label: t("availableStock", "image"),
    key: "imagePath",
  },
  {
    label: t("availableStock", "productName"),
    key: "name",
  },
  {
    label: t("availableStock", "status"),
    key: "active",
  },
  {
    label: t("availableStock", "quantity"),
    key: "qty",
  },
  {
    label: t("availableStock", "purchasePriceShort"),
    key: "purchasePrice",
  },
  {
    label: t("availableStock", "wholesalePriceShort"),
    key: "wholesalePrice",
  },
  {
    label: t("availableStock", "retailPriceShort"),
    key: "retailPrice",
  },
  {
    label: t("availableStock", "image"),
    key: "imagePath",
  },
  ...(canManageImages
    ? [
        {
          label: t("availableStock", "actions"),
          key: "actions",
        },
      ]
    : []),
];
