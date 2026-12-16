import Link from "next/link";
import styles from "./footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <nav className={styles.links} aria-label="Footer">
          <Link href="/">Home</Link>
          <Link href="/playground">Workbench</Link>
          <Link href="/models">Models</Link>
          <a
            href="https://github.com/saiimonn/mlfolio"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <span aria-hidden="true">↗</span>
          </a>
          <a href="#top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </nav>
        <div className={styles.signature} aria-hidden="true">
          <svg viewBox="1 7 30 18" fill="currentColor">
            <path d="M1 25 10 7h6L7 25zm9 0 9-18h6l-9 18zm9 0 9-18 3 6-6 12z" />
          </svg>
          ML Hub
        </div>
      </div>
    </footer>
  );
}
