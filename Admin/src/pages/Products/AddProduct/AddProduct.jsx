import {
  FieldInputGroup,
  FieldSelectGroup,
  Form,
} from "../../../Components/Form/Form";

import { useLanguage } from "../../../context/LanguageContext";
import styles from "./AddProduct.module.css";
import FlyContainer from "../../../Components/FlyContainer/FlyContainer.jsx";

export default function AddProduct({
  isOpen,
  setIsOpen,
  setFormProduct,
  formProduct,
  handleSubmit,
  isEditing,
  productId,
  setProductId,
  PRODUCTS_CATEGORIES,
  PRODUCT_FACTORIES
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
      <Form
        classess={styles.addProductForm}
        onSubmit={(e) =>
          handleSubmit(e, formProduct, setFormProduct, setIsOpen,productId,setProductId)
        }
      >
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
            required: true,
            selectList: PRODUCTS_CATEGORIES(t),
            value: formProduct.category ?? "",
            onChange: (e) => handleChange("category", e.target.value),
          }}
        />

        
        <FieldSelectGroup
          label={{ name: tr("factory") }}
          selectOptions={{
            id: "product-factory",
            required: true,
            selectList: PRODUCT_FACTORIES(t),
            value: formProduct.factory ?? "",
            onChange: (e) => handleChange("factory", e.target.value),
          }}
        />

        <FieldInputGroup
          inputOptions={{
            type: "submit",
            value: isEditing ? tr("updateProduct") : tr("addProduct"),
          }}
        />
      </Form>
    </FlyContainer>
  );
}