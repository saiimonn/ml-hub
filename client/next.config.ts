import type { NextConfig } from "next";
import { API_BASE_URL } from "./app/config/apiConfig";

const nextConfig: NextConfig = {
  devIndicators: false,
  reactCompiler: true,
  // Use the same upstream as the server-rendered library. Keep uploads as
  // multipart requests and limit forwarding to model details and inference.
  async rewrites() {
    return ["", "/infer"].map((suffix) => ({
      source: `/api/models/:id([a-z0-9-]+)${suffix}`,
      destination: `${API_BASE_URL}/models/:id${suffix}`,
    }));
  },
};

export default nextConfig;
