import { useRef, useState, useCallback } from "react";

import OrderStatus from "../Components/OrderStatus/OrderStatus";
import ProductStatus from "../Components/ProductStatus/ProductStatus";

import { formatID, formatMoney } from "../services/OrdersServices.js";
import { useLanguage } from "../context/LanguageContext";

import styles from "../Components/Table/Table.module.css";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export default function useTableLogic(tableBody) {
    const { language } = useLanguage();

    const [selectedProducts, setSelectedProducts] = useState([]);
    const [openFilterBox, setOpenFilterBox] = useState(null);

    const selectAllRef = useRef(null);

    const visibleIds = tableBody.map((item) =>
        String(item.itemId ?? item._id)
    );

    const allSelected =
        visibleIds.length > 0 &&
        visibleIds.every((id) => selectedProducts.includes(id));

    const someSelected = visibleIds.some((id) =>
        selectedProducts.includes(id)
    );

    const handleSelectAll = useCallback(
        (event) => {
            const ids = tableBody.map((item) =>
                String(item.itemId ?? item._id)
            );

            if (event.target.checked) {
                setSelectedProducts((previous) => [
                    ...new Set([...previous, ...ids]),
                ]);
            } else {
                const visibleSet = new Set(ids);

                setSelectedProducts((previous) =>
                    previous.filter((id) => !visibleSet.has(id))
                );
            }
        },
        [tableBody]
    );

    const handleSelectProduct = useCallback((productId, checked) => {
        const id = String(productId);

        setSelectedProducts((previous) =>
            checked
                ? previous.includes(id)
                    ? previous
                    : [...previous, id]
                : previous.filter((selectedId) => selectedId !== id)
        );
    }, []);

    function getValue(obj, path) {
        return path.split(".").reduce((value, key) => value?.[key], obj);
    }

    function formatValue(value, key) {
        if (value == null) return "--";

        const normalizedKey = key.toLowerCase();

        // Keep status as an object
        if (normalizedKey === "status") {
            return value;
        }

        const dateFields = ["createdat", "invoicedate"];

        if (dateFields.includes(normalizedKey)) {
            const date = new Date(value);

            if (Number.isNaN(date.getTime())) return "--";

            return new Intl.DateTimeFormat(
                language === "ar" ? "ar-EG" : "en-GB",
                {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                }
            ).format(date);
        }

        if (
            normalizedKey.includes("totalamount") ||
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
        const imageKeys = [
            "image",
            "imagePath",
            "imageUrl",
            "photo",
            "thumbnail"
        ];

        return imageKeys.includes(key);
    }

    function formatTableItem(key, formattedValue, item) {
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

        if (key === "isActive") {
            return <ProductStatus isActive={item?.isActive} product={item} />;
        }

        switch (key) {
            case "status":
                return (
                    <OrderStatus
                        status={formattedValue}
                        change={false}
                    />
                );

            case "_id":
                return <a href="#">{formattedValue}</a>;

            case "category":
                return (
                    <span className={`${item.category.toLowerCase()} category`}>
                        {item.formattedCategory}
                    </span>
                );

            default:
                return <>{formattedValue}</>;
        }
    }

    return {
        handleSelectAll,
        handleSelectProduct,
        formatTableItem,
        formatValue,
        getValue,
        selectedProducts,
        selectAllRef,
        allSelected,
        someSelected,
        openFilterBox,
        setOpenFilterBox
    };
}