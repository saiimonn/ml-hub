"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <header className="mast">
      <nav
        className="wrap"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setOpen(false);
            document.getElementById("menu")?.focus();
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="currentColor"
            aria-hidden
          >
            <path d="M1 25 10 7h6L7 25zm9 0 9-18h6l-9 18zm9 0 9-18 3 6-6 12z" />
          </svg>
          ML Hub
        </Link>
        <button
          id="menu"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          Menu{" "}
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d={open ? "M3 3l12 12M3 15 15 3" : "M2 6h14M2 12h14"} />
          </svg>
        </button>
        <div id="navigation" className={open ? "open" : ""}>
          <Link
            href="/"
            onClick={() => setOpen(false)}
            aria-current={path === "/" ? "page" : undefined}
          >
            Home
          </Link>
          <Link
            href="/playground"
            onClick={() => setOpen(false)}
            aria-current={path === "/playground" ? "page" : undefined}
          >
            Workbench
          </Link>
          <Link
            href="/models"
            onClick={() => setOpen(false)}
            aria-current={path.startsWith("/models") ? "page" : undefined}
          >
            Models
          </Link>
          <a
            className="github"
            href="https://github.com/saiimonn/mlfolio"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden
            >
              <path d="M12 .7A11.6 11.6 0 0 0 8.33 23.3c.58.1.8-.25.8-.56v-2.16c-3.24.7-3.92-1.38-3.92-1.38-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.73 1.26 3.4.96.1-.76.4-1.26.74-1.55-2.58-.3-5.3-1.29-5.3-5.75 0-1.27.45-2.31 1.2-3.13-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.2 1.2a11.1 11.1 0 0 1 5.82 0c2.22-1.51 3.2-1.2 3.2-1.2.64 1.6.24 2.78.12 3.08a4.5 4.5 0 0 1 1.2 3.13c0 4.47-2.72 5.45-5.31 5.74.42.36.79 1.07.79 2.16v3.19c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
            </svg>
            <span>GitHub ↗</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
