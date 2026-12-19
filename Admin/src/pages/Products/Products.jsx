
import { memo, useCallback, useState, useEffect } from "react";

import styles from "./Products.module.css";

import LoadingSpinner from "../../Components/LoadingSpinner/LoadingSpinner";
import { useProductsLogic } from "../../UI_Logic/ProductsLogic.jsx";
import ContentHeader from "../../Components/ContentHeader/ContentHeader.jsx";
import ViewImage from "../../Components/ViewImage/ViewImage";

// IMPORT COMPONENTS
import {
  Form,
  FieldInputGroup,
  FieldSelectGroup,
} from "../../Components/Form/Form";
import Button from "../../Components/Button/Button";
import DataError from "../../Components/DataError/DataError";
import { useToast } from "../../Components/Toast/Usetoast";
import Toast from "../../Components/Toast/Toast";

// IMPORT CONTEXT 
import { useLanguage } from "../../context/LanguageContext";

// IMPORT SERVICES 
import { AVAILABLE_STOCK_TABLE_DATA } from "../../services/ProductsServices";
import Table from "../../Components/Table/Table";
// =====================================
// Product Image
// =====================================

const ProductImage = memo(function ProductImage({
  product,
  getImageUrl,
  onOpenImage,
  tr,
}) {
  const imageUrl = getImageUrl(product.imagePath || product.image);

  return (
    <div className={styles.availableStockImage}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={product.name || tr("productName")}
          loading="lazy"
          onClick={() => onOpenImage(product)}
          onError={(event) => {
            event.currentTarget.style.visibility = "hidden";
          }}
        />
      ) : (
        <span>{tr("noImage")}</span>
      )}
    </div>
  );
});

// =====================================
// Product Actions
// =====================================

const ProductActions = memo(function ProductActions({
  product,
  view,
  imageUploadingFor,
  fileInputRefs,
  openImagePicker,
  handleImageUpload,
}) {
  const productId = String(product.itemId);
  const isUploading = imageUploadingFor === productId;

  return (
    <div className={styles.tableActions}>
      <Button
        variant="change"
        onClick={() => openImagePicker(product.itemId, view)}
      >
        <input
          ref={(element) => {
            fileInputRefs.current[`${productId}-${view}`] = element;
          }}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          disabled={isUploading}
          onChange={(event) => handleImageUpload(event, product)}
        />
      </Button>

      <Button variant="edit" />
      <Button variant="delete" />
    </div>
  );
});

// =====================================
// Memoized Product Table Row
// =====================================



// =====================================
// Main Page
// =====================================

