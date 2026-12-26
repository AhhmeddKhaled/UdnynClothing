
import { useState } from "react";
import { useFetchData } from "../Hooks/useFetchData";
import { useLanguage } from "../context/LanguageContext";
import useAddItem from "../Hooks/useAddData";
import useUpdateData from "../Hooks/useUpdateData";
import useDeleteItem from "../Hooks/useDeleteItem";

export default function usePurchasesLogic() {
    const [feedBack, setFeedBack] = useState({});
    const { t } = useLanguage();

    const [isOpen, setIsOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [purchaseId, setPurchaseId] = useState(null);

    const [formPurchase, setFormPurchase] = useState({
        invoiceNumber: "",
        supplier: "",
        invoiceDate: new Date().toISOString().split("T")[0],
        notes: "",
    });

    const [itemsList, setItemsList] = useState([]);

    const [itemInput, setItemInput] = useState({
        product: "",
        color: "",
        size: "",
        quantity: "",
        purchasePrice: "",
    });

    const [editingItemIndex, setEditingItemIndex] = useState(null);

    // Fetch purchases
    const {
        data,
        setData: setPurchase,
        loading: getDataLoading,
        error: getDataError,
        load,
    } = useFetchData("/api/purchase-invoices", {
        initialData: { invoices: [] },
        enabled: true,
    });

    // Fetch suppliers
    const {
        data: suppliersData,
        loading: suppliersLoading,
    } = useFetchData("/api/suppliers", {
        initialData: { suppliers: [] },
        enabled: true,
    });

    // Fetch products
    const {
        data: productsData,
        loading: productsLoading,
    } = useFetchData("/api/products", {
        initialData: { products: [] },
        enabled: true,
    });

    // Add invoice
    const {
        addItem,
        loading: isAdding,
        error: addError,
    } = useAddItem(
        "/api/purchase-invoices",
        setFeedBack,
        t
    );

    // Update invoice
    const {
        updateData,
        isUpdating,
        error: updateError,
    } = useUpdateData(
        "/api/purchase-invoices",
        setFeedBack,
        t
    );

    // Data arrays
    const purchase = Array.isArray(data?.invoices)
        ? data.invoices
        : [];

    const suppliers = Array.isArray(suppliersData?.suppliers)
        ? suppliersData.suppliers
        : [];

    const products = Array.isArray(productsData?.products)
        ? productsData.products
        : [];

    // Delete invoice
    const {
        deleteItem,
        isDeleting,
        error: deleteError,
    } = useDeleteItem(
        "/api/purchase-invoices/",
        setPurchase,
        setFeedBack,
        t,
        "invoices"
    );

    // Delete purchase
    const handleDeletePurchase = async (id) => {
        try {
            await deleteItem(id);
            await load();
        } catch (error) {
            console.error("Delete Purchase Error:", error);
        }
    };

    // Change form values
    const handleChange = (name, value, setter) => {
        setter((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Reset item input
    const resetItemInput = () => {
        setItemInput({
            product: "",
            color: "",
            size: "",
            quantity: "",
            purchasePrice: "",
        });

        setEditingItemIndex(null);
    };

    // Reset invoice form
    const resetForm = () => {
        setFormPurchase({
            invoiceNumber: "",
            supplier: "",
            invoiceDate: new Date().toISOString().split("T")[0],
            notes: "",
        });

        setItemsList([]);
        resetItemInput();

        setIsEditing(false);
        setPurchaseId(null);
    };

    // Get product ID
    const getProductId = (product) => {
        if (!product) return "";

        return String(
            typeof product === "object"
                ? product._id || ""
                : product
        );
    };

    // Edit invoice item
    const handleEditInvoiceItem = (item, index) => {
        const productId = getProductId(item.product);

        const newItemInput = {
            product: productId,
            color: item.color || "",
            size: item.size || "",
            quantity: String(item.quantity ?? ""),
            purchasePrice: String(item.purchasePrice ?? ""),
        };

        console.log("Editing invoice item:", item);
        console.log("Product ID:", productId);
        console.log("Item input:", newItemInput);

        setItemInput(newItemInput);
        setEditingItemIndex(index);
    };

    // Add new item OR update existing item
    const handleAddItem = () => {
        const selectedProduct = products.find(
            (product) =>
                String(product._id) === String(itemInput.product)
        );

        // Allow editing an old inactive product
        if (
            !selectedProduct ||
            (!selectedProduct.isActive && editingItemIndex === null)
        ) {
            setFeedBack({
                message: t("purchases", "invalidProduct"),
                status: "warning",
            });
            return;
        }

        // Find selected variant
        const selectedVariant = selectedProduct.variants?.find(
            (variant) =>
                String(variant.color).trim() ===
                    String(itemInput.color).trim() &&
                String(variant.size).trim() ===
                    String(itemInput.size).trim()
        );

        if (!selectedVariant) {
            setFeedBack({
                message: t("purchases", "invalidVariant"),
                status: "warning",
            });
            return;
        }

        // Check duplicate variant
        const isDuplicate = itemsList.some(
            (item, index) =>
                index !== editingItemIndex &&
                getProductId(item.product) ===
                    String(selectedProduct._id) &&
                getProductId(item.variantId) ===
                    String(selectedVariant._id)
        );

        if (isDuplicate) {
            setFeedBack({
                message: t("purchases", "duplicateVariant"),
                status: "warning",
            });
            return;
        }

        // Validate quantity
        const quantity = Number(itemInput.quantity);

        if (
            itemInput.quantity === "" ||
            !Number.isInteger(quantity) ||
            quantity <= 0
        ) {
            setFeedBack({
                message: t("purchases", "invalidQuantity"),
                status: "warning",
            });
            return;
        }

        // Validate purchase price
        const purchasePrice = Number(itemInput.purchasePrice);

        if (
            itemInput.purchasePrice === "" ||
            !Number.isFinite(purchasePrice) ||
            purchasePrice < 0
        ) {
            setFeedBack({
                message: t("purchases", "invalidPrice"),
                status: "warning",
            });
            return;
        }

        const updatedItem = {
            product: String(selectedProduct._id),
            variantId: String(selectedVariant._id),
            productName: selectedProduct.name,
            color: selectedVariant.color,
            size: selectedVariant.size,
            quantity,
            purchasePrice,
        };

        // Update existing item
        if (editingItemIndex !== null) {
            setItemsList((prev) =>
                prev.map((item, index) =>
                    index === editingItemIndex
                        ? {
                            ...updatedItem,
                            _id: item._id,
                        }
                        : item
                )
            );
        } else {
            // Add new item
            setItemsList((prev) => [
                ...prev,
                updatedItem,
            ]);
        }

        resetItemInput();
    };

    // Remove item
    const handleRemoveInvoiceItem = (index) => {
        setItemsList((prev) =>
            prev.filter((_, i) => i !== index)
        );

        if (editingItemIndex === index) {
            resetItemInput();
        } else if (
            editingItemIndex !== null &&
            editingItemIndex > index
        ) {
            setEditingItemIndex((prev) => prev - 1);
        }
    };

    // Submit invoice
    const handleSubmit = async (e) => {
        e?.preventDefault();

        if (editingItemIndex !== null) {
            setFeedBack({
                message: t("purchases", "saveItemEditFirst"),
                status: "warning",
            });
            return;
        }

        if (!formPurchase.invoiceNumber?.trim()) {
            setFeedBack({
                message: t("purchases", "invoiceNumberRequired"),
                status: "warning",
            });
            return;
        }

        if (!formPurchase.supplier) {
            setFeedBack({
                message: t("purchases", "supplierRequired"),
                status: "warning",
            });
            return;
        }

        if (!itemsList.length) {
            setFeedBack({
                message: t("purchases", "itemsRequired"),
                status: "warning",
            });
            return;
        }

        if (isEditing && !purchaseId) {
            setFeedBack({
                message: t("purchases", "purchaseNotFound"),
                status: "warning",
            });
            return;
        }

        // Check duplicate variants
        const usedVariants = new Set();

        for (const item of itemsList) {
            const key = `${getProductId(item.product)}-${getProductId(item.variantId)}`;

            if (usedVariants.has(key)) {
                setFeedBack({
                    message: t("purchases", "duplicateVariant"),
                    status: "warning",
                });
                return;
            }

            usedVariants.add(key);
        }

        const payload = {
            invoiceNumber: formPurchase.invoiceNumber.trim(),
            supplier: formPurchase.supplier,
            invoiceDate: formPurchase.invoiceDate,
            notes: formPurchase.notes || "",
            items: itemsList.map((item) => ({
                product: getProductId(item.product),
                variantId: getProductId(item.variantId),
                quantity: Number(item.quantity),
                purchasePrice: Number(item.purchasePrice),
            })),
        };

        try {
            const result = isEditing
                ? await updateData(purchaseId, payload)
                : await addItem(payload);

            if (result?.success) {
                setIsOpen(false);
                resetForm();
                await load();
            }
        } catch (error) {
            console.error("Purchase Submit Error:", error);
        }
    };

    // Edit invoice
    const handleEditPurchase = (id) => {
        const selectedPurchase = purchase.find(
            (item) => String(item._id) === String(id)
        );

        if (!selectedPurchase) {
            setFeedBack({
                message: t("purchases", "purchaseNotFound"),
                status: "warning",
            });
            return;
        }

        setIsEditing(true);
        setPurchaseId(selectedPurchase._id);

        setFormPurchase({
            invoiceNumber: selectedPurchase.invoiceNumber || "",
            supplier:
                selectedPurchase.supplier?._id ||
                selectedPurchase.supplier ||
                "",
            invoiceDate: selectedPurchase.invoiceDate
                ? new Date(selectedPurchase.invoiceDate)
                    .toISOString()
                    .split("T")[0]
                : "",
            notes: selectedPurchase.notes || "",
        });

        setItemsList(
            (selectedPurchase.items || []).map((item) => ({
                _id: item._id,
                product: getProductId(item.product),
                variantId: getProductId(item.variantId),
                productName:
                    item.productName ||
                    item.product?.name ||
                    "",
                color: item.color || "",
                size: item.size || "",
                quantity: item.quantity,
                purchasePrice: item.purchasePrice,
            }))
        );

        resetItemInput();
        setIsOpen(true);
    };

    return {
        purchase,
        suppliers,
        products,
        getDataLoading,
        getDataError,

        isOpen,
        setIsOpen,
        isEditing,
        setIsEditing,
        purchaseId,
        setPurchaseId,

        formPurchase,
        setFormPurchase,
        handleChange,

        itemsList,
        setItemsList,
        itemInput,
        setItemInput,
        handleAddItem,
        handleEditInvoiceItem,
        handleRemoveInvoiceItem,
        editingItemIndex,
        resetItemInput,

        handleDeletePurchase,
        handleEditPurchase,
        handleSubmit,
        resetForm,

        isDeleting,
        deleteError,

        isAdding,
        addError,
        isUpdating,
        updateError,

        suppliersLoading,
        productsLoading,

        feedBack,
    };
}
