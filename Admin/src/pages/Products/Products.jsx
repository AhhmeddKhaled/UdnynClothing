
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
import AddProduct from "./AddProduct/AddProduct";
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
  const [openFly, setOpenFly] = useState(false);

  const tr = (key) => t("products", key);

  const [formProduct, setFormProduct] = useState({
    name: "",
    purchasePrice: "",
    wholesalePrice: "",
    retailPrice: "",
    category: "",
  });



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
    openImagePicker,
    handleImageUpload,
    handleImport,
    clearFilters,

    deleteItem,
    isDeleting,
    deleteError,

    errorAddProduct,
    isAddingg,
    addItem,

    feedBack,
    handleSubmit,

    handleDeleteProduct
  } = useProductsLogic();


  console.log(filteredProducts)
  const actions = [
    {
      element: (product) => (

        <Button
          variant="change"
          onClick={() => openImagePicker(product.itemId, "desktop")}
        >
          <input
            ref={(element) => {
              fileInputRefs.current[`${product.itemId}-desktop`] = element;
            }}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            disabled={imageUploadingFor}
            onChange={(event) => handleImageUpload(event, product)}
          />
        </Button>
      ),
    },
    {
      element: (product) => (
        <Button
          variant="delete"
          onClick={() => handleDeleteProduct(product._id)}
          disabled={isDeleting}
        />
      )
    }
  ]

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
  console.log("FEEDBACK IN PRODUCTS:", feedBack);

  if (!feedBack?.message) return;

  console.log("CALLING SHOW TOAST");

  showToast(
    feedBack.message,
    feedBack.status,
    {
      title: t("toast", feedBack.status),
    }
  );
}, [feedBack]);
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

      <AddProduct
        isOpen={openFly}
        setIsOpen={setOpenFly}
        setFormProduct={setFormProduct}
        formProduct={formProduct}
        handleSubmit={handleSubmit}

      />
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
            <>
              <Button
                variant="text"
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
              <Button
                variant="primary"
                onClick={() => {
                  setOpenFly(true);
                }}
              >
                {tr("addProduct")}
              </Button>
            </>
          }
        />
      </section>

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

        {filteredProducts.length > 0 &&
          <Table classess={styles.productsTable}
            tableHeader={AVAILABLE_STOCK_TABLE_DATA(t)}
            tableBody={filteredProducts}
            actions={actions}
          />
        }

        {filteredProducts.length <= 0 && <DataError
          imageSrc="svg/noProducts.svg"
          message={tr("noProducts")}
        />}


      </section>

      {/* Responsive Product Cards */}


      {/* Single Image Viewer */}
      <ViewImage
        imageSrc={selectedImage}
        openImage={Boolean(selectedImage)}
        onClose={handleCloseImage}
      />
    </section>
  );
}
