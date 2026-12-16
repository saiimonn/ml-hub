import Link from "next/link";
import Hero from "./hero";
import styles from "./landing.module.css";

const features = [
  {
    id: "network-playground",
    title: "Train a neural network",
    description:
      "Move a point or change a layer and watch the decision boundary shift.",
  },
  {
    id: "audio-classifier",
    title: "Compare two sounds",
    description:
      "Start with two chimes, then try an audio clip of your own.",
  },
  {
    id: "decision-tree",
    title: "Trace a decision",
    description:
      "Choose a table and follow each rule from the first split to a prediction.",
  },
];
const steps = [
  [
    "Choose a model",
    "Pick a tool by input, or open the workbench to compare sample photos.",
  ],
  [
    "Add your input",
    "Start with a sample or bring your own text, photo, sound or CSV. For classification, add examples for each class.",
  ],
  [
    "Explore the results",
    "Compare outlines with the original photo, inspect a prediction, or try another example to see what changes.",
  ],
];

export default function LandingPage() {
  return (
    <main className={styles.home}>
      <Hero />
      <section className={`wrap ${styles.features}`}>
        <h2>Try an experiment</h2>
        <div className={styles.columns}>
          {features.map(({ id, title, description }) => (
            <Link key={id} href={`/models/${id}`}>
              <h3>
                {title}
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden
                >
                  <path d="m8 5 5 5-5 5" />
                </svg>
              </h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className={`wrap ${styles.steps}`}>
        <h2>How it works</h2>
        <ol>
          {steps.map(([title, detail]) => (
            <li key={title}>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <Link href="/models" className="button primary">
          Try our models
        </Link>
      </section>
    </main>
  );
}
