import Link from "next/link";
import type { ReactNode } from "react";
import { algorithms } from "../models-page/catalog";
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
      <nav aria-label="Other algorithm lessons" className="flex flex-wrap gap-x-6 border-t border-[var(--line)] pt-3">
        {algorithms.filter(item => item.name !== title).map(item => (
          <Link key={item.id} className="py-3 text-[#ceb7ff] hover:underline" href={"/models/" + item.id}>
            {item.name} ↗
          </Link>
        ))}
        {title === "Random forest" && (
          <Link className="py-3 text-[#ceb7ff] hover:underline" href="/models/decision-tree">Decision tree ↗</Link>
        )}
      </nav>
    </main>
  );
}
