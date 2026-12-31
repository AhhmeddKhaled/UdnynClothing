import styles from "./Suppliers.module.css";

import { useLanguage } from "../../context/LanguageContext";
import useSuppliersLogic from "../../UI_Logic/SuppliersLogic"
import ContentHeader from "../../Components/ContentHeader/ContentHeader";
import Button from "../../Components/Button/Button";
import { MdOutlineAdd } from "react-icons/md";
import { FieldInputGroup } from "../../Components/Form/Form";
import Table from "../../Components/Table/Table";
import { SUPPLIERS_TABLE_DATA } from "../../services/Suppliers";
import AddSuppliers from "./AddSuppliers/AddSuppliers";
import { useEffect, useState } from "react";
import Toast from "../../Components/Toast/Toast";
import { useToast } from "../../Components/Toast/Usetoast";

export default function Suppliers() {

    const [isOpen, setIsOpen] = useState(false);

    const { toast, showToast, hideToast } = useToast();


    const { t } = useLanguage();
    const tr = (value) => t("suppliers", value);

    const {
        filterSuppliers,
        supplierForm,
        setSupplierForm,
        handleSubmit,

        filterNameBox,

        searchSuppliers,
        setSearchSuppliers,

        // Ref 
        supplierNameRef,
        supplierPhoneRef,
        supplierEmailRef,

        // Delete 
        handleDeleteSupplier,
        isDeleting,

        feedBack
    } = useSuppliersLogic();


    const actions = [
        {
            element: () => (
                <Button
                    variant="edit"
                // onClick={() => handleEditPurchase(purchase._id)}
                />

            ),
        },
        {
            element: (supplier) => (
                <Button
                    variant="delete"
                    onClick={(e) => handleDeleteSupplier(e, supplier._id)}
                    disabled={isDeleting}
                />
            ),
        },
    ];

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


    return (
        <section className={styles.suppleirs}>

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

            <AddSuppliers
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                supplierForm={supplierForm}
                setSupplierForm={setSupplierForm}
                handleSubmit={handleSubmit}
                supplierNameRef={supplierNameRef}
                supplierPhoneRef={supplierPhoneRef}
                supplierEmailRef={supplierEmailRef}
            />
            <ContentHeader
                title={tr("pageTitle")}
                subTitle={tr("pageSubTitle")}

                action={
                    <div className={styles.suppliersActions}>
                        <FieldInputGroup
                            inputOptions={{
                                type: "search",
                                value: searchSuppliers,
                                onChange: (e) => setSearchSuppliers(e.target.value),
                                placeholder: tr("searchSuppliers")
                            }}

                        />
                        <Button
                            lastIcon={<MdOutlineAdd size={20} />}
                            onClick={() => {
                                setIsOpen(true),
                                    supplierNameRef.current.focus()
                            }}
                        >
                            {tr("addSupplier")}
                        </Button>


                    </div>
                }
            />

            <Table
                tableHeader={SUPPLIERS_TABLE_DATA(t, filterNameBox())}
                tableBody={filterSuppliers()}
                actions={actions}
            />
        </section>
    )
}