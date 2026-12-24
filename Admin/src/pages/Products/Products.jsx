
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
import { AVAILABLE_STOCK_TABLE_DATA, PRODUCT_STATUS } from "../../services/ProductsServices";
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
  const [productId, setProductId] = useState(null);

  const [formProduct, setFormProduct] = useState({
    name: "",
    purchasePrice: "",
    wholesalePrice: "",
    retailPrice: "",
    category: "",
    factory: "",
    colors: [],
    sizes: []
  });



  const {
    translatedProducts,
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
    productStatusFilter,
    setProductStatusFilter,

    fileInputRefs,
    openImagePicker,
    handleImageUpload,
    handleImport,
    handleChange,
    clearFilters,

    deleteItem,
    isDeleting,
    deleteError,

    errorAddProduct,
    isAddingg,
    addItem,

    feedBack,
    handleSubmit,

    handleDeleteProduct,
    resetForm,
    handleRowClick,

    PRODUCTS_CATEGORIES,
    PRODUCT_FACTORIES,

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
  } = useProductsLogic();

  console.log(translatedProducts);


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


  const handleOpenImage = useCallback((product) => {
    setSelectedImage(product.imagePath || product.image || null);
  }, []);

  const handleCloseImage = useCallback(() => {
    setSelectedImage(null);
  }, []);

  useEffect(() => {
    if (!feedBack?.message) return;

    showToast(
      feedBack.message,
      feedBack.status,
      {
        title: t("toast", feedBack.status),
      }
    );
  }, [feedBack]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <DataError imageSrc="/svg/availableStock.svg" />;
  }

  return (
    <section className={styles.availableStockPage}>

      <AddProduct
        isOpen={openFly}
        setIsOpen={setOpenFly}

        setFormProduct={setFormProduct}
        formProduct={formProduct}
        handleSubmit={handleSubmit}

        productId={productId}
        setProductId={setProductId}

        isEditing={productId ? true : false}

        PRODUCTS_CATEGORIES={PRODUCTS_CATEGORIES}
        PRODUCT_FACTORIES={PRODUCT_FACTORIES}
        
        handleChange={handleChange}
        handleAddColor={handleAddColor}
        handleAddSize={handleAddSize}

        colorInput={colorInput}
        setColorInput={setColorInput}
        colorsList={colorsList}
        setColorsList={setColorsList}

        sizeInput={sizeInput}
        setSizeInput={setSizeInput}
        sizesList={sizesList}
        setSizesList={setSizesList}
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
                onClick={() => resetForm(setProductId, setFormProduct, setOpenFly)}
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
              name: tr("factory"),
            }}
            selectOptions={{
              id: "stock-manufacturer",
              selectList: manufacturers,
              value: manufacturerFilter,
              onChange: (event) => setManufacturerFilter(event.target.value),
            }}
          />

          <FieldSelectGroup
            label={{
              name: tr("status"),
            }}
            selectOptions={{
              id: "product-status",
              selectList: PRODUCT_STATUS(t),
              value: productStatusFilter,
              onChange: (event) => setProductStatusFilter(event.target.value),
            }}
          />

          <div>
            <Button
              type="button"
              variant="text"
              onClick={clearFilters}
              disabled={!search && !categoryFilter && !manufacturerFilter && !productStatusFilter}
              radius="radius-md"
            >
              {tr("clearFilters")}
            </Button>
          </div>
        </Form>
      </section>

      {/* Desktop Table */}
      <section className={styles.availableStockTableSection}>

        {translatedProducts.length > 0 &&
          <Table classess={styles.productsTable}
            tableHeader={AVAILABLE_STOCK_TABLE_DATA(t)}
            tableBody={translatedProducts}
            actions={actions}
            onClick={(id) =>
              handleRowClick(id, setFormProduct, setProductId, setOpenFly)
            }
          />
        }

        {translatedProducts.length <= 0 && <DataError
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
