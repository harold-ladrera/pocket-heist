import { Clock8 } from "lucide-react";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.siteFooter}>
      <div className={styles.inner}>
        <p className={styles.brand}>
          P<Clock8 className={styles.logo} size={12} strokeWidth={2.75} />
          cket Heist
        </p>
        <p>Tiny missions. Big office mischief.</p>
        <p className={styles.copyright}>
          &copy; {new Date().getFullYear()} Pocket Heist. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
