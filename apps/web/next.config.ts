import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@gotoresume/shared', '@gotoresume/ats-engine'],
  serverExternalPackages: ['pdf-parse', 'mammoth', 'mongoose', 'bcryptjs'],
};

export default nextConfig;
