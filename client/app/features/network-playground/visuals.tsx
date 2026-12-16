import { useEffect, useRef } from "react";
import { evaluator, type Network, type Point } from "./model";
import styles from "./playground.module.css";

const colors = ["#c3acff", "#f3b665"];

export function Boundary({
  network,
  points,
  selected,
  place,
}: {
  network: Network;
  points: Point[];
  selected: number;
  place: (x: number, y: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current!.getContext("2d");
    if (!ctx) return;
    const { predict } = evaluator(network);
    const size = ctx.canvas.width;
    const image = ctx.createImageData(size, size);
    const { data } = image;
    const above = new Float32Array(size);
    for (let y = 0; y < size; y++) {
      let left = 0;
      for (let x = 0; x < size; x++) {
        const p =
          predict((2 * x) / (size - 1) - 1, 1 - (2 * y) / (size - 1)) - 0.5;
        const edge = (x > 0 && p * left < 0) || (y > 0 && p * above[x] < 0);
        above[x] = left = p;
        const strength = Math.sqrt(Math.abs(2 * p));
        const i = (y * size + x) * 4;
        data[i] = edge ? 230 : 33 + strength * (p < 0 ? 51 : 104);
        data[i + 1] = edge ? 224 : 31 + strength * (p < 0 ? 33 : 59);
        data[i + 2] = edge ? 240 : 43 + strength * (p < 0 ? 108 : 1);
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }, [network]);
  return (
    <div
      className={styles.map}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        place(
          (2 * (e.clientX - rect.left)) / rect.width - 1,
          1 - (2 * (e.clientY - rect.top)) / rect.height,
        );
      }}
    >
      <canvas ref={canvas} width={104} height={104} aria-hidden="true" />
      <svg
        viewBox="-100 -100 200 200"
        role="img"
        aria-label="Decision boundary. Violet regions predict circles and gold regions predict diamonds."
      >
        <path
          d="M-100 0 H100 M0 -100 V100"
          stroke="white"
          opacity=".25"
          strokeDasharray="2 2"
          strokeWidth=".6"
        />
        {points.map(({ x, y, label }, i) => (
          <g
            key={i}
            transform={`translate(${100 * x} ${-100 * y})`}
            fill={colors[label]}
            stroke="#16141d"
            strokeWidth="0.8"
          >
            {i === selected && <circle r="4.3" fill="none" stroke="white" />}
            {label === 0 ? (
              <circle r="2.55" />
            ) : (
              <path d="M0 -3.4L3.4 0L0 3.4L-3.4 0Z" />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function Connections({ network }: { network: Network }) {
  const sizes = [2, ...network.map((layer) => layer.length)];
  function position(layer: number, index: number) {
    return {
      x: 12 + (layer * 336) / network.length,
      y: 80 + 19 * (index - (sizes[layer] - 1) / 2),
    };
  }
  return (
    <svg
      className={styles.diagram}
      viewBox="0 0 360 160"
      role="img"
      aria-label={`2 inputs, ${network.length - 1} hidden ${network.length === 2 ? "layer" : "layers"} with ${network[0].length} neurons each, 1 output`}
    >
      {network.map((layer, l) =>
        layer.map((row, j) =>
          row.slice(0, -1).map((w, k) => {
            const a = position(l, k),
              b = position(l + 1, j);
            return (
              <line
                key={k}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={colors[Number(w > 0)]}
                strokeOpacity={Math.min(0.8, 0.08 + Math.abs(w) * 0.48)}
                strokeWidth={Math.min(3, 0.5 + Math.abs(w))}
              />
            );
          }),
        ),
      )}
      {sizes.map((n, l) =>
        Array.from({ length: n }, (_, j) => {
          const { x, y } = position(l, j);
          return (
            <circle
              key={j}
              cx={x}
              cy={y}
              r={6}
              stroke="#e5e1ef"
              strokeWidth={1.4}
              fill={
                l === 0
                  ? colors[0]
                  : l === network.length
                    ? colors[1]
                    : "#282631"
              }
            />
          );
        }),
      )}
    </svg>
  );
}
