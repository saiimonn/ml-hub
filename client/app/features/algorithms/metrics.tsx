import type { ReactNode } from "react";

type Props = {
  running: boolean;
  items: { label: string; value: ReactNode }[];
};

export default function Metrics({ running, items }: Props) {
  return (
    <dl className="algo-values" aria-live={running ? "off" : "polite"} aria-atomic="true">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
