/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    // Styles travel inside the page, so the first paint does not wait on separate stylesheet requests.
    inlineCss: true,
  },
  async headers() {
    return [
      {
        // Font files carry their version in the name.
        source: "/fonts/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
