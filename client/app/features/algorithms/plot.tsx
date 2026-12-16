import type { ReactNode, PointerEvent } from "react";

export type Point = { x: number; y: number };

// The plotting rectangle spans 0–100 in both dimensions with y increasing up.
// The viewBox includes a gutter so marks on the edges stay visible.
export default function Plot({ label, children, onPlace, onMove, background }: {
  label: string;
  children: ReactNode;
  onPlace?: (point: Point) => void;
  onMove?: (point: Point) => void;
  background?: ReactNode;
}) {
  function position(event: PointerEvent<SVGSVGElement>) {
    const transform = event.currentTarget.getScreenCTM()!.inverse();
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform);
    const bound = (v: number) => Math.max(0, Math.min(100, Math.round(v * 10) / 10));
    return { x: bound(x), y: bound(100 - y) };
  }
  return (
    <svg viewBox="-4 -4 108 108" role="img" aria-label={label}
      style={{ width: "100%", maxWidth: 550, margin: "0 auto", display: "block",
        borderRadius: 10, background: "#111216", cursor: onPlace ? "crosshair" : undefined,
        touchAction: onMove ? "none" : "auto" }}
      onPointerDown={e => {
        if (!onPlace || !e.isPrimary || e.button !== 0) return;
        if (onMove) e.currentTarget.setPointerCapture(e.pointerId);
        onPlace(position(e));
      }}
      onPointerMove={e => {
        if (onMove && e.currentTarget.hasPointerCapture(e.pointerId)) onMove(position(e));
      }}
    >
      <g transform="translate(0 100) scale(1 -1)">
        {background}
        <g fill="none" stroke="#babbc6" strokeWidth=".17" opacity=".28">
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M0 ${10*i}h100 M${10*i} 0v100`} />
          ))}
        </g>
        {children}
      </g>
    </svg>
  );
}
