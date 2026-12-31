import { useLanguage } from '../../context/LanguageContext';
import Button from '../Button/Button';
import styles from './FilterBox.module.css';

export default function FilterBox({ filterBox }) {

    const { t } = useLanguage();

    return (
        <div className={styles.filterBox}>
            <ul>
                {filterBox?.map((filter) => (
                    <li key={filter.key}>
                        <input type='checkbox' id='check' />
                        <label htmlFor='check'>
                            {filter.label}
                        </label>
                    </li>
                ))}
            </ul>

            <div className={styles.actions}>
                <Button variant='primary'>
                    {t("common", "confirm")}
                </Button>
                <Button variant='text'>
                    {t("common", "cancel")}
                </Button>
            </div>

        </div>
    )
}