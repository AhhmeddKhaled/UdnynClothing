
import { FieldInputGroup, FieldSelectGroup, Form } from "../../../Components/Form/Form";
import { useLanguage } from "../../../context/LanguageContext";
import styles from "./AddProduct.module.css";
import FlyContainer from "../../../Components/FlyContainer/FlyContainer.jsx";
import { PRODUCTS_CATEGORIES } from "../../../services/ProductsServices";

export default function AddProduct({ isOpen, setIsOpen }) {
  const { t } = useLanguage();

  const tr = (key) => t("products", key);

  console.log("AddProduct isOpen:", isOpen);

  return (
    <FlyContainer
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      className={styles.addProduct}
    >
      <Form classess={styles.addProductForm}>
        <FieldInputGroup
          label={{ name: tr("productName") }}
          inputOptions={{
            type: "text",
            required: true,
          }}
        />

        <FieldInputGroup
          label={{ name: tr("purchasePrice") }}
          inputOptions={{
            type: "number",
            required: true,
          }}
        />

        <FieldInputGroup
          label={{ name: tr("wholesalePrice") }}
          inputOptions={{
            type: "number",
            required: true,
          }}
        />

        <FieldInputGroup
          label={{ name: tr("retailPrice") }}
          inputOptions={{
            type: "number",
            required: true,
          }}
        />

        <FieldSelectGroup
          label={{ name: tr("category") }}
          selectOptions={{
            id: "product-category",
            selectList: PRODUCTS_CATEGORIES(t),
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
