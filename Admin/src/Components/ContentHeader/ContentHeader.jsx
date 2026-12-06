import styles from "./ContentHeader.module.css";

export default function ContentHeader({
  title,
  subTitle,
  action,
  classess
}) {
  return (
    <header className={`${styles.header} ${classess}`}>
      <div className={styles.headerText}>
        <h2>{title}</h2>
        <p>{subTitle}</p>
      </div>

      <div className={styles.headerRight}>
        {action && (
          <div className={styles.headerAction}>{action}</div>
        )}
      </div>
    </header>
  );
}