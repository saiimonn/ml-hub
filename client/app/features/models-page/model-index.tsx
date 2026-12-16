"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import type { Model } from "./types/models-page.types";
import Preview from "./preview";
import styles from "./library.module.css";

export type Entry = Pick<Model, "id" | "name" | "description">;
const Selection = createContext<{
  active: Entry | null;
  stage: HTMLDivElement | null;
  select: (entry: Entry | null) => void;
} | null>(null);

export function ModelIndex({ children }: { children: React.ReactNode }) {
  const [active, select] = useState<Entry | null>(null);
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  return (
    <div className={styles.index}>
      <div className={styles.list}>
        <Selection.Provider value={{ active, select, stage }}>
          {children}
        </Selection.Provider>
      </div>
      <figure className={styles.stage} aria-hidden="true">
        <div className={styles.stack} ref={setStage} />
        <figcaption style={{ visibility: active ? "visible" : "hidden" }}>
          <span>Sample preview</span>
          {active?.name}
        </figcaption>
      </figure>
    </div>
  );
}

const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

export function ModelLink({ model }: { model: Entry }) {
  // Streamed rows can hydrate after the preview stage has mounted.
  const hydrated = useSyncExternalStore(subscribe, onClient, onServer);
  const { active, select, stage } = useContext(Selection)!;
  return (
    <Link
      className={styles.row}
      href={"/models/" + model.id}
      data-active={model.id === active?.id}
      onMouseEnter={() => select(model)}
      onMouseLeave={() => select(null)}
      onFocus={() => select(model)}
      onBlur={() => select(null)}
    >
      {/* Keep each streamed model mounted so its wipe can reverse mid-transition. */}
      {hydrated &&
        stage &&
        createPortal(
          <div className={styles.layer} data-active={model.id === active?.id}>
            <Preview id={model.id} />
          </div>,
          stage,
        )}
      <div className={styles.thumb} aria-hidden="true">
        <Preview id={model.id} />
      </div>
      <div>
        <h2>{model.name}</h2>
        <p>{model.description}</p>
      </div>
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        <path d="M5 19 19 5M5 5h14v14" />
      </svg>
    </Link>
  );
}
