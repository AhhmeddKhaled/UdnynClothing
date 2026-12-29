import { useState } from "react";
import { useFetchData } from "../Hooks/useFetchData"
import { useLanguage } from "../context/LanguageContext";


export default function useSuppliersLogic() {

    const { t } = useLanguage();

    const [feedBack, setFeedBack] = useState({});
    const [supplierForm, setSupplierForm] = useState({
        name: '',
        phone: '',
        email: '',
        note: ''
    });

    const {
        data,
        setData,
        error,
        loading,
        load
    } = useFetchData("/api/suppliers");

    const suppliers = Array.isArray(data?.suppliers) ? data.suppliers : [];

      const handleSubmit = async (e) => {
        e?.preventDefault();

        if (supplierForm.name.trim() === "") {
            setFeedBack({
                message: t("suppliers", "nameEmpty"),
                status: "warning",
            });
            return;
        }
    };


    return {
        suppliers,
        supplierForm,
        setSupplierForm,
        handleSubmit,
        feedBack
    }
} 