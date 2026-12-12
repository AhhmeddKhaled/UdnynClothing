import styles from "./StatCard.module.css";
import { GoArrowUpRight } from "react-icons/go";
import { GoArrowDownLeft } from "react-icons/go";


export default function StatCard({
  title,
  value,
  description,
  icon,
  status,
  rate,
  rateStatus = true,
  classess
}) 
{

  return (
    <article className={`${styles[`card`]} ${classess} ${styles[`card-${status}`]}`}>
      <div className={styles.topCard}>
        <span className={`${styles.cardIcon} ${styles.cardIcon}${-status}`}>{icon}</span>
        <span className={styles.cardTitle}>{title}</span>
        <span className={styles.cardRate}>{rate} {rateStatus ? <GoArrowUpRight size={28} className="icon"/> : <GoArrowDownLeft size={24} className="icon"/>}</span>
      </div>

      <h3 className={styles.cardValue}>{value}</h3>

      <p className={styles.cardDescription}>{description}</p>
    </article>
  );
  
}