const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const isValidDate = (date?: Date): date is Date =>
  date instanceof Date && !Number.isNaN(date.getTime());

// e.g. "Dec 5, 05:00 PM"
export function formatDeadline(deadline?: Date): string {
  if (!isValidDate(deadline)) return "";

  return deadline.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// "4h 42m" under a day, "1d 6h" from a day up, "Overdue" once passed
export function getTimeLeft(deadline?: Date, now: Date = new Date()): string {
  if (!isValidDate(deadline)) return "Overdue";

  const remaining = deadline.getTime() - now.getTime();
  if (remaining <= 0) return "Overdue";

  if (remaining >= DAY_MS) {
    const days = Math.floor(remaining / DAY_MS);
    const hours = Math.floor((remaining % DAY_MS) / HOUR_MS);
    return `${days}d ${hours}h`;
  }

  const hours = Math.floor(remaining / HOUR_MS);
  const minutes = Math.floor((remaining % HOUR_MS) / MINUTE_MS);
  return `${hours}h ${minutes}m`;
}
