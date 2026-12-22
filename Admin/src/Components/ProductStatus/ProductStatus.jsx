
import styles from "./ProductStatus.module.css";

import { GoDotFill } from "react-icons/go";
import { useLanguage } from "../../context/LanguageContext";
import { PRODUCT_STATUS } from "../../services/ProductsServices";
import { useProductsLogic } from "../../UI_Logic/ProductsLogic";

export default function ProductStatus({ product }) {
  const { t } = useLanguage();

  const { getTotalStock } = useProductsLogic();

  const statuses = PRODUCT_STATUS(t);

  const totalStock = getTotalStock(product);

  const productStatus = statuses.find(
    (status) => status.isActive === (totalStock > 0)
  );

  return (
    <div
      className={`${styles.productStatus} ${productStatus.className}`}
    >
      <span className={`${styles.statusIcon} ${productStatus.className}`}>
        <GoDotFill size={20} />
      </span>

      {productStatus.label}
    </div>
  );
}
