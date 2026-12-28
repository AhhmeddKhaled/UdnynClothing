
import styles from "./AddOrder.module.css";
import "./RealImagePicker.css";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  HiOutlinePlus,
  HiOutlineArrowLeft,
} from "react-icons/hi";

import { useLanguage } from "../../../context/LanguageContext";
import { useOrdersLogic } from "../../../UI_Logic/OrdersLogic.jsx";

import { useToast } from "../../../Components/Toast/Usetoast";
import Toast from "../../../Components/Toast/Toast";

import RealImagePicker from "./RealImagePicker.jsx";
import ContentHeader from "../../../Components/ContentHeader/ContentHeader.jsx";
import Button from "../../../Components/Button/Button";
import Tabs from "../../../Components/Tabs/Tabs.jsx";

import {
  Form,
  FieldInputGroup,
  FieldSelectGroup,
  Textarea,
} from "../../../Components/Form/Form";

import Row from "../../../Components/Grid/Row";
import Container from "../../../Components/Grid/Container";

import {
  PAYMENT_METHODS,
  PRICE_TYPES_LIST,
} from "../../../services/OrdersServices";

// Product image
const ProductImage = ({
  imagePath,
  name,
  noImageText,
}) => {
  if (!imagePath) {
    return (
      <span className={styles["product-image-placeholder"]}>
        {noImageText}
      </span>
    );
  }

  return (
    <img
      src={imagePath}
      alt={name || ""}
      loading="lazy"
    />
  );
};

