import styles from "./Tabs.module.css";

export default function Tabs({
  tabs = [],
  value,
  setValue,
  classess = "",
}) {
  return (
    <ul className={`${styles.tabs} ${classess}`}>
      {tabs.map((tab) => (
        <li key={tab.key}>
          <button
            type="button"
            className={[
              styles.tab,
              styles[tab.key],
              value === tab.key ? styles.isActive : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => setValue?.(tab.key)}
          >
            {tab.label}
          </button>
        </li>
      ))}
    </ul>
  );
}