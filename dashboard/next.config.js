/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // The read-only demo reads demo_state/ at runtime; make sure it ships
    // with every serverless function on Vercel.
    outputFileTracingIncludes: { "/**/*": ["./demo_state/**/*"] },
  },
};

module.exports = nextConfig;
