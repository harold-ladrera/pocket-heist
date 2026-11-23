import styles from "./Badge.module.css";

type BadgeVariant = "primary" | "secondary" | "success" | "error";

interface BadgeProps {
  count: number;
  variant?: BadgeVariant;
}

const MAX_COUNT = 99;

export default function Badge({ count, variant = "primary" }: BadgeProps) {
  if (!count || count <= 0) return null;

  const label = count > MAX_COUNT ? `${MAX_COUNT}+` : String(count);

  return <span className={`${styles.badge} ${styles[variant]}`}>{label}</span>;
}
