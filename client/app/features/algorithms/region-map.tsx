import type { decisionRegions } from "./regions";

export const regionColors = { A: "#c7a5ff", B: "#56dec6", tie: "#bec2cd" };

export default function RegionMap({ regions }: { regions: ReturnType<typeof decisionRegions> }) {
  return (
    <g opacity=".24" shapeRendering="crispEdges">
      <path d={regions.A} fill={regionColors.A} />
      <path d={regions.B} fill={regionColors.B} />
      {regions.tie && <path d={regions.tie} fill={regionColors.tie} />}
    </g>
  );
}
