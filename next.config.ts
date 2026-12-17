import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Only the hosts whose originals are too large to send as they are.
    remotePatterns: [
      { protocol: "https", hostname: "assets.science.nasa.gov" },
      { protocol: "https", hostname: "apod.nasa.gov" },
      { protocol: "https", hostname: "epic.gsfc.nasa.gov", pathname: "/archive/**" },
      { protocol: "https", hostname: "mars.nasa.gov" },
      { protocol: "https", hostname: "gibs.earthdata.nasa.gov", pathname: "/wms/**" },
    ],
    deviceSizes: [480, 750, 1080, 1440, 1920],
    // NASA never changes a published file, so optimized copies can live long.
    minimumCacheTTL: 2_678_400,
  },
};

export default nextConfig;
