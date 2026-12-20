import styles from "./DataError.module.css";
import { useLanguage } from "../../context/LanguageContext";

export default function DataError({imageSrc, message}) {
    const { language, t } = useLanguage();
    
    return (
        <div
            dir={language === "ar" ? "rtl" : "ltr"}
            className={styles.dataErrorDiv}
        >
            <img src={imageSrc} />

            <strong className={styles.try}>
                {message}
            </strong>

        </div>
    )
}