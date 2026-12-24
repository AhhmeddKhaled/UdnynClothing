import {
  FieldInputGroup,
  FieldSelectGroup,
  Form,
} from "../../../Components/Form/Form";

import { useLanguage } from "../../../context/LanguageContext";
import styles from "./AddProduct.module.css";
import FlyContainer from "../../../Components/FlyContainer/FlyContainer.jsx";
import { useEffect, useState } from "react";
import Button from "../../../Components/Button/Button";
import { AiTwotoneDelete } from "react-icons/ai";
import { PRODUCTS_COLORS, PRODUCTS_SIZES } from "../../../services/ProductsServices";
import { useProductsLogic } from "../../../UI_Logic/ProductsLogic";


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
  PRODUCT_FACTORIES,
  handleChange,
  handleAddColor,
  handleAddSize,
  colorInput,
  setColorInput,
  colorsList,
  setColorsList,
  sizeInput,
  setSizeInput,
  sizesList,
  setSizesList,
}) {
  const { t } = useLanguage();
  const tr = (key) => t("products", key);


  return (
    <FlyContainer
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      className={styles.addProduct}
    >
      <Form
        classess={styles.addProductForm}
        onSubmit={(e) =>
          handleSubmit(e, { ...formProduct, colors: colorsList, sizes: sizesList }, setFormProduct, setIsOpen, productId, setProductId)
        }
      >
        <FieldInputGroup
          label={{ name: tr("productName") }}
          inputOptions={{
            type: "text",
            required: true,
            value: formProduct.name ?? "",
            onChange: (e) => handleChange("name", e.target.value, setFormProduct),
          }}
        />

        <FieldInputGroup
          label={{ name: tr("purchasePrice") }}
          inputOptions={{
            type: "number",
            required: true,
            value: formProduct.purchasePrice ?? "",
            onChange: (e) => handleChange("purchasePrice", e.target.value, setFormProduct),
          }}
        />

        <FieldInputGroup
          label={{ name: tr("wholesalePrice") }}
          inputOptions={{
            type: "number",
            required: true,
            value: formProduct.wholesalePrice ?? "",
            onChange: (e) => handleChange("wholesalePrice", e.target.value, setFormProduct),
          }}
        />

        <FieldInputGroup
          label={{ name: tr("retailPrice") }}
          inputOptions={{
            type: "number",
            required: true,
            value: formProduct.retailPrice ?? "",
            onChange: (e) => handleChange("retailPrice", e.target.value, setFormProduct),
          }}
        />

        <FieldSelectGroup
          label={{ name: tr("category") }}
          selectOptions={{
            id: "product-category",
            required: true,
            selectList: PRODUCTS_CATEGORIES(t),
            value: formProduct.category ?? "",
            onChange: (e) => handleChange("category", e.target.value, setFormProduct),
          }}
        />


        <FieldSelectGroup
          label={{ name: tr("factory") }}
          selectOptions={{
            id: "product-factory",
            required: true,
            selectList: PRODUCT_FACTORIES(t),
            value: formProduct.factory ?? "",
            onChange: (e) => handleChange("factory", e.target.value, setFormProduct),
          }}
        />
        <div className={styles.productColors}>
          <label>
            {tr("productColors")}
          </label>

          <div className={styles.color}>
            <FieldSelectGroup
              selectOptions={{
                id: "product-colors",
                selectList: PRODUCTS_COLORS(t),
                value: colorInput ?? "",
                onChange: (e) => {
                  const selectedColor = PRODUCTS_COLORS(t).find(
                    (item) => item.key === e.target.value
                  );

                  setColorInput(selectedColor?.label || "");
                },
              }}
            />

            <FieldInputGroup
              inputOptions={{
                type: "text",
                value: colorInput ?? "",
                onChange: (e) => setColorInput(e.target.value),
                placeholder: "Other Color",
              }}
            />


          </div>
          <Button onClick={handleAddColor}>
            Add Color
          </Button>
          {colorsList.length > 0 &&
            <div className={styles.colorsList}>
              {colorsList.map((color, index) => (
                <div key={index} className={styles.colorItem} style={{ background: `hsl(from ${color} h s l / .1)` }}>
                  <span>{color}</span>

                  <button
                    type="button"
                    className={styles.deleteColor}
                    onClick={() =>
                      setColorsList((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                  >
                    <AiTwotoneDelete size={32} />
                  </button>
                </div>
              ))}
            </div>
          }
        </div>

        <div className={styles.productSizes}>
          <label>
            {tr("productSizes")}
          </label>

          <div className={styles.size}>
            <FieldSelectGroup
              selectOptions={{
                id: "product-sizes",
                selectList: PRODUCTS_SIZES,
                value: sizeInput ?? "",
                onChange: (e) => setSizeInput(e.target.value),
              }}
            />

            <FieldInputGroup
              inputOptions={{
                type: "text",
                value: sizeInput,
                onChange: (e) => setSizeInput(e.target.value),
                placeholder: "Other Size",
              }}
            />


          </div>
          <Button onClick={handleAddSize}>
            Add Size
          </Button>

          {sizesList.length > 0 &&
            <div className={styles.sizesList}>
              {sizesList.map((size, index) => (
                <div key={index} className={styles.sizeItem}>
                  <span>{size}</span>

                  <button
                    type="button"
                    className={styles.deleteSize}
                    onClick={() =>
                      setSizesList((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                  >
                    <AiTwotoneDelete size={32} />
                  </button>
                </div>
              ))}
            </div>
          }
        </div>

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