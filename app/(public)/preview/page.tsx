// preview page for newly created UI components
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import Skeleton from "@/components/Skeleton";
import styles from "./page.module.css";

export default function PreviewPage() {
  return (
    <div className="page-content">
      <h2>Preview</h2>

      <h3>Avatar</h3>
      <div className={styles.row}>
        <Avatar name="alice" />
        <Avatar name="John" />
        <Avatar name="JohnDoe" />
        <Avatar name="MaryJaneWatson" />
      </div>

      <h3>Badge</h3>
      <div className={styles.row}>
        <Badge count={3} variant="primary" />
        <Badge count={12} variant="secondary" />
        <Badge count={99} variant="success" />
        <Badge count={150} variant="error" />
        <Badge count={0} />
      </div>

      <h3>Skeleton</h3>
      <div className={styles.grid}>
        <Skeleton />
        <Skeleton />
        <Skeleton />
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>
    </div>
  );
}
