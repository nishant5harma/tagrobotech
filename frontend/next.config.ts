import type { NextConfig } from "next";

const API_URL = process.env.API_PROXY_URL || "http://localhost:4000";

const nextConfig: NextConfig = {
  // Blog posts deleted from the CMS, sent to the closest live page.
  async redirects() {
    return [
      {
        source: "/blog/far-verification-playbook",
        destination: "/blog/fixed-asset-verification-checklist",
        permanent: true,
      },
      {
        source: "/blog/fixed-assets-management",
        destination: "/solutions/ams-applications",
        permanent: true,
      },
      {
        source: "/blog/future-of-rfid",
        destination: "/solutions/rfid-asset-tracking",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_URL}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${API_URL}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
