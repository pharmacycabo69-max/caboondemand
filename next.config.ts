import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Put title, description, canonical and hreflang in <head> for every visitor instead of
  // streaming them into <body>: our metadata comes from in-memory data, so nothing is delayed,
  // and every crawler (not only Google) reads it where it expects it.
  htmlLimitedBots: /.*/,
  images: {
    // Large photos (experience banners) are resized and served as AVIF/WebP by next/image.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "www.cabosurprise.com", pathname: "/photos/**" }],
  },
};

export default nextConfig;
