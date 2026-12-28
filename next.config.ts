import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const withMDX = createMDX({});

const nextConfig: NextConfig = {
  // Enable .mdx page extensions for Insights and Changelog
  pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],

  // The 5 pages are complete HTML files in public/site (copied from the approved draft).
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/site/index.html" },
        { source: "/:page(pricing|team|faq|contact)", destination: "/site/:page.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  // Addresses of earlier versions of the site, and the file names of the pages. The ones we may
  // use again one day are temporary, so that no browser remembers them.
  async redirects() {
    return [
      // The platform once lived under /app (docs/INTERFACE.md §1): saved links keep working.
      { source: "/app", destination: "https://app.thediligence.app", permanent: true },
      {
        source: "/app/:path*",
        destination: "https://app.thediligence.app/:path*",
        permanent: true,
      },
      { source: "/site/index.html", destination: "/", permanent: true },
      {
        source: "/site/:page(pricing|team|faq|contact).html",
        destination: "/:page",
        permanent: true,
      },
      { source: "/platform", destination: "/#platform", permanent: false },
      { source: "/security", destination: "/#safe", permanent: false },
      { source: "/about", destination: "/team", permanent: true },
      { source: "/method", destination: "/#how", permanent: false },
      { source: "/products", destination: "/#how", permanent: false },
      { source: "/solutions", destination: "/#how", permanent: false },
      { source: "/insights", destination: "/", permanent: false },
      { source: "/book", destination: "/contact", permanent: false },
    ];
  },

  // Security headers applied to every response
  async headers() {
    return [
      {
        // The font files carry a fingerprint in their name, so they never change.
        source: "/site/fonts/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default withMDX(nextConfig);
