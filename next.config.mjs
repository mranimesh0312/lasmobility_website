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
  // The server does not need to announce what it runs on.
  poweredByHeader: false,
  async headers() {
    return [
      {
        // Every response: files are read as the type they are sent as, other sites cannot put
        // these pages in a frame, links out carry the address of the site only (not the page),
        // and the pages may not ask for the camera, the microphone or the visitor's location.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // Font files carry their version in the name.
        source: "/fonts/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
