/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*`,
        basePath: false,
      },
    ];
  },
  images: {
    domains: ['tailwindui.com/*', 'flowbite.s3.amazonaws.com'],
  },
};

module.exports = nextConfig;