export default function Products() {
  const { t, language } = useLanguage();
  const { toast, showToast, hideToast } = useToast();

  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);

  const tr = (key) => t("products", key);

  const {
    filteredProducts,
    categories,
    manufacturers,

    loading,
    error,
    importing,
    imageUploadingFor,

    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    manufacturerFilter,
    setManufacturerFilter,

    canManageImages,
    canImport,

    fileInputRefs,
    products,
    getImageUrl,
    openImagePicker,
    handleImageUpload,
    imageUploadMessage,
    handleImport,
    clearFilters,

    feedBackMessage
  } = useProductsLogic();

  console.log(filteredProducts);
  
 const actions = canManageImages
  ? [
      {
        label: tr("changeImage"),
        element: (product) => (
          <ProductActions
            product={product}
            view="desktop"
            imageUploadingFor={imageUploadingFor}
            fileInputRefs={fileInputRefs}
            openImagePicker={openImagePicker}
            handleImageUpload={handleImageUpload}
          />
        ),
      },
    ]
  : [];

  // =====================================
  // Select All Products
  // =====================================

  const handleSelectAll = useCallback(
    (event) => {
      const visibleIds = filteredProducts.map((product) =>
        String(product.itemId)
      );

      if (event.target.checked) {
        setSelectedProducts((previous) => [
          ...new Set([...previous, ...visibleIds]),
        ]);
      } else {
        const visibleSet = new Set(visibleIds);

        setSelectedProducts((previous) =>
          previous.filter((id) => !visibleSet.has(id))
        );
      }
    },
    [filteredProducts]
  );

  // =====================================
  // Select Single Product
  // =====================================

  const handleSelectProduct = useCallback((productId, checked) => {
    const id = String(productId);

    setSelectedProducts((previous) =>
      checked
        ? previous.includes(id)
          ? previous
          : [...previous, id]
        : previous.filter((selectedId) => selectedId !== id)
    );
  }, []);

  // =====================================
  // Image Viewer
  // =====================================

  const handleOpenImage = useCallback((product) => {
    setSelectedImage(product.imagePath || product.image || null);
  }, []);

  const handleCloseImage = useCallback(() => {
    setSelectedImage(null);
  }, []);

  // =====================================
  // Product Details (Mobile Cards)
  // =====================================

  const renderProductDetails = (product) => {
    const details = [
      [tr("quantity"), product.qty ?? 0],
      [tr("purchasePrice"), product.purchasePrice ?? 0],
      [tr("wholesalePrice"), product.wholesalePrice ?? 0],
      [tr("retailPrice"), product.retailPrice ?? 0],
      [tr("offerPrice"), product.offerPrice ?? 0],
      [tr("category"), product.category || "-"],
      [tr("manufacturer"), product.manufacturer || "-"],
    ];

    return details.map(([label, value]) => (
      <div className="available-stock-card__field" key={label}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    ));
  };

  // =====================================
  // Check Selected Products
  // =====================================

  const allVisibleSelected =
    filteredProducts.length > 0 &&
    filteredProducts.every((product) =>
      selectedProducts.includes(String(product.itemId))
    );

  // =====================================
  // Import Success Toast
  // =====================================

  useEffect(() => {
       if (feedBackMessage.message) {
      showToast(
        feedBackMessage.message,
        feedBackMessage.status,
        {
          title: t("toast", feedBackMessage.status),
        }
      );
    }

  }, [showToast, language, feedBackMessage]);

  // =====================================
  // Loading & Error States
  // =====================================

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <DataError imageSrc="/svg/availableStock.svg" />;
  }

  // =====================================
  // Render
  // =====================================

  return (
    <section className={styles.availableStockPage}>
      {/* Toast */}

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

      {/* Page Header */}

      <section>
        <ContentHeader
          title={tr("pageTitle")}
          subTitle={tr("pageSubtitle")}
          classess={styles.header}
          action={
            canImport && (
              <Button
                variant="primary"
                radius="radius-md"
                disabled={importing}
              >
                <label
                  className={importing ? "is-disabled" : ""}
                  htmlFor="stock-import"
                >
                  {importing ? tr("importing") : tr("importExcel")}

                  <input
                    id="stock-import"
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleImport}
                    disabled={importing}
                    hidden
                  />
                </label>
              </Button>
            )
          }
        />
      </section>

      {/* Error State */}

      {error && (
        <section className="available-stock-error" role="alert">
          <p>{error}</p>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={products}
          >
            {tr("tryAgain")}
          </button>
        </section>
      )}

      {/* Search and Filters */}

      <section className={styles.availableStockToolbar}>
        <Form classess={styles.filterForm} width="full">
          <FieldInputGroup
            label={{
              id: "stock-search",
              name: tr("search"),
            }}
            inputOptions={{
              id: "stock-search",
              type: "search",
              value: search,
              readOnly: false,
              onChange: (event) => setSearch(event.target.value),
              placeholder: tr("searchPlaceholder"),
            }}
          />

          <FieldSelectGroup
            label={{
              name: tr("category"),
            }}
            selectOptions={{
              id: "stock-category",
              selectList: categories,
              value: categoryFilter,
              onChange: (event) => setCategoryFilter(event.target.value),
            }}
          />

          <FieldSelectGroup
            label={{
              name: tr("manufacturer"),
            }}
            selectOptions={{
              id: "stock-manufacturer",
              selectList: manufacturers,
              value: manufacturerFilter,
              onChange: (event) => setManufacturerFilter(event.target.value),
            }}
          />

          <div>
            <Button
              type="button"
              variant="text"
              onClick={clearFilters}
              disabled={!search && !categoryFilter && !manufacturerFilter}
              radius="radius-md"
            >
              {tr("clearFilters")}
            </Button>
          </div>
        </Form>
      </section>

      {/* Desktop Table */}

      <section className={styles.availableStockTableSection}>

        <Table classess={styles.productsTable}
          tableHeader={AVAILABLE_STOCK_TABLE_DATA(t, canManageImages)}
          tableBody={filteredProducts} 
          actions={actions}
          />

        
      </section>

      {/* Responsive Product Cards */}

      <section
        className={styles.availableStockCards}
        aria-label={tr("pageTitle")}
      >
        {filteredProducts.length === 0 ? (
          <div className={styles.state}>
            {tr("noProducts")}
          </div>
        ) : (
          filteredProducts.map((product) => (
            <article
              className={styles.availableStockCard}
              key={`mobile-${product.itemId}`}
            >
              <div className={styles.availableStockCardHeader}>
                <ProductImage
                  product={product}
                  getImageUrl={getImageUrl}
                  onOpenImage={handleOpenImage}
                  tr={tr}
                />

                <div className={styles.availableStockCardIdentit}>
                  <h2>{product.name || tr("unnamedProduct")}</h2>

                  <p>
                    {tr("productId")}:{" "}
                    <strong>{product.itemId ?? "-"}</strong>
                  </p>

                  <p>
                    {tr("quantity")}:{" "}
                    <strong>{product.qty ?? 0}</strong>
                  </p>
                </div>
              </div>

              <div className={styles.availableStockCardDetails}>
                {renderProductDetails(product)}
              </div>

              {canManageImages && (
                <div className={styles.availableStockCardActions}>
                  <ProductActions
                    product={product}
                    view="mobile"
                    imageUploadingFor={imageUploadingFor}
                    fileInputRefs={fileInputRefs}
                    openImagePicker={openImagePicker}
                    handleImageUpload={handleImageUpload}
                  />
                </div>
              )}
            </article>
          ))
        )}
      </section>

      {/* Single Image Viewer */}

      <ViewImage
        imageSrc={selectedImage}
        openImage={Boolean(selectedImage)}
        onClose={handleCloseImage}
      />
    </section>
  );
}
