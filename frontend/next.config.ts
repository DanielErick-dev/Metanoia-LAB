import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/ingles/situacoes/:path*", destination: "/ingles/praticar", permanent: false }];
  },
};

export default nextConfig;
