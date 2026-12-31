
export const SUPPLIERS_TABLE_DATA = (t,filterNameBox) => [
  {
    label: t("suppliers", "name"),
    key: "name",
    filter: true,
    filterBox: filterNameBox
  },
  {
    label: t("suppliers", "phone"),
    key: "phone",
  },
  {
    label: t("suppliers", "address"),
    key: "address",
    filter: true
  },
  {
    label: t("suppliers", "openingBalance"),
    key: "openingBalance",
  },
  {
    label: t("suppliers", "notes"),
    key: "notes",
  },
  {
    label: t("suppliers", "createdAt"),
    key: "createdAt",
  },
];