"use client";

import { useState } from "react";
import { points, search } from "./model";
import styles from "./explorer.module.css";

const suggestions = ["Flying with luggage", "Sweet dessert", "Learn an instrument"];
const colors = ["#c0a0ff", "#80d6bf", "#8bbfff"];
const color = (id: number) => colors[Math.floor(id / 6)];
const extent = [0, 1].map(i => points.map(point => point.xy[i]));

function MapView({ query, selected }: { query?: number[]; selected?: number }) {
  // Fit the projected points without altering the ratio between the axes.
  const ranges = extent.map((values, i) => {
    const coords = query ? [...values, query[i]] : values;
    const low = Math.min(...coords), high = Math.max(...coords);
    return { center: (low + high) / 2, span: high - low };
  });
  const factor = Math.min(410 / ranges[0].span, 294 / ranges[1].span);
  const x = (v: number[]) => 240 + (v[0] - ranges[0].center) * factor;
  const y = (v: number[]) => 180 - (v[1] - ranges[1].center) * factor;
  const match = selected !== undefined && points[selected];
  return (
    <svg viewBox="0 0 480 360" className={styles.map} aria-label="Sentence map projected onto two principal components" role="img">
      <defs>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="1.2" fill="#393940" />
        </pattern>
      </defs>
      <rect width="480" height="360" fill="url(#dots)" />
      {query && match && (
        <line x1={x(query)} y1={y(query)} x2={x(match.xy)} y2={y(match.xy)}
          stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 4" />
      )}
      {points.map(({ xy, id, text }) => (
        <circle key={id} cx={x(xy)} cy={y(xy)} r="7" fill={color(id)} stroke="#111216" strokeWidth="1.7">
          <title>{text}</title>
        </circle>
      ))}
      {match && <circle cx={x(match.xy)} cy={y(match.xy)} r="12" fill="none" stroke="white" strokeWidth="2" />}
      {query && (
        <g transform={"translate(" + x(query) + " " + y(query) + ")"} fill="none" stroke="var(--accent)" strokeWidth="3">
          <path d="M0 -22 22 0 0 22 -22 0 Z" />
          <circle r="3" fill="var(--accent)" />
        </g>
      )}
    </svg>
  );
}

export default function Explorer() {
  const [query, setQuery] = useState(suggestions[0]);
  const [selected, setSelected] = useState<number>();
  const [all, setAll] = useState(false);
  const result = search(query);
  const match = result?.matches.find(p => p.id === selected) ?? result?.matches[0];
  function update(text: string) {
    setQuery(text);
    setSelected(undefined);
    setAll(false);
  }
  return (
    <div className={styles.lab}>
      <div className="panel">
        <label htmlFor="query" className="text-lg font-medium">Search 18 sentences</label>
        <input id="query" type="search" value={query} maxLength={240}
          placeholder="Try a phrase about food" onChange={e => update(e.target.value)} />
        <div className={styles.actions}>
          {suggestions.map(text => (
            <button className="button secondary" key={text} aria-pressed={text === query}
              onClick={() => update(text)}>{text}</button>
          ))}
        </div>
      </div>
      <div className="two-up">
        <section className="panel">
          <h2>Nearest sentences</h2>
          <p role="status">
            {result ? "Recognized words · " + result.known.join(", ")
              : query.trim() ? "No familiar words. Try a phrase about travel, food or music."
              : "Type a phrase to find similar sentences."}
          </p>
          {result && (
            <>
              <div className={styles.results}>
                {result.matches.slice(0, all ? points.length : 5).map(p => (
                  <button key={p.id} aria-pressed={match?.id === p.id}
                    onClick={() => setSelected(p.id)}>
                    <i style={{ backgroundColor: color(p.id) }} />
                    <span>{p.text}</span>
                    <strong>{p.score.toFixed(2)}</strong>
                    <b style={{ width: (100 * p.score) + "%", backgroundColor: color(p.id) }} />
                  </button>
                ))}
              </div>
              <button className="min-h-11 underline underline-offset-4" aria-expanded={all}
                onClick={() => { setAll(!all); setSelected(undefined); }}>{all ? "Show top five" : "Show all 18"}</button>
              <p>Higher cosine similarity means closer vectors. A score of 1 means the vectors point in the same direction.</p>
            </>
          )}
        </section>
        <section className="panel">
          <h2>Sentence map</h2>
          <div className={styles.key}>
            {["Travel", "Food", "Music"].map((topic, i) => (
              <span key={topic}><i style={{ backgroundColor: colors[i] }} />{topic}</span>
            ))}
            {result && <span><i className={styles.diamond} />Your query</span>}
          </div>
          <MapView selected={match?.id} query={result?.xy} />
          {match && <div aria-live="polite">Selected · {match.text}</div>}
          <p>Select a result to locate it on the map. The white ring marks the selection. Similar points can overlap.</p>
          <details>
            <summary>How the map works</summary>
            <p>The model counts which of 21 word groups contain each term. It averages those patterns into a sentence vector, ignoring repeated and unfamiliar words. Word order and negation are lost.</p>
            <p>Search uses all 21 dimensions. Principal component analysis (PCA) compresses the sample vectors onto two axes, so distances here are approximate.</p>
          </details>
        </section>
      </div>
    </div>
  );
}
