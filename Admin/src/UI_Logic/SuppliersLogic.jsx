import { useRef, useState } from "react";
import { useFetchData } from "../Hooks/useFetchData"
import { useLanguage } from "../context/LanguageContext";
import useAddItem from "../Hooks/useAddData";
import useDeleteItem from "../Hooks/useDeleteItem";


export default function useSuppliersLogic() {

    const { t } = useLanguage();

    const [feedBack, setFeedBack] = useState({});
    const [searchSuppliers, setSearchSuppliers] = useState("");
    const supplierNameRef = useRef(null);
    const supplierPhoneRef = useRef(null);
    const supplierEmailRef = useRef(null);

    const [supplierForm, setSupplierForm] = useState({
        name: '',
        phone: '',
        email: '',
        address: "",
        note: ''
    });

    const {
        data,
        setData: setSuppliers,
        error,
        loading,
        load
    } = useFetchData("/api/suppliers");

    const {
        error: errorAddProduct,
        loading: isAddingg,
        addItem
    } = useAddItem("/api/suppliers/", setFeedBack, t);

    const {
        deleteItem,
        isDeleting,
        error: deleteError,
    } = useDeleteItem("/api/suppliers/", setSuppliers, setFeedBack, t,"suppliers");

    const suppliers = Array.isArray(data?.suppliers) ? data.suppliers : [];


    const resetForm = () => {
        return setSupplierForm({
            name: '',
            phone: '',
            email: '',
            address: "",
            note: ''
        })
    }

    const handleSubmit = async (e, setIsOpen) => {
        e?.preventDefault();

        if (supplierForm.name.trim() === "") {
            setFeedBack({
                message: t("suppliers", "nameEmpty"),
                status: "warning",
            });
            supplierNameRef.current.focus();
            supplierNameRef.current.classList.add("empty");
            return;
        }

        if (supplierForm.phone.trim() === "") {
            setFeedBack({
                message: t("suppliers", "phoneEmpty"),
                status: "warning",
            });
            supplierPhoneRef.current.focus();
            supplierPhoneRef.current.classList.add("empty");
            return;
        }


        if (supplierForm.email.trim() === "") {
            setFeedBack({
                message: t("suppliers", "emailEmpty"),
                status: "warning",
            });
            supplierEmailRef.current.focus();
            supplierEmailRef.current.classList.add("empty");
            return;
        }

        await addItem(supplierForm);

        resetForm();

        setIsOpen(false);

        setSuppliers((prev) => ({
            ...prev,
            suppliers: [...(prev?.suppliers || []), supplierForm]
        }));
    }

    const handleDeleteSupplier = async (e, supplierrId) => {
        e?.preventDefault();

        await deleteItem(supplierrId);

    };

    const filterSuppliers = () => {
        const filterSuppliers = suppliers.filter((supplier) => supplier.name.includes(searchSuppliers.trim()));

        if (searchSuppliers === "") return suppliers;

        return filterSuppliers;
    }

    const filterNameBox = () => suppliers.map((supplier) => {
        return {
            key: supplier.name,
            label: supplier.name
        }
    })

    return {
        filterSuppliers,
        filterNameBox,

        supplierForm,
        setSupplierForm,
        handleSubmit,


        // Search 
        searchSuppliers,
        setSearchSuppliers,

        // Ref 
        supplierNameRef,
        supplierPhoneRef,
        supplierEmailRef,

        // Delete 
        handleDeleteSupplier,
        isDeleting,

        handleDeleteSupplier,

        feedBack
    }
} 