import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "uncensored.ai",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
