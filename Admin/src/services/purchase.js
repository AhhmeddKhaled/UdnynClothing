export const PURCHASE_TABLE_DATA = (t) => [
  {
    label: t("purchases", "invoiceNumber"),
    key: "invoiceNumber",
  },
  {
    label: t("purchases", "invoiceDate"),
    key: "invoiceDate",
  },
  {
    label: t("purchases", "supplier"),
    key: "supplier.name",
  },
  {
    label: t("purchases", "totalQuantity"),
    key: "totalQuantity",
  },
  {
    label: t("purchases", "totalAmount"),
    key: "totalAmount",
  },
  {
    label: t("purchases", "status"),
    key: "status",
  },
  {
    label: t("purchases", "notes"),
    key: "notes",
  },
  {
    label: t("purchases", "createdAt"),
    key: "createdAt",
  },
];