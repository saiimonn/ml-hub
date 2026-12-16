import Link from "next/link";
import Hero from "./hero";
import styles from "./landing.module.css";

const features = [
  {
    id: "sentiment-analysis",
    title: "Edit a review",
    description:
      "Remove a word and see which phrases change the sentiment score.",
  },
  {
    id: "text-classifier",
    title: "Train a text classifier",
    description:
      "Give each category a few examples, then test a new message.",
  },
  {
    id: "digit-recognition#network",
    title: "Look inside a network",
    description:
      "Draw a digit and follow the pixels through 96 neurons to a prediction.",
  },
];
const steps = [
  [
    "Choose a model",
    "Pick a tool by input, or open the workbench to compare sample photos.",
  ],
  [
    "Add your input",
    "Write a sentence, upload a photo, draw a digit or start the camera. For training, add examples for each class.",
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
