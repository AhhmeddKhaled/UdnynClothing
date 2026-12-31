
import Button from "../../Components/Button/Button";
import ContentHeader from "../../Components/ContentHeader/ContentHeader";
import Table from "../../Components/Table/Table";
import { useLanguage } from "../../context/LanguageContext";
import { PURCHASE_TABLE_DATA } from "../../services/purchase";
import usePurchasesLogic from "../../UI_Logic/PurchasesLogic";
import useTranslate from "../../utils/translate";
import styles from "./Purchases.module.css";
import { FaCartShopping } from "react-icons/fa6";
import Toast from "../../Components/Toast/Toast";
import { useToast } from "../../Components/Toast/Usetoast";


// عدّل مسار الاستيراد حسب مكان ملف AddPurchase عندك
import AddPurchase from "./AddPurchase/AddPurchase";
import { useEffect } from "react";
import LoadingSpinner from "../../Components/LoadingSpinner/LoadingSpinner";
import DataError from "../../Components/DataError/DataError";
import { FieldInputGroup } from "../../Components/Form/Form";

export default function Purchases() {
    const { t } = useLanguage();
    const Translate = useTranslate();

    const tr = (value) => t("purchases",value);

    const { toast, showToast, hideToast } = useToast();


    const {
        purchase,
        suppliers,
        products,
        getDataLoading,
        getDataError,

        isOpen,
        setIsOpen,
        isEditing,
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

        handleEditInvoiceItem,
        handleRemoveInvoiceItem,
        editingItemIndex,
        resetItemInput,


        feedBack,
    } = usePurchasesLogic();


    const actions = [
        {
            element: (purchase) => (
                <Button
                    variant="edit"
                    onClick={() => handleEditPurchase(purchase._id)}
                />

            ),
        },
        {
            element: (purchase) => (
                <Button
                    variant="delete"
                    onClick={() => handleDeletePurchase(purchase._id)}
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


    if (getDataLoading) return <LoadingSpinner />

    if (getDataError) return <DataError imageSrc="svg/purchase.svg" />

    return (

        <section className={styles.purchasesTable}>



            {toast && (
                <Toast
                    key={toast.id}
                    {...toast}
                    message={toast.message}
                    status={toast.status}
                    title={toast.title}
                    onClose={hideToast}
                    closeLabel={tr("close")}
                />
            )}

            <ContentHeader
                title={tr("pageTitle")}
                subTitle={tr("pageSubtitle")}
                action={
                    <>
                        <FieldInputGroup
                            inputOptions={{
                                type: "search",
                                placeholder: tr("searchPurchases")
                            }}

                        />
                        <Button
                            lastIcon={<FaCartShopping size={20} />}
                            onClick={() => {
                                setIsOpen(true);
                            }}
                        >
                            {tr("buying")}
                        </Button>
                    </>
                }
            />

            {purchase.length > 0 &&
                <Table
                    tableHeader={PURCHASE_TABLE_DATA(t)}
                    tableBody={purchase}
                    actions={actions}
                />
            }

            {purchase.length <= 0 && <DataError imageSrc="svg/purchase.svg" message={tr("nopurchases")} />}


            <AddPurchase
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                formPurchase={formPurchase}
                setFormPurchase={setFormPurchase}
                handleSubmit={handleSubmit}
                isEditing={isEditing}
                handleChange={handleChange}
                suppliers={suppliers}
                products={products}
                itemsList={itemsList}
                itemInput={itemInput}
                setItemInput={setItemInput}
                handleAddItem={handleAddItem}
                handleEditInvoiceItem={handleEditInvoiceItem}
                handleRemoveInvoiceItem={handleRemoveInvoiceItem}
                editingItemIndex={editingItemIndex}
                resetItemInput={resetItemInput}
            />
        </section>
    );
}
