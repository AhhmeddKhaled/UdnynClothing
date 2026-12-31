import FlyContainer from "../../../Components/FlyContainer/FlyContainer";
import { Form, FieldInputGroup } from "../../../Components/Form/Form";
import { useLanguage } from "../../../context/LanguageContext";
import styles from "./AddSuppliers.module.css";

export default function AddSuppliers(
    {
        isOpen,
        setIsOpen,
        supplierForm,
        setSupplierForm,
        handleSubmit,
        supplierNameRef,
        supplierPhoneRef,
        supplierEmailRef
    }
) {

    const { t } = useLanguage();

    const tr = (value) => t("suppliers", value);

    return (
        <FlyContainer
            isOpen={isOpen}
            setIsOpen={setIsOpen}
        >
            <Form onSubmit={(e) => handleSubmit(e, setIsOpen)}>

                <FieldInputGroup
                    label={{
                        name: tr("name")
                    }}
                    inputOptions={{
                        value: supplierForm.name,
                        id: "name",
                        ref: supplierNameRef,
                        onChange: (e) => setSupplierForm({
                            ...supplierForm,
                            name: e.target.value
                        })
                    }}
                />
                <FieldInputGroup
                    label={{
                        name: tr("phone")
                    }}
                    inputOptions={{
                        value: supplierForm.phone,
                        id: "phone",
                        ref: supplierPhoneRef,
                        onChange: (e) => setSupplierForm({
                            ...supplierForm,
                            phone: e.target.value
                        })
                    }}
                />
                <FieldInputGroup
                    label={{
                        name: tr("email")
                    }}
                    inputOptions={{
                        value: supplierForm.email,
                        ref: supplierEmailRef,
                        id: "email",
                        onChange: (e) => setSupplierForm({
                            ...supplierForm,
                            email: e.target.value
                        })
                    }}
                />

                <FieldInputGroup
                    label={{
                        name: tr("address")
                    }}
                    inputOptions={{
                        value: supplierForm.address,
                        id: "address",
                        onChange: (e) => setSupplierForm({
                            ...supplierForm,
                            address: e.target.value
                        })
                    }}
                />

                <FieldInputGroup
                    label={{
                        name: tr("note")
                    }}
                    inputOptions={{
                        value: supplierForm.note,
                        onChange: (e) => setSupplierForm({
                            ...supplierForm,
                            note: e.target.value
                        })
                    }}
                />
                <FieldInputGroup
                    inputOptions={{
                        type: "submit",
                        value: t("common", "send"),
                    }}
                />

            </Form>
        </FlyContainer>
    )
}