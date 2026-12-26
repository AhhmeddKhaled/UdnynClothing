import { useLanguage } from "../context/LanguageContext";

export default function useTranslate() {
    const { t } = useLanguage();

    return (page, word) => t(page, word);
}