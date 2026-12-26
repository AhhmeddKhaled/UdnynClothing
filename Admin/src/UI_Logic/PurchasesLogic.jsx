
import { useState } from "react";
import { useFetchData } from "../Hooks/useFetchData";
import { useLanguage } from "../context/LanguageContext";
import useAddItem from "../Hooks/useAddData";
import useUpdateData from "../Hooks/useUpdateData";
import useDeleteItem from "../Hooks/useDeleteItem";

export default function usePurchasesLogic() {
    const [feedBack, setFeedBack] = useState({});
    const { t } = useLanguage();

    // Invoice form
    const [isOpen, setIsOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [purchaseId, setPurchaseId] = useState(null);

    const [formPurchase, setFormPurchase] = useState({
        invoiceNumber: "",
        supplier: "",
        invoiceDate: new Date().toISOString().split("T")[0],
        notes: "",
    });

    // Invoice items
    const [itemsList, setItemsList] = useState([]);

    const [itemInput, setItemInput] = useState({
        product: "",
        color: "",
        size: "",
        quantity: "",
        purchasePrice: "",
    });

    // Purchases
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

    // Suppliers
    const {
        data: suppliersData,
        loading: suppliersLoading,
    } = useFetchData("/api/suppliers", {
        initialData: { suppliers: [] },
        enabled: true,
    });

    // Products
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

    // Reset form
    const resetForm = () => {
        setFormPurchase({
            invoiceNumber: "",
            supplier: "",
            invoiceDate: new Date().toISOString().split("T")[0],
            notes: "",
        });

        setItemsList([]);

        setItemInput({
            product: "",
            color: "",
            size: "",
            quantity: "",
            purchasePrice: "",
        });

        setIsEditing(false);
        setPurchaseId(null);
    };

    // Add invoice item
    const handleAddItem = () => {
        const selectedProduct = products.find(
            (product) => product._id === itemInput.product
        );

        if (!selectedProduct || !selectedProduct.isActive) {
            setFeedBack({
                message: t("purchases", "invalidProduct"),
                status: "warning",
            });
            return;
        }

        const selectedVariant = selectedProduct.variants?.find(
            (variant) =>
                variant.color === itemInput.color &&
                variant.size === itemInput.size
        );

        if (!selectedVariant) {
            setFeedBack({
                message: t("purchases", "invalidVariant"),
                status: "warning",
            });
            return;
        }

        if (
            itemsList.some(
                (item) =>
                    String(item.variantId) === String(selectedVariant._id)
            )
        ) {
            setFeedBack({
                message: t("purchases", "duplicateVariant"),
                status: "warning",
            });
            return;
        }

        const quantity = Number(itemInput.quantity);
        const purchasePrice = Number(itemInput.purchasePrice);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            setFeedBack({
                message: t("purchases", "invalidQuantity"),
                status: "warning",
            });
            return;
        }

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

        setItemsList((prev) => [
            ...prev,
            {
                product: selectedProduct._id,
                variantId: selectedVariant._id,
                productName: selectedProduct.name,
                color: selectedVariant.color,
                size: selectedVariant.size,
                quantity,
                purchasePrice,
            },
        ]);

        setItemInput({
            product: "",
            color: "",
            size: "",
            quantity: "",
            purchasePrice: "",
        });
    };

    // Submit invoice (Add / Update)
    const handleSubmit = async (e) => {
        e?.preventDefault();

        if (!formPurchase.invoiceNumber.trim()) {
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

        if (itemsList.length === 0) {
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

        const payload = {
            ...formPurchase,
            items: itemsList.map((item) => ({
                product: item.product,
                variantId: item.variantId,
                quantity: item.quantity,
                purchasePrice: item.purchasePrice,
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
            console.error(
                isEditing ? "Update Purchase Error:" : "Add Purchase Error:",
                error
            );
        }
    };

    // Edit Purchase Invoice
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
                product: item.product?._id || item.product,
                variantId: item.variantId,
                productName: item.productName,
                color: item.color,
                size: item.size,
                quantity: item.quantity,
                purchasePrice: item.purchasePrice,
            }))
        );

        setItemInput({
            product: "",
            color: "",
            size: "",
            quantity: "",
            purchasePrice: "",
        });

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
