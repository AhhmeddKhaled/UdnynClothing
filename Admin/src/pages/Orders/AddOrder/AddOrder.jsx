
import styles from "./AddOrder.module.css";
import "./RealImagePicker.css";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  HiOutlinePlus,
  HiOutlineArrowLeft,
  HiOutlineClipboard,
} from "react-icons/hi";

// Language
import { useLanguage } from "../../../context/LanguageContext";

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api/orders`;

// Services
import {
  parseCustomerMessage,
  normalizePhone,
  isValidPhone,
} from "./parseCustomerMessage.js";

import {
  findGovernorateOption,
  getShippingFeeFor,
} from "./governorates.js";

import { useOrdersLogic } from "../../../UI_Logic/OrdersLogic.jsx";
import { PriceTypesList } from "../../../services/OrdersServices.js";

// Components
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

// Build the product image URL.
function getProductImageUrl(imagePath) {
  if (!imagePath) return "";

  const path = String(imagePath).trim();

  if (/^(https?:\/\/|data:|blob:)/i.test(path)) {
    return path;
  }

  return `${API_BASE_URL}/${path.replace(/^\/+/, "")}`;
}

// Display the catalog image independently of the actual order photo.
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
      alt={name || `Item ${itemId}`}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

// Success and error notifications.
function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = (message, type = "success") => {
    clearTimeout(timer.current);

    setToast({
      message,
      type,
      id: Date.now(),
    });

    timer.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  return { toast, showToast };
}

export default function AddOrder() {
  const { t } = useLanguage();

  const logic = useOrdersLogic();
  const navigate = useNavigate();

  const priceTypes = [
  t("addOrder", "retail"),
  t("addOrder", "wholesale"),
  t("addOrder", "offer"),
];

  const {
    products = [],
    productsLoading,
    productsError,
    governorates = [],
    addingOrder,
    form,
    updateFormField,
    formError,
    filteredProducts = [],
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
  } = logic;

  const [showProductResults, setShowProductResults] = useState(false);
  const [rawMessage, setRawMessage] = useState("");
  const [autofill, setAutofill] = useState({});
  const [parseInfo, setParseInfo] = useState(null);
  const [pendingScan, setPendingScan] = useState(null);

  const pasteRef = useRef(null);

  const { toast, showToast } = useToast();

  const getFee = (governorate) =>
    logic.getShippingFee?.(governorate) ??
    getShippingFeeFor(governorate);

  const clearMark = (field) =>
    setAutofill((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );

  const applyGovernorate = (governorate) => {
    updateFormField("governorate", governorate, "select");

    const fee = governorate ? getFee(governorate) : null;

    if (fee !== null && fee !== undefined) {
      updateFormField("shippingCost", String(fee));
    }
  };

  // Extract customer information from pasted message.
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
      t("addOrder", "customerName")
    );

    fill(
      "customerPhone",
      r.phones[0],
      t("addOrder", "customerPhone")
    );

    fill(
      "shippingAddress",
      r.address,
      t("addOrder", "shippingAddress")
    );

    const option = findGovernorateOption(r.govIndex, governorates);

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
        `${t("addOrder", "secondPhone")}: ${r.phones[1]}`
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
      showToast(
        t("addOrder", "extractionWarning"),
        "warning"
      );
    } else {
      showToast(t("addOrder", "extractionSuccess"));
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();

      setRawMessage(text);
      runExtraction(text);
    } catch {
      pasteRef.current?.focus();

      showToast(
        t("addOrder", "pasteManually"),
        "warning"
      );
    }
  };

  useEffect(() => {
    if (!pendingScan) return;

    if (
      form.productId === pendingScan &&
      String(form.quantity) === "1"
    ) {
      handleAddItem?.({ preventDefault() { } });
      updateFormField("productSearch", "");
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingScan, form.productId, form.quantity]);

  const resetPage = () => {
    if (typeof logic.resetForm === "function") {
      logic.resetForm();
    } else {
      [
        "customerName",
        "customerPhone",
        "governorate",
        "shippingAddress",
        "shippingCost",
        "customerNote",
        "productSearch",
        "productId",
      ].forEach((field) => {
        updateFormField(field, "");
      });

      updateFormField("quantity", "1");

      form.items.forEach((item) => {
        removeItem(item.itemId);
      });
    }

    setRawMessage("");
    setAutofill({});
    setParseInfo(null);
    setPendingScan(null);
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
      showToast(message, "error");
      document.getElementById(id)?.focus();
    };

    if (!form.customerName?.trim()) {
      return fail(
        "ao-name",
        t("addOrder", "enterCustomerName")
      );
    }

    if (!isValidPhone(form.customerPhone)) {
      return fail(
        "ao-phone",
        t("addOrder", "invalidPhone")
      );
    }

    if (!form.items?.length) {
      return fail(
        "add-order-product-search",
        t("addOrder", "addAtLeastOneProduct")
      );
    }

    if (!form.governorate) {
      return fail(
        "ao-governorate",
        t("addOrder", "selectGovernorate")
      );
    }

    if (!form.shippingAddress?.trim()) {
      return fail(
        "ao-address",
        t("addOrder", "enterShippingAddress")
      );
    }

    if (
      form.shippingCost === "" ||
      !Number.isFinite(Number(form.shippingCost)) ||
      Number(form.shippingCost) < 0
    ) {
      return fail(
        "ao-shipping",
        t("addOrder", "invalidShippingCost")
      );
    }

    const invalidItem = form.items.some(
      (item) =>
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        Number(item.quantity) > Number(item.availableStock)
    );

    if (invalidItem) {
      showToast(
        t("addOrder", "checkQuantities"),
        "error"
      );

      return;
    }

    const ok = await submitNewOrder(event);

    if (ok === false) return;

    showToast(t("addOrder", "orderAdded"));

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
                        "customerNamePlaceholder"
                      ),
                      onChange: (e) =>
                        updateFormField(
                          "customerName",
                          e.target.value,
                          "text"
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
                          "tel"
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

              {/* Products Search */}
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
                    "searchProductsPlaceholder"
                  ),
                  disabled: addingOrder,
                  onFocus: () => setShowProductResults(true),
                  onChange: (e) => {
                    updateFormField(
                      "productSearch",
                      e.target.value,
                      "search"
                    );

                    setShowProductResults(true);
                  },
                  onBlur: () => { },
                }}
                handleChange={handleChange}
                classess={styles.search}
              />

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
                  onChange: (e) => {
                    updateFormField(
                      "quantity",
                      e.target.value,
                      "number"
                    );
                  },
                }}
                classess={styles.quantity}
              />

              {showProductResults && (
                <div className={styles["orders-product-results"]}>
                  {filteredProducts().length > 0 ? (
                    filteredProducts().map((product) => {
                      const stock = getStockForProduct(product);

                      return (
                        <button
                          type="button"
                          key={product.itemId}
                          className={
                            styles["orders-product-result"]
                          }
                          disabled={addingOrder || stock < 1}
                          onClick={() => {
                            updateFormField(
                              "productId",
                              String(product.itemId)
                            );

                            updateFormField(
                              "productSearch",
                              product.name ||
                              `Item ${product.itemId}`
                            );

                            setShowProductResults(false);
                          }}
                        >
                          <span className={styles["ao-product-info"]}>
                            <ProductImage
                              imagePath={product.imagePath}
                              name={product.name}
                              itemId={product.itemId}
                              noImageText={t(
                                "addOrder",
                                "noImage"
                              )}
                            />

                            <span
                              className={styles["ao-product-text"]}
                            >
                              <strong>
                                {product.name ||
                                  `Item ${product.itemId}`}
                              </strong>

                              <small>
                                {formatMoney(
                                  getProductPrice(product, "retail")
                                )}
                              </small>
                            </span>
                          </span>

                          <small
                            className={styles["ao-product-stock"]}
                          >
                            {stock > 0
                              ? `${t("addOrder", "stock")}: ${stock}`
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
            </Row>

            <Row classess={styles.addproduct}>
              <Button
                type="button"
                classess={styles.ordersDetailsButton}
                onClick={handleAddItem}
                disabled={
                  addingOrder ||
                  !form.productId ||
                  !Number.isInteger(Number(form.quantity)) ||
                  Number(form.quantity) < 1
                }
              >
                <HiOutlinePlus aria-hidden="true" />
                {t("addOrder", "addProduct")}
              </Button>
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
                        key={item.itemId}
                      >
                        <div className={styles["selected-product"]}>
                          <ProductImage
                            imagePath={item.imagePath}
                            name={item.name}
                            itemId={item.itemId}
                            noImageText={t(
                              "addOrder",
                              "noImage"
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
                              {t("addOrder", "unitPrice")}:{" "}
                              {formatMoney(item.unitPrice)}
                            </span>

                            <div className={styles["ao-stepper"]}>
                              <button
                                type="button"
                                aria-label={t(
                                  "addOrder",
                                  "decreaseQuantity"
                                )}
                                disabled={addingOrder || qty <= 1}
                                onClick={() =>
                                  changeItemQuantity(
                                    item.itemId,
                                    String(qty - 1)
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
                                  "quantity"
                                )}
                                min="1"
                                max={item.availableStock}
                                step="1"
                                value={item.quantity}
                                required
                                disabled={addingOrder}
                                onChange={(event) =>
                                  changeItemQuantity(
                                    item.itemId,
                                    event.target.value
                                  )
                                }
                              />

                              <button
                                type="button"
                                aria-label={t(
                                  "addOrder",
                                  "increaseQuantity"
                                )}
                                disabled={
                                  addingOrder || qty >= max
                                }
                                onClick={() =>
                                  changeItemQuantity(
                                    item.itemId,
                                    String(qty + 1)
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
                                  "maximumStockReached"
                                )}{" "}
                                ({max}).
                              </small>
                            )}
                          </div>
                        </div>

                        {/* Actual product photo */}
                        <RealImagePicker
                          file={item.realImageFile || null}
                          onChange={(file) => {
                            setItemRealImage(item.itemId, file);
                          }}
                          disabled={addingOrder}
                        />

                        <div
                          className={
                            styles["ao-selected-product-actions"]
                          }
                        >
                          <strong>
                            {formatMoney(
                              Number(item.unitPrice) * qty
                            )}
                          </strong>

                          <button
                            type="button"
                            className={
                              styles["orders-details-button"]
                            }
                            disabled={addingOrder}
                            onClick={() =>
                              removeItem(item.itemId)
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
                    "selectGovernorate"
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
                      e.target.value
                    ),
                  required: true,
                  disabled: addingOrder,
                  placeholder: t(
                    "addOrder",
                    "shippingAddressPlaceholder"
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
                  onChange: (e) => {
                    updateFormField(
                      "shippingCost",
                      e.target.value,
                      "number"
                    );
                  },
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
                      e.target.value
                    ),
                  disabled: addingOrder,
                  placeholder: t(
                    "addOrder",
                    "customerNotesPlaceholder"
                  ),
                  id: "note",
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
              <strong>{formatMoney(estimatedSubtotal)}</strong>
            </div>

            <div className={styles["orders-detail-total"]}>
              <span>{t("addOrder", "shipping")}</span>
              <strong>{formatMoney(validShippingCost)}</strong>
            </div>

            <div className={styles["orders-detail-total"]}>
              <span>{t("addOrder", "grandTotal")}</span>
              <strong>{formatMoney(estimatedTotal)}</strong>
            </div>
          </Container>

          {/* Compare extracted total */}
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
        <div
          key={toast.id}
          className={`${styles["ao-toast"]} ${toast.type === "success"
            ? styles["ao-toast-success"]
            : styles["ao-toast-error"]
            }`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}
    </section>
  );
}
