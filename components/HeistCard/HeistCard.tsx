import Link from "next/link";
import { Calendar, Clock, User } from "lucide-react";
import { formatDeadline, getTimeLeft } from "@/lib/heistTime";
import type { Heist } from "@/types/firestore";
import styles from "./HeistCard.module.css";

interface HeistCardProps {
  heist: Heist;
}

export default function HeistCard({ heist }: HeistCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.titleRow}>
        <Link href={`/heists/${heist.id}`} className={styles.title}>
          {heist.title}
        </Link>
        <Clock className={styles.clock} size={16} aria-hidden="true" />
      </div>

      <div className={styles.meta}>
        <p className={styles.row}>
          <User size={12} aria-hidden="true" />
          <span>To:</span>
          <span className={styles.recipient}>@{heist.assignedToCodename}</span>
        </p>
        <p className={styles.row}>
          <User size={12} aria-hidden="true" />
          <span>By:</span>
          <span className={styles.author}>@{heist.createdByCodename}</span>
        </p>
        <p className={styles.row}>
          <Calendar size={12} aria-hidden="true" />
          <span>{formatDeadline(heist.deadline)}</span>
          <span aria-hidden="true">•</span>
          <span className={styles.timeLeft}>{getTimeLeft(heist.deadline)}</span>
        </p>
      </div>
    </article>
  );
}
