import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Large photos (experience banners) are resized and served as AVIF/WebP by next/image.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "www.cabosurprise.com", pathname: "/photos/**" }],
  },
};

export default nextConfig;
