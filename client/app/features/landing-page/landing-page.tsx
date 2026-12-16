import Link from "next/link";
import Hero from "./hero";
import styles from "./landing.module.css";

const features = [
  {
    id: "image-classifier",
    title: "Trainable models",
    description:
      "Teach a classifier to recognize your own categories using photos or webcam snapshots.",
  },
  {
    id: "color-analyzer",
    title: "Image analysis",
    description:
      "Extract a color palette from a photo and see how much of the image each color covers.",
  },
  {
    id: "object-detection",
    title: "Live detection",
    description:
      "Point your camera at everyday objects and see their labels and confidence scores.",
  },
];
const steps = [
  [
    "Choose a model",
    "Start with a sample image or pick a tool from the model library.",
  ],
  [
    "Add your input",
    "Upload a photo, draw a digit, or start the camera. For a trainable model, add examples for each class.",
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
        <h2>Features</h2>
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
