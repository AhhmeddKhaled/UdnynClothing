
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFetchData } from "../Hooks/useFetchData.jsx";
import { authFetch } from "../services/UsersServices.js";
import useDeleteItem from "../Hooks/useDeleteItem.jsx";
import useUpdateData from "../Hooks/useUpdateData.jsx";
import useAddItem from "../Hooks/useAddData.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { PRODUCT_FACTORIES, PRODUCTS_CATEGORIES } from "../services/ProductsServices.js";


const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export function useProductsLogic() {
  const { t } = useLanguage();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [manufacturerFilter, setManufacturerFilter] = useState("");
  const [productStatusFilter, setProductStatusFilter] = useState("")

  const [importing, setImporting] = useState(false);
  const [imageUploadingFor, setImageUploadingFor] = useState(null);
  const [imageUploadMessage, setImageUploadMessage] = useState({ messgae: "", status: "success" });

  const [successMessage, setSuccessMessage] = useState("");
  const [feedBackMessage, setFeedBackMessage] = useState({ messgae: "", status: "" })
  const [feedBack, setFeedBack] = useState({ message: "", status: "" });

  const [colorInput, setColorInput] = useState("");
  const [colorsList, setColorsList] = useState([]);

  const [sizeInput, setSizeInput] = useState("");
  const [sizesList, setSizesList] = useState([]);

  const {
    data,
    setData: setProducts,
    loading,
    error,
    load,
  } = useFetchData("/api/products", {
    initialData: { products: [] },
    enabled: true,
  });

  const products = Array.isArray(data?.products) ? data.products : [];

  const {
    deleteItem,
    isDeleting,
    error: deleteError,
  } = useDeleteItem("/api/products/", setProducts, setFeedBack);

  const {
    updateData,
    isUpdating,
    error: errorUpdate,
    loading: loadingUpdate
  } = useUpdateData("/api/products", setFeedBack, t);

const {
    error: errorAddProduct,
    loading: isAddingg,
    addItem
} = useAddItem("/api/products/", setFeedBack, t);



  const fileInputRefs = useRef({});
  const currentUser = useMemo(() => getCurrentUser(), []);

  const canManageImages = ["admin", "owner"].includes(
    currentUser?.role?.toLowerCase()
  );

  const canImport = canManageImages;

  const getTotalStock = (product) => {
    if (!product) return 0;

    if (Array.isArray(product.variants) && product.variants.length > 0) {
      return product.variants.reduce(
        (total, variant) => total + Number(variant.stockQty || 0),
        0
      );
    }

    return Number(product.stockQty || 0);
  };


  const categories = useMemo(() => {
    return [
      ...new Set(
        products.map((product) => product.category).filter(Boolean)
      ),
    ]
      .sort((a, b) => String(a).localeCompare(String(b), "en"))
      .map((category) => ({
        key: category,
        label: t("products", category),
      }));
  }, [products, t]);

  const manufacturers = useMemo(() => {
    return [
      ...new Set(
        products.map((product) => product.factory).filter(Boolean)
      ),
    ].sort((a, b) => String(a).localeCompare(String(b), "en")).map((factory) => ({
      key: factory,
      label: t("products", factory),
    }));
  }, [products]);

  const status = useMemo(() => {
    return [
      ...new Set(
        products.map((product) =>
          getTotalStock(product) > 0 ? "available" : "outOfStock"
        )
      ),
    ].map((key) => ({
      key,
      label: t("common", key),
    }));
  }, [products, t]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        String(product.itemId ?? "").toLowerCase().includes(normalizedSearch) ||
        String(product.name ?? "").toLowerCase().includes(normalizedSearch) ||
        String(product.factory ?? "").toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        !categoryFilter || product.category === categoryFilter;

      const matchesManufacturer =
        !manufacturerFilter || product.factory === manufacturerFilter;

      const productStatus = getTotalStock(product) > 0
        ? "available"
        : "outOfStock";

      const matchesStatus =
        !productStatusFilter || productStatus === productStatusFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesManufacturer &&
        matchesStatus
      );
    });
  }, [
    products,
    search,
    categoryFilter,
    manufacturerFilter,
    productStatusFilter,
  ]);

  const getImageUrl = useCallback((imagePath) => {
    if (!imagePath || typeof imagePath !== "string") {
      return null;
    }

    const path = imagePath.trim();

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    return `${API_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  }, []);

  const openImagePicker = useCallback((itemId, view) => {
    fileInputRefs.current[`${String(itemId)}-${view}`]?.click();
  }, []);

  const handleImageUpload = useCallback(async (event, product) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!IMAGE_TYPES.includes(file.type)) {
      setImageUploadMessage({ message: "Please choose a JPG, PNG, or WEBP image.", status: "error" });
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageUploadMessage({ message: "The image size must not exceed 5 MB.", status: "error" });
      return;
    }

    if (product.itemId == null || product.itemId === "") {
      setImageUploadMessage({ message: "Product ID is missing.", status: "error" });
      return;
    }

    const productId = String(product.itemId);

    setImageUploadingFor(productId);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await authFetch(
        `/api/availableStock/${encodeURIComponent(productId)}/image`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || "Failed to upload image.");
      }

      const newImagePath = data.product?.imagePath;

      if (!newImagePath) {
        throw new Error(
          "The server did not return the saved image path."
        );
      }

      setProducts((currentData) => ({
        ...currentData,
        products: currentData.products.map((item) =>
          String(item.itemId) === productId
            ? {
              ...item,
              imagePath: newImagePath,
              image: newImagePath,
            }
            : item
        ),
      }));

      setImageUploadMessage({ messgae: "Product image saved successfully.", status: "success" });
    } catch (err) {
      console.error("Image upload error:", err);
      setImageUploadMessage({ messgae: err.message || "An error occurred while uploading the image.", status: "error" });
    } finally {
      setImageUploadingFor(null);
    }
  }, []);

  const handleImport = useCallback(async (event) => {
    event.preventDefault();

    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const allowedExtensions = /\.(xlsx|xls)$/i;

    if (!allowedExtensions.test(file.name)) {
      setFeedBackMessage({
        message: "Please select an Excel file (.xlsx or .xls).",
        status: "error",
      });
      return;
    }

    setImporting(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await authFetch(
        "/api/availableStock/import",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data?.success === false) {
        setFeedBackMessage({
          message: data?.message || "Failed to import Excel file.",
          status: "error",
        });
        return;
      }

      await load();

      setFeedBackMessage({
        message: data.message || "Products imported successfully.",
        status: "success",
      });

    } catch (err) {
      console.error("Excel import error:", err);

      setFeedBackMessage({
        message: err.message || "An error occurred while importing the file.",
        status: "error",
      });

    } finally {
      setImporting(false);
    }
  }, [load]);

  const clearFilters = useCallback(() => {
    setSearch("");
    setCategoryFilter("");
    setManufacturerFilter("");
    setProductStatusFilter("")
  }, []);

  const handleSubmit = async (e, formProduct, setFormProduct, setIsOpen, productId, setProductId) => {
    e.preventDefault();

    try {

      if (productId) {
        await updateData(productId, formProduct, {
          success: t("products", "updateProductMessage"),
          error: t("products", "updateProductError"),
        });
      } else {
        await addItem(formProduct,  {
          success: t("products", "addProductMessage"),
          error: t("products", "addProductError"),
        });
      }

      setFormProduct({
        name: "",
        purchasePrice: "",
        wholesalePrice: "",
        retailPrice: "",
        category: "",
        factory: "",
      });

      setProductId(null);
      setIsOpen(false);

      await load();

    } catch (error) {
      console.error("Save Product Error:", error);
    }
  };

  const handleChange = (name, value, setFormProduct) => {

    setFormProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  
  const handleDeleteProduct = async (id) => {
    try {
      await deleteItem(id);
    } catch (error) {
      console.error("Delete Product Error:", error);
    }
  };


  const handleAddColor = () => {
    const color = colorInput.trim();

    if (!color) return setFeedBack({message: "يجب اختيار لون واحد على الأقل", status: "warning"});

    setColorsList((prev) => {
      if (prev.includes(color)) return prev;
      return [...prev, color];
    });

    setColorInput("");
  };

  const handleAddSize = () => {
    const size = sizeInput.trim();

    if (!size) return;

    setSizesList((prev) => {
      if (prev.includes(size)) return prev;
      return [...prev, size];
    });

    setSizeInput("");
  };


  const translatedProducts = filteredProducts.map((product) => ({
    ...product,
    formattedCategory: t("products", product.category),
  }));

  const resetForm = (setProductId, setFormProduct, setOpenFly) => {
    setProductId(null);

    setFormProduct({
      name: "",
      purchasePrice: "",
      wholesalePrice: "",
      retailPrice: "",
      category: "",
    });

    setColorsList([]);
    setSizesList([]);

    setOpenFly(true);
  };

  const handleRowClick = (
    id,
    setFormProduct,
    setProductId,
    setOpenFly
  ) => {
    const product = filteredProducts.find((item) => item._id === id);

    if (!product) return;

    setProductId(product._id);

    console.log("Product Colors:", product.colors);
    console.log("Product Sizes:", product.sizes);

    setFormProduct({
      name: product.name,
      purchasePrice: String(product.purchasePrice),
      wholesalePrice: String(product.wholesalePrice),
      retailPrice: String(product.retailPrice),
      category: product.category,
      factory: product.factory,
      colors: product.colors || [],
      sizes: product.sizes || [],
    });

    setColorsList(product.colors || []);
    setSizesList(product.sizes || []);

    setOpenFly(true);
  };

  return {
    products,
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

    canManageImages,
    canImport,

    fileInputRefs,
    getImageUrl,
    openImagePicker,
    handleImageUpload,
    imageUploadMessage,
    handleImport,
    handleChange,
    clearFilters,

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

    deleteItem,
    isDeleting,
    deleteError,
    handleDeleteProduct,

    successMessage,
    feedBackMessage,

    updateData,
    isUpdating,
    errorUpdate,
    loadingUpdate,

    errorAddProduct,
    isAddingg,
    handleSubmit,

    getTotalStock,

    feedBack,
    setFeedBack,

    resetForm,
    handleRowClick,

    PRODUCTS_CATEGORIES,
    PRODUCT_FACTORIES
  };
}
