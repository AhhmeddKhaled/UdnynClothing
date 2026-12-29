import FlyContainer from "../../../Components/FlyContainer/FlyContainer";
import { Form, FieldInputGroup } from "../../../Components/Form/Form";
import { useLanguage } from "../../../context/LanguageContext";
// import styles from "./AddSupplier.modulee.css";

export default function AddSuppliers(
    {
        isOpen,
        setIsOpen,
        supplierForm,
        setSupplierForm,
        handleSubmit
    }
) {

    const { t } = useLanguage();

    const tr = (value) => t("suppliers", value);

    return (
        <FlyContainer
            isOpen={isOpen}
            setIsOpen={setIsOpen}
        >
            <Form onSubmit={(e) => handleSubmit(e)}>
                <FieldInputGroup
                    label={{
                        name: tr("name")
                    }}
                    inputOptions={{
                        value: supplierForm.name,
                        onchange: (e) => setSupplierForm({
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
                        onchange: (e) => setSupplierForm({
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
                        onchange: (e) => setSupplierForm({
                            ...supplierForm,
                            email: e.target.value
                        })
                    }}
                />
                <FieldInputGroup
                    label={{
                        name: tr("note")
                    }}
                    inputOptions={{
                        value: supplierForm.email,
                        onchange: (e) => setSupplierForm({
                            ...supplierForm,
                            note: e.target.value
                        })
                    }}
                />

                 <FieldInputGroup
                    inputOptions={{
                        type: "submit",
                        value: tr("send"),
                    }}
                />

            </Form>
        </FlyContainer>
    )
}