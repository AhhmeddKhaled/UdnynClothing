
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFetchData } from "../Hooks/useFetchData.jsx";
import { authFetch } from "../services/UsersServices.js";
import useDeleteItem from "../Hooks/useDeleteItem.jsx";
import useUpdateData from "../Hooks/useUpdateData.jsx";
import useAddItem from "../Hooks/useAddData.jsx";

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

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [manufacturerFilter, setManufacturerFilter] = useState("");

  const [importing, setImporting] = useState(false);
  const [imageUploadingFor, setImageUploadingFor] = useState(null);
  const [imageUploadMessage, setImageUploadMessage] = useState({ messgae: "", status: "success" });

  const [successMessage, setSuccessMessage] = useState("");
  const [feedBackMessage, setFeedBackMessage] = useState({ messgae: "", status: "" })
  const [feedBack, setFeedBack] = useState({ message: "", status: "" })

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
  } = useUpdateData("/api/products");

  const {
    error: errorAddProduct,
    loading: isAddingg,
    addItem
  } = useAddItem("/api/products/")






  const fileInputRefs = useRef({});
  const currentUser = useMemo(() => getCurrentUser(), []);

  const canManageImages = ["admin", "owner"].includes(
    currentUser?.role?.toLowerCase()
  );

  const canImport = canManageImages;

  const categories = useMemo(() => {
    return [
      ...new Set(
        products.map((product) => product.category).filter(Boolean)
      ),
    ].sort((a, b) => String(a).localeCompare(String(b), "en"));
  }, [products]);

  const manufacturers = useMemo(() => {
    return [
      ...new Set(
        products.map((product) => product.manufacturer).filter(Boolean)
      ),
    ].sort((a, b) => String(a).localeCompare(String(b), "en"));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        String(product.itemId ?? "")
          .toLowerCase()
          .includes(normalizedSearch) ||
        String(product.name ?? "")
          .toLowerCase()
          .includes(normalizedSearch) ||
        String(product.manufacturer ?? "")
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesCategory =
        !categoryFilter || product.category === categoryFilter;

      const matchesManufacturer =
        !manufacturerFilter ||
        product.manufacturer === manufacturerFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesManufacturer
      );
    });
  }, [products, search, categoryFilter, manufacturerFilter]);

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
  }, []);

  const handleSubmit = async (e, formProduct, setFormProduct, setIsOpen) => {
    e.preventDefault();

    try {
      const result = await addItem(formProduct, setFeedBack);

      console.log("ADD RESULT:", result);

      setFormProduct({
        name: "",
        purchasePrice: "",
        wholesalePrice: "",
        retailPrice: "",
        category: "",
      });

      setIsOpen(false);

      await load();
    } catch (error) {
      console.error("Add Product Error:", error);
    }
  };

const handleDeleteProduct = async (id) => {
  try {
    await deleteItem(id);
  } catch (error) {
    console.error("Delete Product Error:", error);
  }
};

const getTotalStock = (product) => {
  if (!product) return 0;

  // المنتج له Variants
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.reduce(
      (total, variant) => total + Number(variant.stockQty || 0),
      0
    );
  }

  // المنتج بدون Variants
  return Number(product.stockQty || 0);
};


  return {
    products,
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
    getImageUrl,
    openImagePicker,
    handleImageUpload,
    imageUploadMessage,
    handleImport,
    clearFilters,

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
  };
}
