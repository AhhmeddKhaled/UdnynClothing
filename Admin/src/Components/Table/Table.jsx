import { useState, useCallback, useEffect, useRef } from "react";
import styles from "./Table.module.css";

import { formatID, formatMoney } from "../../services/OrdersServices.js";

import OrderStatus from "../OrderStatus/OrderStatus.jsx";
import { useLanguage } from "../../context/LanguageContext";
import ProductStatus from "../ProductStatus/ProductStatus";

const API_BASE_URL = import.meta.env.VITE_API_URL

function getValue(obj, path) {
  return path.split(".").reduce((value, key) => value?.[key], obj);
}

function formatValue(value, key) {
  if (value == null) return "--";

  const normalizedKey = key.toLowerCase();

  if (
    normalizedKey.includes("date") ||
    normalizedKey.includes("createdat") ||
    normalizedKey.includes("updatedat")
  ) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "--";

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(date);
  }

  if (
    normalizedKey.includes("totalAmount") ||
    normalizedKey.includes("price")
  ) {
    return formatMoney(value);
  }

  if (Array.isArray(value)) return value.length;

  if (typeof value === "object") return JSON.stringify(value);

  if (normalizedKey.includes("_id")) {
    return formatID(value);
  }

  return value;
}

function isImageColumn(key) {
  const imageKeys = ["image", "imagePath", "imageUrl", "photo", "thumbnail"];
  return imageKeys.includes(key);
}

function formatTableItem(key, formattedValue, t, product) {
  if (formattedValue == null || formattedValue === "--") {
    return <span>--</span>;
  }

  if (isImageColumn(key)) {
    return (
      <img
        src={`${API_BASE_URL}${formattedValue}`}
        alt="Product"
        className={styles.tableImage}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    );
  }

  if (key === 'isActive') {
    return <ProductStatus isActive={false} change={true} product={product}/>
  }

  switch (key) {
    case "status":
      return (
        <OrderStatus status={formattedValue} change={false}>
          {formattedValue}
        </OrderStatus>
      );

    case "_id":
      return <a href="#">{formattedValue}</a>;

    default:
      return <span>{formattedValue}</span>;
  }
}

export default function Table({ tableHeader, tableBody, actions = null, classess }) {

  const { language, t } = useLanguage();

  const [selectedProducts, setSelectedProducts] = useState([]);
  const selectAllRef = useRef(null);

  const visibleIds = tableBody.map((item) => String(item.itemId ?? item._id));

  const allSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedProducts.includes(id));

  const someSelected = visibleIds.some((id) => selectedProducts.includes(id));

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected && !allSelected;
    }
  }, [someSelected, allSelected]);

  const handleSelectAll = useCallback(
    (event) => {
      const ids = tableBody.map((item) => String(item.itemId ?? item._id));

      if (event.target.checked) {
        setSelectedProducts((previous) => [...new Set([...previous, ...ids])]);
      } else {
        const visibleSet = new Set(ids);

        setSelectedProducts((previous) =>
          previous.filter((id) => !visibleSet.has(id)),
        );
      }
    },
    [tableBody],
  );

  const handleSelectProduct = useCallback((productId, checked) => {
    const id = String(productId);

    setSelectedProducts((previous) =>
      checked
        ? previous.includes(id)
          ? previous
          : [...previous, id]
        : previous.filter((selectedId) => selectedId !== id),
    );
  }, []);

  return (
    <table className={`${styles.table} ${classess} ${language === "ar" ? styles.rtl : styles.ltr
      }`}>
      <thead>
        <tr>
          <th className={styles.productSelect}>
            <input
              ref={selectAllRef}
              type="checkbox"
              checked={allSelected}
              onChange={handleSelectAll}
              aria-label="Select all rows"
            />
          </th>

          {tableHeader.map((th) => (
            <th key={th.key}>{th.label}</th>
          ))}

          <th>actions</th>
        </tr>
      </thead>

      <tbody>
        {tableBody.map((item) => {
          const id = String(item.itemId ?? item._id);
          console.log(item);
          
          return (
            <tr key={item._id ?? item.itemId} className={item.isActive ? "isActive" : "inActive"}>
              <td className={styles.productSelect}>
                <input
                  type="checkbox"
                  checked={selectedProducts.includes(id)}
                  onChange={(event) =>
                    handleSelectProduct(id, event.target.checked)
                  }
                  aria-label={`Select row ${id}`}
                />
              </td>

              {tableHeader.map((th) => {
                const value = getValue(item, th.key);
                const formattedValue = formatValue(value, th.key);

                return (
                  <td key={th.key}>
                    {formatTableItem(th.key, formattedValue, t,item)}
                  </td>
                );
              })}

              {actions && (
                <td className={styles.tableActions}>
                  {actions.map((action, i) => (
                    <span key={action.label ?? i}>
                      {typeof action.element === "function"
                        ? action.element(item)
                        : action.element}
                    </span>
                  ))}
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
