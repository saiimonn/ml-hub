export interface Model {
  id: string;
  name: string;
  description: string;
  type: string;
  version: string;
  category: string;
  inputType: string;
  outputType: string;
}
export interface ModelOutput {
  preview?: string;
  edge_ratio?: number;
  colors?: { hex: string; rgb: number[]; percentage: number }[];
  total_colors_detected?: number;
  dominant_color?: string;
  detection_found?: boolean;
  color_detected?: string;
  annotated_image?: string;
}
