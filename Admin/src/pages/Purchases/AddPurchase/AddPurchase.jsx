
import {
  FieldInputGroup,
  FieldSelectGroup,
  Form,
} from "../../../Components/Form/Form";

import { useLanguage } from "../../../context/LanguageContext";
import styles from "./AddPurchase.module.css";
import FlyContainer from "../../../Components/FlyContainer/FlyContainer.jsx";
import Button from "../../../Components/Button/Button";
import {
  AiTwotoneDelete,
  AiTwotoneEdit,
} from "react-icons/ai";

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
  itemInput,
  setItemInput,
  handleAddItem,
  handleEditInvoiceItem,
  handleRemoveInvoiceItem,
  editingItemIndex,
  resetItemInput,
}) {
  const { t } = useLanguage();
  const tr = (key) => t("purchases", key);

  const selectedProduct = products.find(
    (product) =>
      String(product._id) === String(itemInput.product)
  );

  // Include the currently selected product even if inactive
  const availableProducts = products.filter(
    (product) =>
      product.isActive ||
      String(product._id) === String(itemInput.product)
  );

  const availableColors = [
    ...new Set(
      (selectedProduct?.variants || [])
        .map((variant) => variant.color)
        .filter(Boolean)
    ),
  ];

  const availableSizes = [
    ...new Set(
      (selectedProduct?.variants || [])
        .filter(
          (variant) =>
            String(variant.color) === String(itemInput.color)
        )
        .map((variant) => variant.size)
        .filter(Boolean)
    ),
  ];

  console.log("itemInput:", itemInput);
console.log("selectedProduct:", selectedProduct);
console.log("product variants:", selectedProduct?.variants);
console.log("availableColors:", availableColors);
console.log("availableSizes:", availableSizes);

  const isEditingItem = editingItemIndex !== null;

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
        {/* Invoice Number */}
        <FieldInputGroup
          label={{ name: tr("invoiceNumber") }}
          inputOptions={{
            type: "text",
            value: formPurchase.invoiceNumber ?? "",
            onChange: (e) =>
              handleChange(
                "invoiceNumber",
                e.target.value,
                setFormPurchase
              ),
          }}
        />

        {/* Invoice Date */}
        <FieldInputGroup
          label={{ name: tr("invoiceDate") }}
          inputOptions={{
            type: "date",
            value: formPurchase.invoiceDate ?? "",
            onChange: (e) =>
              handleChange(
                "invoiceDate",
                e.target.value,
                setFormPurchase
              ),
          }}
        />

        {/* Supplier */}
        <FieldSelectGroup
          label={{ name: tr("supplier") }}
          selectOptions={{
            id: "purchase-supplier",
            selectList: suppliers.map((supplier) => ({
              key: String(supplier._id),
              label: supplier.name,
            })),
            value: String(formPurchase.supplier ?? ""),
            startValue: tr("supplier"),
            onChange: (e) =>
              handleChange(
                "supplier",
                e.target.value,
                setFormPurchase
              ),
          }}
        />

        <div className={styles.purchaseItems}>
          <label>{tr("purchaseItems")}</label>

          {/* Product */}
          <FieldSelectGroup
            label={{ name: tr("product") }}
            selectOptions={{
              id: "purchase-product",
              selectList: availableProducts.map((product) => ({
                key: String(product._id),
                label: product.name,
              })),
              value: String(itemInput.product || ""),
              startValue: tr("product"),
              onChange: (e) => {
                const productId = e.target.value;

                const product = products.find(
                  (p) =>
                    String(p._id) === String(productId)
                );

                setItemInput((prev) => ({
                  ...prev,
                  product: productId,
                  color: "",
                  size: "",
                  purchasePrice:
                    product?.purchasePrice ?? "",
                }));
              },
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
              startValue: tr("color"),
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
              startValue: tr("size"),
              onChange: (e) =>
                setItemInput((prev) => ({
                  ...prev,
                  size: e.target.value,
                })),
            }}
          />

          {/* Quantity */}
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

          {/* Purchase Price */}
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

          {/* Add / Save Item */}
          <Button
            type="button"
            onClick={handleAddItem}
          >
            {isEditingItem
              ? tr("saveItemEdit")
              : tr("addItem")}
          </Button>

          {/* Cancel Editing */}
          {isEditingItem && (
            <Button
              type="button"
              onClick={resetItemInput}
            >
              {tr("cancel")}
            </Button>
          )}

          {/* Items List */}
          {itemsList.length > 0 && (
            <div className={styles.itemsList}>
              {itemsList.map((item, index) => (
                <div
                  key={
                    item._id ||
                    `${item.product}-${item.variantId}`
                  }
                  className={styles.item}
                >
                  <span>{item.productName}</span>
                  <span>{item.color}</span>
                  <span>{item.size}</span>
                  <span>{item.quantity}</span>
                  <span>{item.purchasePrice}</span>

                  <Button
                    type="button"
                    variant="edit"
                    onClick={() =>
                      handleEditInvoiceItem(item, index)
                    }
                  >
                  </Button>

                  <Button
                    type="button"
                    variant="delete"
                    onClick={() =>
                      handleRemoveInvoiceItem(index)
                    }
                  >
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <FieldInputGroup
          label={{ name: tr("notes") }}
          inputOptions={{
            type: "text",
            value: formPurchase.notes ?? "",
            onChange: (e) =>
              handleChange(
                "notes",
                e.target.value,
                setFormPurchase
              ),
          }}
        />

        {/* Submit Invoice */}
        <FieldInputGroup
          inputOptions={{
            type: "submit",
            value: isEditing
              ? tr("updatePurchase")
              : tr("addPurchase"),
          }}
        />
      </Form>
    </FlyContainer>
  );
}
