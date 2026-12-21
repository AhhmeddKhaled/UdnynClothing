
import styles from "./ProductStatus.module.css";

import { GoDotFill } from "react-icons/go";
import { MdArrowDropDown } from "react-icons/md";
import { useLanguage } from "../../context/LanguageContext";
import { useEffect, useState } from "react";
import { PRODUCT_STATUS } from "../../services/ProductsServices";
import { useProductsLogic } from "../../UI_Logic/ProductsLogic";

export default function ProductStatus({
    isActive = true,
    change = false,
    onClose = null,
    product,
}) {
    const { t } = useLanguage();

    const [productStatus, setProductStatus] = useState(
        isActive ? "isActive" : "inactive"
    );

    const [openMenu, setOpenMenu] = useState(false);

    const {
        updateData,
        isUpdating,
        error: errorUpdate,
    } = useProductsLogic();

    // مزامنة الحالة مع بيانات المنتج
    useEffect(() => {
        setProductStatus(isActive ? "isActive" : "inactive");
    }, [isActive]);

    // فتح وإغلاق القائمة
    const handleOpenMenu = () => {
        if (change && !isUpdating) {
            setOpenMenu((prev) => !prev);
        }
    };

    // تحديث حالة المنتج
    const handleStatusChange = async (status) => {
        if (!product?._id || isUpdating) return;

        const newStatus = status === "isActive";

        try {
            await updateData(product._id, {
                isActive: newStatus,
            });

            setProductStatus(status);
            setOpenMenu(false);

            onClose?.();

        } catch (error) {
            console.error("Failed to update product status:", error);
        }
    };

    return (
        <div
            className={`${styles.productStatus} ${productStatus} ${change ? styles.change : ""}`}
            onClick={handleOpenMenu}
        >
            <span className={`${styles.statusIcon} ${productStatus}`}>
                <GoDotFill size={20} />
            </span>

            {t("common", productStatus)}

            {change && <MdArrowDropDown size={20} />}

            {change && openMenu && (
                <ul className={styles.productStatusMenu}>
                    {PRODUCT_STATUS(t).map((productST) => (
                        <li
                            key={productST.key}
                            className={productST.key}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleStatusChange(productST.key);
                            }}
                        >
                            {productST.label}
                        </li>
                    ))}
                </ul>
            )}

            {errorUpdate && (
                <span className={styles.error}>
                    {errorUpdate}
                </span>
            )}
        </div>
    );
}
