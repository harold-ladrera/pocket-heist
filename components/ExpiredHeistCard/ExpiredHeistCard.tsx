import Link from "next/link";
import { Calendar, CircleCheck, CircleX, User } from "lucide-react";
import { formatDeadline } from "@/lib/heistTime";
import type { Heist } from "@/types/firestore";
import styles from "./ExpiredHeistCard.module.css";

interface ExpiredHeistCardProps {
  heist: Heist;
}

export default function ExpiredHeistCard({ heist }: ExpiredHeistCardProps) {
  const succeeded = heist.finalStatus === "success";
  const StatusIcon = succeeded ? CircleCheck : CircleX;
  const statusClass = succeeded ? styles.success : styles.failure;
  const titleId = `expired-heist-title-${heist.id}`;

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <div className={styles.titleRow}>
        <div className={styles.titleGroup}>
          <StatusIcon
            className={`${styles.statusIcon} ${statusClass}`}
            size={16}
            aria-hidden="true"
          />
          <Link
            id={titleId}
            href={`/heists/${heist.id}`}
            className={styles.title}
          >
            {heist.title}
          </Link>
        </div>
        <div className={styles.info}>
          <p className={styles.row}>
            <Calendar size={12} aria-hidden="true" />
            <span>{formatDeadline(heist.deadline) || "Unknown date"}</span>
          </p>
          <span className={`${styles.badge} ${statusClass}`}>
            {succeeded ? "SUCCESS" : "FAILED"}
          </span>
        </div>
      </div>

      <div className={styles.meta}>
        <p className={styles.row}>
          <User size={12} aria-hidden="true" />
          <span>To:</span>
          <span className={styles.recipient}>
            @{heist.assignedToCodename || "Unknown"}
          </span>
        </p>
        <p className={styles.row}>
          <User size={12} aria-hidden="true" />
          <span>By:</span>
          <span className={styles.author}>
            @{heist.createdByCodename || "Unknown"}
          </span>
        </p>
      </div>
    </article>
  );
}
