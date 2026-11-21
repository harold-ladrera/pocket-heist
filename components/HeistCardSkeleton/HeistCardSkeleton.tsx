import styles from "./HeistCardSkeleton.module.css";

export default function HeistCardSkeleton() {
  return (
    <div className={styles.card} aria-busy="true" aria-label="Loading">
      <div className={styles.title} />
      <div className={styles.meta}>
        <div className={`${styles.line} ${styles.short}`} />
        <div className={`${styles.line} ${styles.short}`} />
        <div className={`${styles.line} ${styles.medium}`} />
      </div>
    </div>
  );
}
