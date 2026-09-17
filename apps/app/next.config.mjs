/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
  async redirects() {
    /* The subscription tab was removed; keep old links working. */
    return [
      {
        source: "/profile/subscription",
        destination: "/profile/statistics",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    /* Same-origin /api/* traffic is proxied to the NestJS service so the
     * __session cookie stays first-party. The /api marker is STRIPPED
     * here: the API is served from the root of its own origin
     * (API_INTERNAL_URL, e.g. https://api.keydown.io), so /api/auth/me
     * maps to https://api.keydown.io/auth/me — no duplicate /api. */
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.API_INTERNAL_URL ?? "http://localhost:8080"}/:path*`,
      },
    ];
  },
};

export default nextConfig;
