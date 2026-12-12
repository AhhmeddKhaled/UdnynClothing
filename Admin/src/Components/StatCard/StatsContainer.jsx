import styles from "./StatCard.module.css";

export default function StatsContainer({children}) {

    return (
        <section className={styles.statsContainer}>
            {children}
        </section>
    )
}