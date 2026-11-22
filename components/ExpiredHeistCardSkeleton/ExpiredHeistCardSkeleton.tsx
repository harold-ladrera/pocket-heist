import styles from "./ExpiredHeistCardSkeleton.module.css";

export default function ExpiredHeistCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.titleRow}>
        <div className={styles.title} />
        <div className={styles.info} />
      </div>
      <div className={styles.meta} />
    </div>
  );
}
