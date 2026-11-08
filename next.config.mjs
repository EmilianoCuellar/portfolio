/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: false },
      { source: "/work", destination: "/#index", permanent: false }
    ];
  }
};
export default nextConfig;
