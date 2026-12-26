
import {
  FieldInputGroup,
  FieldSelectGroup,
  Form,
} from "../../../Components/Form/Form";

import { useLanguage } from "../../../context/LanguageContext";
import styles from "./AddPurchase.module.css";
import FlyContainer from "../../../Components/FlyContainer/FlyContainer.jsx";
import Button from "../../../Components/Button/Button";
import { AiTwotoneDelete } from "react-icons/ai";

export default function AddPurchase({
  isOpen,
  setIsOpen,
  formPurchase,
  setFormPurchase,
  handleSubmit,
  isEditing,
  handleChange,
  suppliers,
  products,
  itemsList,
  setItemsList,
  itemInput,
  setItemInput,
  handleAddItem,
}) {
  const { t } = useLanguage();
  const tr = (key) => t("purchases", key);

  const selectedProduct = products.find(
    (product) => product._id === itemInput.product
  );

  const availableColors = [
    ...new Set(
      (selectedProduct?.variants || []).map((variant) => variant.color)
    ),
  ];

  const availableSizes = [
    ...new Set(
      (selectedProduct?.variants || [])
        .filter((variant) => variant.color === itemInput.color)
        .map((variant) => variant.size)
    ),
  ];

  return (
    <FlyContainer
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      className={styles.addPurchase}
    >
      <Form
        classess={styles.addPurchaseForm}
        onSubmit={handleSubmit}
      >
        <FieldInputGroup
          label={{ name: tr("invoiceNumber") }}
          inputOptions={{
            type: "text",
            value: formPurchase.invoiceNumber ?? "",
            onChange: (e) =>
              handleChange("invoiceNumber", e.target.value, setFormPurchase),
          }}
        />

        <FieldInputGroup
          label={{ name: tr("invoiceDate") }}
          inputOptions={{
            type: "date",
            value: formPurchase.invoiceDate ?? "",
            onChange: (e) =>
              handleChange("invoiceDate", e.target.value, setFormPurchase),
          }}
        />

        <FieldSelectGroup
          label={{ name: tr("supplier") }}
          selectOptions={{
            id: "purchase-supplier",
            selectList: suppliers.map((supplier) => ({
              key: supplier._id,
              label: supplier.name,
            })),
            value: formPurchase.supplier ?? "",
            onChange: (e) =>
              handleChange("supplier", e.target.value, setFormPurchase),
          }}
        />

        <div className={styles.purchaseItems}>
          <label>{tr("purchaseItems")}</label>

          {/* Product */}
          <FieldSelectGroup
            label={{ name: tr("product") }}
            selectOptions={{
              id: "purchase-product",
              selectList: products
                .filter((product) => product.isActive)
                .map((product) => ({
                  key: product._id,
                  label: product.name,
                })),
              value: itemInput.product ?? "",
              onChange: (e) =>
                setItemInput({
                  product: e.target.value,
                  color: "",
                  size: "",
                  quantity: "",
                  purchasePrice:
                    products.find((p) => p._id === e.target.value)
                      ?.purchasePrice ?? "",
                }),
            }}
          />

          {/* Color */}
          <FieldSelectGroup
            label={{ name: tr("color") }}
            selectOptions={{
              id: "purchase-color",
              selectList: availableColors.map((color) => ({
                key: color,
                label: color,
              })),
              value: itemInput.color ?? "",
              onChange: (e) =>
                setItemInput((prev) => ({
                  ...prev,
                  color: e.target.value,
                  size: "",
                })),
            }}
          />

          {/* Size */}
          <FieldSelectGroup
            label={{ name: tr("size") }}
            selectOptions={{
              id: "purchase-size",
              selectList: availableSizes.map((size) => ({
                key: size,
                label: size,
              })),
              value: itemInput.size ?? "",
              onChange: (e) =>
                setItemInput((prev) => ({
                  ...prev,
                  size: e.target.value,
                })),
            }}
          />

          <FieldInputGroup
            label={{ name: tr("quantity") }}
            inputOptions={{
              type: "number",
              min: 1,
              value: itemInput.quantity ?? "",
              onChange: (e) =>
                setItemInput((prev) => ({
                  ...prev,
                  quantity: e.target.value,
                })),
            }}
          />

          <FieldInputGroup
            label={{ name: tr("purchasePrice") }}
            inputOptions={{
              type: "number",
              min: 0,
              value: itemInput.purchasePrice ?? "",
              onChange: (e) =>
                setItemInput((prev) => ({
                  ...prev,
                  purchasePrice: e.target.value,
                })),
            }}
          />

          <Button type="button" onClick={handleAddItem}>
            {tr("addItem")}
          </Button>

          {itemsList.length > 0 && (
            <div className={styles.itemsList}>
              {itemsList.map((item, index) => (
                <div key={item.variantId} className={styles.item}>
                  <span>{item.productName}</span>
                  <span>{item.color}</span>
                  <span>{item.size}</span>
                  <span>{item.quantity}</span>
                  <span>{item.purchasePrice}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setItemsList((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                  >
                    <AiTwotoneDelete size={24} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <FieldInputGroup
          label={{ name: tr("notes") }}
          inputOptions={{
            type: "text",
            value: formPurchase.notes ?? "",
            onChange: (e) =>
              handleChange("notes", e.target.value, setFormPurchase),
          }}
        />

        <FieldInputGroup
          inputOptions={{
            type: "submit",
            value: isEditing ? tr("updatePurchase") : tr("addPurchase"),
          }}
        />
      </Form>
    </FlyContainer>
  );
}
