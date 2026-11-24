"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, User } from "lucide-react";
import { formatDeadline, getTimeLeft } from "@/lib/heistTime";
import type { Heist } from "@/types/firestore";
import styles from "./HeistDetails.module.css";

interface HeistDetailsProps {
  heist: Heist;
}

const TICK_MS = 30 * 1000;

export default function HeistDetails({ heist }: HeistDetailsProps) {
  // keep the countdown fresh while the page is open
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  const timeLeft = getTimeLeft(heist.deadline, now);
  const isOverdue = timeLeft === "Overdue";

  return (
    <article className={styles.details}>
      <h2 className={styles.title}>{heist.title}</h2>

      <dl className={styles.meta}>
        <div className={styles.item}>
          <dt className={styles.label}>
            <User size={14} aria-hidden="true" />
            Assigned to
          </dt>
          <dd className={styles.recipient}>@{heist.assignedToCodename}</dd>
        </div>
        <div className={styles.item}>
          <dt className={styles.label}>
            <User size={14} aria-hidden="true" />
            Created by
          </dt>
          <dd className={styles.author}>@{heist.createdByCodename}</dd>
        </div>
        <div className={styles.item}>
          <dt className={styles.label}>
            <Calendar size={14} aria-hidden="true" />
            Deadline
          </dt>
          <dd>{formatDeadline(heist.deadline)}</dd>
        </div>
        <div className={styles.item}>
          <dt className={styles.label}>
            <Clock size={14} aria-hidden="true" />
            Time left
          </dt>
          <dd className={isOverdue ? styles.overdue : styles.timeLeft}>
            {timeLeft}
          </dd>
        </div>
      </dl>

      <section className={styles.description}>
        <h3 className={styles.label}>Details</h3>
        <p className={styles.body}>{heist.description}</p>
      </section>
    </article>
  );
}