export default function AddOrder() {
  const { t } = useLanguage();
  const { toast, showToast, hideToast } = useToast();

  const logic = useOrdersLogic();
  const navigate = useNavigate();

  const {
    products = [],
    productsLoading,
    productsError,
    governorates = [],
    addingOrder,

    form,
    updateFormField,
    formError,

    filteredProducts,
    selectedProduct,
    selectedVariant,

    estimatedSubtotal,
    validShippingCost,
    estimatedTotal,

    handleAddItem,
    changeItemQuantity,
    removeItem,
    setItemRealImage,
    submitNewOrder,

    formatMoney,
    getProductPrice,
    getStockForProduct,

    setUnitPrice,

    selectValid,
    textValid,
    phoneValid,
    handleShowPassword,
    showPassword,
    handleChange,

    applyGovernorate,

    feedBack,
  } = logic;

  const [showProductResults, setShowProductResults] = useState(false);

  // Show feedback returned from OrdersLogic
  useEffect(() => {
    if (!feedBack?.message) return;

    showToast(feedBack.message, feedBack.status, {
      title: t("toast", feedBack.status),
    });
  }, [feedBack, showToast, t]);

  // Focus and scroll to the field returned by backend
  useEffect(() => {
    if (!feedBack?.field) return;

    const timeoutId = window.setTimeout(() => {
      let element = document.getElementById(feedBack.field);

      // If the exact quantity field was not found,
      // try to locate it using the variant ID.
      if (!element && feedBack.variantId) {
        element = document.querySelector(
          `[data-variant-id="${CSS.escape(
            String(feedBack.variantId),
          )}"]`,
        );
      }

      // Fallback to the first available quantity field.
      if (!element && feedBack.field.startsWith("ao-quantity")) {
        element =
          document.getElementById("ao-quantity") ||
          document.querySelector("[data-order-item-quantity]");
      }

      if (!element) return;

      // If the selected element is a wrapper,
      // find its actual input/select/textarea.
      const focusElement =
        element.matches("input, select, textarea, button")
          ? element
          : element.querySelector(
              "input, select, textarea, button",
            );

      const target = focusElement || element;

      target.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      target.focus({
        preventScroll: true,
      });
    }, 200);

    return () => window.clearTimeout(timeoutId);
  }, [feedBack]);

  // Select product and reset its previous variant
  const selectProduct = (product) => {
    updateFormField("productId", String(product._id));
    updateFormField("productSearch", product.name || "");

    updateFormField("variantId", "");
    updateFormField("color", "");
    updateFormField("size", "");

    setShowProductResults(false);
  };

  // All available colors, regardless of stock
  const availableColors = [
    ...new Set(
      (selectedProduct?.variants || [])
        .map((variant) => variant.color)
        .filter(Boolean),
    ),
  ].map((color) => ({
    key: color,
    label: color,
  }));

  // All variants matching selected color
  const availableVariants = (selectedProduct?.variants || [])
    .filter((variant) => variant.color === form.color)
    .map((variant) => ({
      key: variant._id,
      label: `${variant.size} (${t(
        "addOrder",
        "stock",
      )}: ${getStockForProduct(variant)})`,
    }));

  // Select color
  const handleColorChange = (color) => {
    updateFormField("color", color);
    updateFormField("size", "");
    updateFormField("variantId", "");
  };

  // Select size / variant
  const handleSizeChange = (variantId) => {
    const variant = selectedProduct?.variants?.find(
      (item) => String(item._id) === String(variantId),
    );

    if (!variant) return;

    updateFormField("variantId", variant._id);
    updateFormField("size", variant.size);
  };

  // Reset form after creating order
  const resetPage = () => {
    setShowProductResults(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const ok = await submitNewOrder(event);

    if (ok === false) return;

    // Success toast is handled by feedBack from OrdersLogic.
    resetPage();
  };

  return (
    <section className={styles["add-order-page"]}>
      <ContentHeader
        title={t("addOrder", "pageTitle")}
        subTitle={t("addOrder", "pageSubtitle")}
        action={
          <Button
            variant="text"
            onClick={() => navigate("/orders")}
          >
            <HiOutlineArrowLeft />
            {t("addOrder", "backToOrders")}
          </Button>
        }
      />

      <Tabs
        tabs={PRICE_TYPES_LIST(t)}
        setValue={setUnitPrice}
      />

      <Form onSubmit={handleSubmit} width="full">
        <div className={styles["orders-modal-content"]}>

          {/* Customer Details */}
          <Container classess={styles.container}>
            <Row classess={styles.containerHeader}>
              <h3 className={styles["orders-detail-title"]}>
                {t("addOrder", "customerDetails")}
              </h3>
            </Row>

            <Row classess={styles.customerDetails}>
              <Row classess={styles.ordersFormGrid}>
                <div>
                  <FieldInputGroup
                    label={{
                      name: t("addOrder", "customerName"),
                    }}
                    inputOptions={{
                      type: "text",
                      value: form.customerName,
                      disabled: addingOrder,
                      id: "ao-name",
                      placeholder: t(
                        "addOrder",
                        "customerNamePlaceholder",
                      ),
                      onChange: (e) =>
                        updateFormField(
                          "customerName",
                          e.target.value,
                          "text",
                        ),
                    }}
                    valid={textValid}
                  />
                </div>

                <div>
                  <FieldInputGroup
                    label={{
                      name: t("addOrder", "customerPhone"),
                    }}
                    inputOptions={{
                      type: "tel",
                      value: form.customerPhone,
                      disabled: addingOrder,
                      id: "ao-phone",
                      placeholder: "01xxxxxxxxx",
                      onChange: (e) =>
                        updateFormField(
                          "customerPhone",
                          e.target.value,
                          "tel",
                        ),
                    }}
                    handleShowPassword={handleShowPassword}
                    showPassword={showPassword}
                    valid={phoneValid}
                  />
                </div>
              </Row>
            </Row>
          </Container>

          {/* Products */}
          <Container
            classess={`${styles.container} ${styles.products}`}
          >
            <Row classess={styles.containerHeader}>
              <h3 className={styles["orders-detail-title"]}>
                {t("addOrder", "products")}
              </h3>
            </Row>

            <Row classess={styles.productsDetailsInputs}>
              {productsLoading && (
                <p>{t("addOrder", "loadingProducts")}</p>
              )}

              {productsError && (
                <p role="alert">{productsError}</p>
              )}

              {products.length === 0 && (
                <p>{t("addOrder", "noProductsAvailable")}</p>
              )}

              {/* Product Search */}
              <FieldInputGroup
                label={{
                  name: t("addOrder", "searchProducts"),
                }}
                inputOptions={{
                  id: "add-order-product-search",
                  type: "search",
                  value: form.productSearch,
                  placeholder: t(
                    "addOrder",
                    "searchProductsPlaceholder",
                  ),
                  disabled: addingOrder,
                  onFocus: () => setShowProductResults(true),
                  onChange: (e) => {
                    updateFormField(
                      "productSearch",
                      e.target.value,
                      "search",
                    );

                    updateFormField("productId", "");
                    updateFormField("variantId", "");
                    updateFormField("color", "");
                    updateFormField("size", "");

                    setShowProductResults(true);
                  },
                }}
                handleChange={handleChange}
                classess={styles.search}
              />

              {/* Product Results */}
              {showProductResults && (
                <div className={styles["orders-product-results"]}>
                  {filteredProducts().length > 0 ? (
                    filteredProducts().map((product) => {
                      const variants = product.variants || [];

                      const totalStock = variants.reduce(
                        (total, variant) =>
                          total + getStockForProduct(variant),
                        0,
                      );

                      return (
                        <button
                          type="button"
                          key={product._id}
                          className={styles["orders-product-result"]}
                          disabled={
                            addingOrder ||
                            !Array.isArray(product.variants) ||
                            product.variants.length === 0
                          }
                          onClick={() => selectProduct(product)}
                        >
                          <span className={styles["product-info"]}>
                            <ProductImage
                              imagePath={product.imagePath}
                              name={product.name}
                              itemId={product._id}
                              noImageText={t(
                                "addOrder",
                                "noImage",
                              )}
                            />

                            <span className={styles["product-text"]}>
                              <strong>{product.name}</strong>

                              <small>
                                {formatMoney(
                                  getProductPrice(
                                    product,
                                    "retail",
                                  ),
                                )}
                              </small>
                            </span>
                          </span>

                          <div
                            className={styles["product-stock"]}
                          >
                            {totalStock > 0 ? (
                              <span className={styles.stock}>
                                {totalStock}
                              </span>
                            ) : (
                              <span className={styles.outStock}>
                                0
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <p
                      className={
                        styles["orders-product-search-empty"]
                      }
                    >
                      {t("addOrder", "noMatchingProducts")}
                    </p>
                  )}
                </div>
              )}

              {/* Selected Product Variants */}
              {selectedProduct && (
                <div className={styles.ordersFormGrid}>
                  <FieldSelectGroup
                    label={{
                      name: t("addOrder", "color"),
                    }}
                    selectOptions={{
                      value: form.color || "",
                      onChange: (e) =>
                        handleColorChange(e.target.value),
                      selectList: availableColors,
                      startValue: t(
                        "addOrder",
                        "selectColor",
                      ),
                      fieldType: "select",
                    }}
                  />

                  <FieldSelectGroup
                    label={{
                      name: t("addOrder", "size"),
                    }}
                    selectOptions={{
                      value: form.variantId || "",
                      onChange: (e) =>
                        handleSizeChange(e.target.value),
                      selectList: availableVariants,
                      startValue: t(
                        "addOrder",
                        "selectSize",
                      ),
                      fieldType: "select",
                    }}
                  />

                  {selectedVariant && (
                    <p>
                      {t("addOrder", "availableStock")}:{" "}
                      {getStockForProduct(selectedVariant)}
                    </p>
                  )}
                </div>
              )}

              {/* Quantity */}
              <FieldInputGroup
                label={{
                  name: t("addOrder", "quantity"),
                }}
                inputOptions={{
                  id: "ao-quantity",
                  type: "number",
                  value: form.quantity,
                  disabled: addingOrder,
                  min: 1,
                  step: 1,
                  onChange: (e) =>
                    updateFormField(
                      "quantity",
                      e.target.value,
                      "number",
                    ),
                }}
                classess={styles.quantity}
              />

              <Row classess={styles.addproduct}>
                <Button
                  type="button"
                  classess={styles.ordersDetailsButton}
                  onClick={handleAddItem}
                  disabled={
                    addingOrder ||
                    !form.productId ||
                    !form.variantId ||
                    !Number.isInteger(Number(form.quantity)) ||
                    Number(form.quantity) < 1
                  }
                >
                  <HiOutlinePlus aria-hidden="true" />
                  {t("addOrder", "addProduct")}
                </Button>
              </Row>
            </Row>

            {/* Selected Products */}
            {form.items.length > 0 && (
              <>
                <h3 className={styles["orders-detail-title"]}>
                  {t("addOrder", "selectedProducts")} (
                  {form.items.length})
                </h3>

                <div className={styles["orders-detail-items"]}>
                  {form.items.map((item) => {
                    const qty = Number(item.quantity);
                    const max = Number(item.availableStock);

                    return (
                      <div
                        className={styles["orders-detail-item"]}
                        key={item.variantId}
                      >
                        <div className={styles["selected-product"]}>
                          <ProductImage
                            imagePath={item.imagePath}
                            name={item.name}
                            itemId={item.variantId}
                            noImageText={t(
                              "addOrder",
                              "noImage",
                            )}
                          />

                          <div
                            className={
                              styles["selected-product-details"]
                            }
                          >
                            <strong className={styles.title}>
                              {item.name}
                            </strong>

                            <span>
                              {t("addOrder", "color")}:{" "}
                              {item.color}
                            </span>

                            <span>
                              {t("addOrder", "size")}:{" "}
                              {item.size}
                            </span>

                            <span>
                              {t("addOrder", "unitPrice")}:{" "}
                              {formatMoney(item.unitPrice)}
                            </span>

                            <div className={styles["ao-stepper"]}>
                              <button
                                type="button"
                                aria-label={t(
                                  "addOrder",
                                  "decreaseQuantity",
                                )}
                                disabled={addingOrder || qty <= 1}
                                onClick={() =>
                                  changeItemQuantity(
                                    item.variantId,
                                    String(qty - 1),
                                  )
                                }
                              >
                                −
                              </button>

                              <input
                                id={`ao-quantity-${item.variantId}`}
                                data-variant-id={item.variantId}
                                data-order-item-quantity="true"
                                type="number"
                                inputMode="numeric"
                                aria-label={t(
                                  "addOrder",
                                  "quantity",
                                )}
                                min="1"
                                max={max}
                                step="1"
                                value={item.quantity}
                                disabled={addingOrder}
                                onChange={(event) =>
                                  changeItemQuantity(
                                    item.variantId,
                                    event.target.value,
                                  )
                                }
                              />

                              <button
                                type="button"
                                aria-label={t(
                                  "addOrder",
                                  "increaseQuantity",
                                )}
                                disabled={
                                  addingOrder || qty >= max
                                }
                                onClick={() =>
                                  changeItemQuantity(
                                    item.variantId,
                                    String(qty + 1),
                                  )
                                }
                              >
                                +
                              </button>
                            </div>

                            {qty >= max && (
                              <small
                                className={styles["ao-field-msg"]}
                              >
                                {t(
                                  "addOrder",
                                  "maximumStockReached",
                                )}{" "}
                                ({max}).
                              </small>
                            )}
                          </div>
                        </div>

                        {/* Actual Product Photo */}
                        <RealImagePicker
                          file={item.realImageFile || null}
                          onChange={(file) =>
                            setItemRealImage(
                              item.variantId,
                              file,
                            )
                          }
                          disabled={addingOrder}
                        />

                        <div
                          className={
                            styles["ao-selected-product-actions"]
                          }
                        >
                          <strong>
                            {formatMoney(
                              Number(item.unitPrice) * qty,
                            )}
                          </strong>

                          <button
                            type="button"
                            className={
                              styles["orders-details-button"]
                            }
                            disabled={addingOrder}
                            onClick={() =>
                              removeItem(item.variantId)
                            }
                          >
                            {t("addOrder", "remove")}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </Container>

          {/* Delivery Details */}
          <Container
            classess={`${styles.container} ${styles.delivery}`}
          >
            <Row classess={styles.containerHeader}>
              <h3 className={styles["orders-detail-title"]}>
                {t("addOrder", "deliveryDetails")}
              </h3>
            </Row>

            <Row classess={styles.governorate}>
              <FieldSelectGroup
                label={{
                  name: t("addOrder", "governorate"),
                }}
                selectOptions={{
                  id: "ao-governorate",
                  value: form.governorate,
                  onChange: (e) => {
                    applyGovernorate(e.target.value);
                  },
                  selectList: governorates,
                  startValue: t(
                    "addOrder",
                    "selectGovernorate",
                  ),
                  fieldType: "select",
                  valid: selectValid,
                }}
              />
            </Row>

            <Row>
              <Textarea
                label={{
                  name: t("addOrder", "shippingAddress"),
                }}
                textAreaOptions={{
                  value: form.shippingAddress,
                  onChange: (e) =>
                    updateFormField(
                      "shippingAddress",
                      e.target.value,
                    ),
                  disabled: addingOrder,
                  placeholder: t(
                    "addOrder",
                    "shippingAddressPlaceholder",
                  ),
                  id: "ao-address",
                }}
              />
            </Row>

            <Row classess={styles.ShippingCost}>
              <FieldInputGroup
                label={{
                  name: t("addOrder", "shippingCost"),
                }}
                inputOptions={{
                  id: "ao-shipping",
                  type: "number",
                  value: form.shippingCost,
                  disabled: addingOrder,
                  onChange: (e) =>
                    updateFormField(
                      "shippingCost",
                      e.target.value,
                      "number",
                    ),
                }}
              />
            </Row>

            <Row>
              <Textarea
                label={{
                  name: t("addOrder", "customerNotes"),
                }}
                textAreaOptions={{
                  value: form.customerNote,
                  onChange: (e) =>
                    updateFormField(
                      "customerNote",
                      e.target.value,
                    ),
                  disabled: addingOrder,
                  placeholder: t(
                    "addOrder",
                    "customerNotesPlaceholder",
                  ),
                  id: "note",
                }}
              />
            </Row>
          </Container>

          {/* Payment Method */}
          <Container classess={styles.container}>
            <Row classess={styles.containerHeader}>
              <h3 className={styles["orders-detail-title"]}>
                {t("addOrder", "paymentDetails")}
              </h3>
            </Row>

            <Row>
              <FieldSelectGroup
                label={{
                  name: t("addOrder", "paymentMethod"),
                }}
                selectOptions={{
                  id: "ao-payment-method",
                  value: form.paymentMethod || "cash",
                  onChange: (e) =>
                    updateFormField(
                      "paymentMethod",
                      e.target.value,
                      "select",
                    ),
                  selectList: PAYMENT_METHODS(t).map(
                    (method) => ({
                      value: method.value,
                      label: method.label,
                    }),
                  ),
                  startValue: t(
                    "addOrder",
                    "selectPaymentMethod",
                  ),
                  fieldType: "select",
                }}
              />
            </Row>
          </Container>

          {/* Order Summary */}
          <Container classess={styles.container}>
            <Row classess={styles.containerHeader}>
              <h3 className={styles["orders-detail-title"]}>
                {t("addOrder", "orderSummary")}
              </h3>
            </Row>

            <div className={styles["orders-detail-total"]}>
              <span>
                {t("addOrder", "productsSubtotal")}
              </span>
              <strong>
                {formatMoney(estimatedSubtotal)}
              </strong>
            </div>

            <div className={styles["orders-detail-total"]}>
              <span>{t("addOrder", "shipping")}</span>
              <strong>
                {formatMoney(validShippingCost)}
              </strong>
            </div>

            <div className={styles["orders-detail-total"]}>
              <span>{t("addOrder", "grandTotal")}</span>
              <strong>
                {formatMoney(estimatedTotal)}
              </strong>
            </div>
          </Container>

        </div>

        {/* Footer */}
        <footer
          className={
            styles["orders-modal-footer"] +
            " " +
            styles["add-order-bar"]
          }
        >
          <div className={styles["add-order-bar-total"]}>
            <span>{t("addOrder", "total")}</span>
            <strong>{formatMoney(estimatedTotal)}</strong>
          </div>

          <Button
            type="button"
            variant="text"
            onClick={() => navigate("/orders")}
            disabled={addingOrder}
          >
            {t("addOrder", "cancel")}
          </Button>

          <Button
            type="submit"
            disabled={
              addingOrder ||
              productsLoading ||
              Boolean(productsError) ||
              form.items.length === 0
            }
          >
            {addingOrder
              ? t("addOrder", "creatingOrder")
              : t("addOrder", "saveOrder")}
          </Button>
        </footer>
      </Form>

      {toast && (
        <Toast
          key={toast.id}
          {...toast}
          message={toast.message}
          status={toast.status}
          title={toast.title}
          onClose={hideToast}
          closeLabel={t("toast", "close")}
        />
      )}
    </section>
  );
}
