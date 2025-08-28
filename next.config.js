/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_OPENAI_ENABLED: process.env.OPENAI_API_KEY ? '1' : ''
  }
};
module.exports = nextConfig;
