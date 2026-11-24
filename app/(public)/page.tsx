// splash/welcome page for visitors without an account.
// logged-in users are redirected to /heists by the (public) layout.

import Link from "next/link";
import { Clock8 } from "lucide-react";

import styles from "./page.module.css";

const missions = [
  {
    name: "Relocate the good markers",
    meta: "Target: the whiteboard tray",
    status: "Pulled off",
    tone: styles.done,
  },
  {
    name: "Swap the stapler for a red one",
    meta: "Target: Dana's desk",
    status: "In progress",
    tone: styles.active,
  },
  {
    name: "Replace the break room mug with a tiny one",
    meta: "Target: the kettle shelf",
    status: "Foiled",
    tone: styles.foiled,
  },
];

const steps = [
  {
    title: "Assemble your crew",
    text: "Sign up and get your team in on the secret.",
  },
  {
    title: "Pick a harmless target",
    text: "A stapler, a mug, a stash of markers. Nothing that breaks and nobody who minds.",
  },
  {
    title: "Pull it off and log it",
    text: "Record the mission, keep score, and see who's the sneakiest operative.",
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.intro}>
          <div className={styles.brand}>
            P<Clock8 className="logo" strokeWidth={2.75} />
            cket Heist
          </div>
          <h1 className={styles.title}>
            Think small.
            <span>Steal big laughs.</span>
          </h1>
          <p className={styles.lead}>
            The secret game your whole office is already playing. Plan
            pocket-sized capers, log your missions, and keep score.
          </p>
          <div className={styles.actions}>
            <Link href="/signup" className={`btn-gradient ${styles.cta}`}>
              Register
            </Link>
            <p className={styles.login}>
              Already a member? <Link href="/login">Log in</Link>
            </p>
          </div>
        </div>

        <div className={styles.log} aria-label="Example mission log">
          <div className={styles.logHeader}>
            <span className={styles.logTitle}>Mission log</span>
            <span>3 missions this week</span>
          </div>
          {missions.map((mission, i) => (
            <div
              key={mission.name}
              className={styles.entry}
              style={{ "--i": i } as React.CSSProperties}
            >
              <div>
                <div className={styles.entryName}>{mission.name}</div>
                <div className={styles.entryMeta}>{mission.meta}</div>
              </div>
              <span className={`${styles.status} ${mission.tone}`}>
                {mission.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.steps} aria-label="How it works">
        {steps.map((step, i) => (
          <div key={step.title} className={styles.step}>
            <span className={styles.stepNumber}>{i + 1}</span>
            <h2 className={styles.stepTitle}>{step.title}</h2>
            <p className={styles.stepText}>{step.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
