import { Clock8 } from "lucide-react";
import styles from "./Loader.module.css";

export default function Loader() {
  return (
    <div className={styles.loader} role="status" aria-label="Loading">
      <Clock8 className={styles.spinner} size={40} strokeWidth={2.75} />
    </div>
  );
}
