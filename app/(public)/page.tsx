// this page should be used only as a splash page to decide where a user should be navigated to
// when logged in --> to /heists
// when not logged in --> to /login

import { Clock8 } from "lucide-react";

export default function Home() {
  return (
    <div className="center-content">
      <div className="page-content">
        <h1>
          P<Clock8 className="logo" strokeWidth={2.75} />
          cket Heist
        </h1>
        <div>Small heists. Big mischief.</div>
        <p>
          Welcome to Pocket Heist, the secret game your whole office is already
          playing. Assemble your crew, pick a harmless target, and pull off
          pocket-sized capers like swapping the stapler or hiding the good
          markers. Log your missions, keep score, and see who&apos;s the
          sneakiest operative on the team.
        </p>
      </div>
    </div>
  );
}
