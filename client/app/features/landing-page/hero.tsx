import Link from "next/link";
import Backdrop from "./backdrop";
import styles from "./landing.module.css";

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <Backdrop />
      <div className={styles.content}>
        <h1 id="hero-title" className={styles.wordmark}>
          ML Hub
        </h1>
        <div className={styles.caption}>
          <p>
            Experiment with computer vision using your camera, photos, or a
            quick sketch.
          </p>
          <div className={styles.actions}>
            <Link href="/playground" className="button primary">
              Open workbench
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden
              >
                <path d="M3 10h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
            <Link href="/models" className="button">
              All models
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
