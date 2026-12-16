import Link from "next/link";
import ModelPreview from "./model-preview";
import type { Sample } from "../landing-page/samples";
import { examples, viewLink, views, type View } from "./catalog";
import { ModelIndex, ModelLink, InputFilter, type Entry } from "./model-index";
import styles from "./library.module.css";

export default function Library(
  props:
    | { sample: Sample }
    | {
        filter: View;
        input: string;
        inputs: string[];
        models: Entry[];
        children: React.ReactNode;
      },
) {
  if ("sample" in props) {
    return (
      <section id="library">
        <div className="library-head">
          <h2>Featured models</h2>
          <Link href="/models" className="all-models">
            All models
          </Link>
        </div>
        <div className="models">
          {examples.map(({ id, name, description }) => (
            <Link key={id} href={"/models/" + id}>
              <ModelPreview id={id} sample={props.sample} />
              <div>
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
              <svg
                viewBox="0 0 20 20"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden
              >
                <path d="m8 5 5 5-5 5" />
              </svg>
            </Link>
          ))}
        </div>
      </section>
    );
  }
  const { filter, models, children, inputs, input } = props;
  return (
    <section id="library">
      <div className={styles.header}>
        <h1>Models</h1>
        <div className={styles.filters}>
          <nav aria-label="Model category">
            {(Object.keys(views) as View[]).map((key) => (
              <Link
                key={key}
                href={viewLink(key, input)}
                aria-current={filter === key ? "page" : undefined}
              >
                {views[key]}
              </Link>
            ))}
          </nav>
          <InputFilter inputs={inputs} input={input} />
        </div>
      </div>
      <ModelIndex key={filter + input} initial={models[0]}>
        <ModelRows models={models} />
        {children}
      </ModelIndex>
    </section>
  );
}

export function ModelRows({ models }: { models: Entry[] }) {
  return models.map((model) => (
    <ModelLink key={model.id} model={model} />
  ));
}
