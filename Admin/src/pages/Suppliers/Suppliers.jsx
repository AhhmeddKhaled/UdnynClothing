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

    const { toast , showToast, hideToast} = useToast();


    const { t } = useLanguage();
    const tr = (value) => t("suppliers", value);

    const {
        suppliers,
        supplierForm,
        setSupplierForm,
        handleSubmit,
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
            element: () => (
                <Button
                    variant="delete"
                // onClick={() => handleDeletePurchase(purchase._id)}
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
            />
            <ContentHeader
                title={tr("pageTitle")}
                subTitle={tr("pageSubTitle")}

                action={
                    <div className={styles.suppliersActions}>
                        <FieldInputGroup
                            inputOptions={{
                                type: "search",
                                placeholder: tr("searchSuppliers")
                            }}

                        />
                        <Button
                            lastIcon={<MdOutlineAdd size={20} />}
                            onClick={() => setIsOpen(true)}
                        >
                            {tr("addSupplier")}
                        </Button>


                    </div>
                }
            />

            <Table
                tableHeader={SUPPLIERS_TABLE_DATA(t)}
                tableBody={suppliers}
                actions={actions}
            />
        </section>
    )
}