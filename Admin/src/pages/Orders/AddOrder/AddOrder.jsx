import styles from "./AddOrder.module.css";
import "./RealImagePicker.css";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  HiOutlinePlus,
  HiOutlineArrowLeft,
  HiOutlineClipboard,
} from "react-icons/hi";

import { useLanguage } from "../../../context/LanguageContext";

import {
  normalizePhone,
  isValidPhone,
  parseCustomerMessage,
} from "./Parsecustomermessage.js";

import {
  findGovernorateOption,
  getShippingFeeFor,
} from "./Governorates.js";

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

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/orders`;

function getProductImageUrl(imagePath) {
  if (!imagePath) return "";

  const path = String(imagePath).trim();

  if (/^(https?:\/\/|data:|blob:)/i.test(path)) {
    return path;
  }

  return `${API_BASE_URL}/${path.replace(/^\/+/, "")}`;
}

function ProductImage({ imagePath, name, itemId, noImageText }) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = getProductImageUrl(imagePath);

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  if (!imageUrl || imageFailed) {
    return (
      <span
        className={
          styles["ao-product-image"] +
          " " +
          styles["ao-product-image-empty"]
        }
      >
        {noImageText}
      </span>
    );
  }

  return (
    <img
      className={styles["ao-product-image"]}
      src={imageUrl}
      alt={name || `Item ${itemId || ""}`}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

export default function AddOrder() {
  const { t } = useLanguage();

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

    feedBack,
  } = logic;

  const [showProductResults, setShowProductResults] = useState(false);
  const [rawMessage, setRawMessage] = useState("");
  const [autofill, setAutofill] = useState({});
  const [parseInfo, setParseInfo] = useState(null);

  const pasteRef = useRef(null);

  const { toast, showToast, hideToast } = useToast();

  // Unified toast notification
  const notifyToast = (message, status = "success") => {
    showToast(message, status, {
      title: t("toast", status),
    });
  };

  // Show feedback returned from OrdersLogic
  useEffect(() => {
    if (!feedBack?.message) return;

    showToast(feedBack.message, feedBack.status, {
      title: t("toast", feedBack.status),
    });
  }, [feedBack, showToast, t]);

  const priceTypes = [
    t("addOrder", "retail"),
    t("addOrder", "wholesale"),
    t("addOrder", "offer"),
  ];

  const paymentMethods = [
    { value: "cash", label: t("addOrder", "cash") },
    { value: "cod", label: t("addOrder", "cod") },
    { value: "credit", label: t("addOrder", "credit") },
    {
      value: "bank_transfer",
      label: t("addOrder", "bankTransfer"),
    },
    {
      value: "vodafone_cash",
      label: t("addOrder", "vodafoneCash"),
    },
    { value: "wallet", label: t("addOrder", "wallet") },
    { value: "card", label: t("addOrder", "card") },
    { value: "other", label: t("addOrder", "other") },
  ];

  const getFee = (governorate) =>
    logic.getShippingFee?.(governorate) ??
    getShippingFeeFor(governorate);

  const clearMark = (field) =>
    setAutofill((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );

  const applyGovernorate = (governorate) => {
    updateFormField("governorate", governorate, "select");

    const fee = governorate ? getFee(governorate) : null;

    if (fee !== null && fee !== undefined) {
      updateFormField("shippingCost", String(fee));
    }
  };

  // Customer message extraction
  const runExtraction = (text) => {
    const raw = String(text ?? rawMessage).trim();

    if (!raw) return;

    const r = parseCustomerMessage(raw);
    const marks = {};
    const missing = [];

    const fill = (field, value, label) => {
      if (value) {
        updateFormField(field, value);
        marks[field] = "auto";
      } else if (!String(form[field] ?? "").trim()) {
        marks[field] = "review";
        missing.push(label);
      }
    };

    fill(
      "customerName",
      r.name,
      t("addOrder", "customerName"),
    );

    fill(
      "customerPhone",
      r.phones[0],
      t("addOrder", "customerPhone"),
    );

    fill(
      "shippingAddress",
      r.address,
      t("addOrder", "shippingAddress"),
    );

    const option = findGovernorateOption(
      r.govIndex,
      governorates,
    );

    if (option) {
      applyGovernorate(option);
      marks.governorate = "auto";
    } else if (!form.governorate) {
      marks.governorate = "review";
      missing.push(t("addOrder", "governorate"));
    }

    const noteParts = [];

    if (r.notes) {
      noteParts.push(r.notes);
    }

    if (r.phones[1]) {
      noteParts.push(
        `${t("addOrder", "secondPhone")}: ${r.phones[1]}`,
      );
    }

    if (noteParts.length) {
      updateFormField("customerNote", noteParts.join(" | "));
      marks.customerNote = "auto";
    }

    const multipleNames = r.warnings.includes("multiple-names");

    if (multipleNames) {
      marks.customerName = "review";
    }

    setAutofill(marks);

    setParseInfo({
      statedTotal: r.statedTotal,
      hints: r.hints,
      missing,
      multipleNames,
    });

    if (missing.length || multipleNames) {
      notifyToast(
        t("addOrder", "extractionWarning"),
        "warning",
      );
    } else {
      notifyToast(t("addOrder", "extractionSuccess"));
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();

      setRawMessage(text);
      runExtraction(text);
    } catch {
      pasteRef.current?.focus();

      notifyToast(
        t("addOrder", "pasteManually"),
        "warning",
      );
    }
  };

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
      label: `${variant.size} (${t("addOrder", "stock")}: ${getStockForProduct(variant)})`,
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
    setRawMessage("");
    setAutofill({});
    setParseInfo(null);
    setShowProductResults(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    pasteRef.current?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const fail = (id, message) => {
      notifyToast(message, "error");
      document.getElementById(id)?.focus();
    };

    if (!form.customerName?.trim()) {
      return fail(
        "ao-name",
        t("addOrder", "enterCustomerName"),
      );
    }

    if (!isValidPhone(form.customerPhone)) {
      return fail(
        "ao-phone",
        t("addOrder", "invalidPhone"),
      );
    }

    if (!form.items?.length) {
      return fail(
        "add-order-product-search",
        t("addOrder", "addAtLeastOneProduct"),
      );
    }

    if (!form.governorate) {
      return fail(
        "ao-governorate",
        t("addOrder", "selectGovernorate"),
      );
    }

    if (!form.shippingAddress?.trim()) {
      return fail(
        "ao-address",
        t("addOrder", "enterShippingAddress"),
      );
    }

    if (
      form.shippingCost === "" ||
      !Number.isFinite(Number(form.shippingCost)) ||
      Number(form.shippingCost) < 0
    ) {
      return fail(
        "ao-shipping",
        t("addOrder", "invalidShippingCost"),
      );
    }

    const invalidItem = form.items.some(
      (item) =>
        !item.productId ||
        !item.variantId ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        Number(item.quantity) > Number(item.availableStock),
    );

    if (invalidItem) {
      notifyToast(
        t("addOrder", "checkQuantities"),
        "error",
      );

      return;
    }

    const ok = await submitNewOrder(event);

    if (ok === false) return;

    // Success toast is handled by feedBack from OrdersLogic.
    resetPage();
  };

  const totalDiff =
    parseInfo?.statedTotal != null && form.items.length > 0
      ? parseInfo.statedTotal - Number(estimatedTotal)
      : null;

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

      <Tabs tabs={priceTypes} setValue={setUnitPrice} />

      <Form onSubmit={handleSubmit} width="full">
        <div className={styles["orders-modal-content"]}>
          {/* Customer Message */}
          <Container classess={styles.container}>
            <Row classess={styles.containerHeader}>
              <h3 className={styles["orders-detail-title"]}>
                {t("addOrder", "customerMessage")}
              </h3>
            </Row>

            <Row classess={styles.customerMessage}>
              <div className={styles["ao-paste"]}>
                <textarea
                  ref={pasteRef}
                  rows="4"
                  value={rawMessage}
                  onChange={(event) =>
                    setRawMessage(event.target.value)
                  }
                  onPaste={(event) => {
                    event.preventDefault();

                    const text =
                      event.clipboardData.getData("text");

                    setRawMessage(text);
                    runExtraction(text);
                  }}
                  disabled={addingOrder}
                  aria-label={t("addOrder", "customerMessage")}
                  placeholder={t("addOrder", "pastePlaceholder")}
                />

                <div className={styles["ao-paste-actions"]}>
                  <button
                    type="button"
                    className={styles["orders-details-button"]}
                    onClick={pasteFromClipboard}
                    disabled={addingOrder}
                  >
                    <HiOutlineClipboard aria-hidden="true" />
                    {t("addOrder", "paste")}
                  </button>

                  <button
                    type="button"
                    className={styles["orders-details-button"]}
                    onClick={() => runExtraction()}
                    disabled={addingOrder || !rawMessage.trim()}
                  >
                    {t("addOrder", "extractDetails")}
                  </button>
                </div>

                {parseInfo && (
                  <div className={styles["ao-paste-notes"]}>
                    {parseInfo.missing.length > 0 ? (
                      <p
                        className={
                          styles["ao-paste-note"] +
                          " " +
                          styles["is-warning"]
                        }
                      >
                        {t("addOrder", "couldNotFind")}{" "}
                        {parseInfo.missing.join(", ")}.{" "}
                        {t("addOrder", "fillHighlightedFields")}
                      </p>
                    ) : (
                      <p
                        className={
                          styles["ao-paste-note"] +
                          " " +
                          styles["is-ok"]
                        }
                      >
                        {t("addOrder", "reviewExtractedDetails")}
                      </p>
                    )}

                    {parseInfo.multipleNames && (
                      <p
                        className={
                          styles["ao-paste-note"] +
                          " " +
                          styles["is-warning"]
                        }
                      >
                        {t("addOrder", "multipleNamesWarning")}
                      </p>
                    )}

                    {parseInfo.hints.length > 0 && (
                      <div className={styles["ao-hints"]}>
                        <span>
                          {t("addOrder", "mentionedInMessage")}
                        </span>

                        {parseInfo.hints.map((hint) => (
                          <em key={hint}>{hint}</em>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Row>

            {/* Customer Details */}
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
                      required: true,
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
                      required: true,
                      disabled: addingOrder,
                      id: "ao-phone",
                      placeholder: "01xxxxxxxxx",
                      onChange: (e) =>
                        updateFormField(
                          "customerPhone",
                          normalizePhone(e.target.value),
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
                          <span className={styles["ao-product-info"]}>
                            <ProductImage
                              imagePath={product.imagePath}
                              name={product.name}
                              itemId={product._id}
                              noImageText={t(
                                "addOrder",
                                "noImage",
                              )}
                            />

                            <span className={styles["ao-product-text"]}>
                              <strong>{product.name}</strong>

                              <small>
                                {formatMoney(
                                  getProductPrice(product, "retail"),
                                )}
                              </small>
                            </span>
                          </span>

                          <small
                            className={styles["ao-product-stock"]}
                          >
                            {totalStock > 0
                              ? `${t("addOrder", "stock")}: ${totalStock}`
                              : t("addOrder", "outOfStock")}
                          </small>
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
                  type: "number",
                  value: form.quantity,
                  required: true,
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
                                required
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
                    clearMark("governorate");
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
                  required: true,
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
                  required: true,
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
                  value: form.paymentMethod || "cash",
                  onChange: (e) =>
                    updateFormField(
                      "paymentMethod",
                      e.target.value,
                      "select",
                    ),
                  selectList: paymentMethods.map(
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

          {/* Compare Extracted Total */}
          {totalDiff !== null &&
            (totalDiff === 0 ? (
              <p
                className={
                  styles["ao-chip"] + " " + styles["is-ok"]
                }
              >
                ✓ {t("addOrder", "matchesMessageTotal")} (
                {formatMoney(parseInfo.statedTotal)})
              </p>
            ) : (
              <p
                className={
                  styles["ao-chip"] +
                  " " +
                  styles["is-warning"]
                }
              >
                ⚠ {t("addOrder", "messageTotalIs")}{" "}
                {formatMoney(parseInfo.statedTotal)}{" "}
                {t("addOrder", "butOrderTotalIs")}{" "}
                {formatMoney(estimatedTotal)} (
                {t("addOrder", "difference")}:{" "}
                {formatMoney(Math.abs(totalDiff))}).{" "}
                {t("addOrder", "checkProductsAndShipping")}
              </p>
            ))}

          {formError && (
            <p
              className={styles["orders-form-error"]}
              role="alert"
            >
              {formError}
            </p>
          )}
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