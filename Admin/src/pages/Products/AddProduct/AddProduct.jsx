import { useEffect } from "react";

import {
  FieldInputGroup,
  FieldSelectGroup,
  Form,
} from "../../../Components/Form/Form";

import { useLanguage } from "../../../context/LanguageContext";
import styles from "./AddProduct.module.css";
import FlyContainer from "../../../Components/FlyContainer/FlyContainer.jsx";
import { PRODUCTS_CATEGORIES } from "../../../services/ProductsServices";


export default function AddProduct({
  isOpen,
  setIsOpen,
  setFormProduct,
  formProduct,
  handleSubmit
}) {
  const { t } = useLanguage();
  const tr = (key) => t("products", key);

  const handleChange = (field, value) => {
    setFormProduct((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <FlyContainer
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      className={styles.addProduct}
    >
      <Form classess={styles.addProductForm} onSubmit={(e) =>
        handleSubmit(e, formProduct, setFormProduct, setIsOpen)
      }>


        <FieldInputGroup
          label={{ name: tr("productName") }}
          inputOptions={{
            type: "text",
            required: true,
            value: formProduct.name ?? "",
            onChange: (e) => handleChange("name", e.target.value),
          }}
        />

        <FieldInputGroup
          label={{ name: tr("purchasePrice") }}
          inputOptions={{
            type: "number",
            required: true,
            value: formProduct.purchasePrice ?? "",
            onChange: (e) => handleChange("purchasePrice", e.target.value),
          }}
        />

        <FieldInputGroup
          label={{ name: tr("wholesalePrice") }}
          inputOptions={{
            type: "number",
            required: true,
            value: formProduct.wholesalePrice ?? "",
            onChange: (e) => handleChange("wholesalePrice", e.target.value),
          }}
        />

        <FieldInputGroup
          label={{ name: tr("retailPrice") }}
          inputOptions={{
            type: "number",
            required: true,
            value: formProduct.retailPrice ?? "",
            onChange: (e) => handleChange("retailPrice", e.target.value),
          }}
        />

        <FieldSelectGroup
          label={{ name: tr("category") }}
          selectOptions={{
            id: "product-category",
            selectList: PRODUCTS_CATEGORIES(t),
            value: formProduct.category ?? "",
            onChange: (e) => handleChange("category", e.target.value),
          }}
        />

        <FieldInputGroup
          inputOptions={{
            type: "submit",
            required: true,
            value: tr("addProduct"),
          }}
        />
      </Form>
    </FlyContainer>
  );
}
