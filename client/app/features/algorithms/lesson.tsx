import Link from "next/link";
import type { ReactNode } from "react";
import "./lesson.css";

export default function Lesson({ title, intro, steps, uses, limits, tryThis, children }: {
  title: string;
  intro: string;
  steps: string[];
  uses: string;
  limits: string;
  tryThis: string;
  children: ReactNode;
}) {
  return (
    <main className="wrap workspace algorithm">
      <header>
        <Link href="/models/visualize">← Visualizers</Link>
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      <details className="algo-guide">
        <summary>How it works and when to use it</summary>
        <div>
          <section>
            <h2>How it works</h2>
            <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
          </section>
          <section>
            <h2>Best uses</h2>
            <p>{uses}</p>
            <h2>Limitations</h2>
            <p>{limits}</p>
          </section>
        </div>
      </details>
      {children}
      <aside className="algo-challenge">
        <h2>Try this</h2>
        <p>{tryThis}</p>
      </aside>
    </main>
  );
}
