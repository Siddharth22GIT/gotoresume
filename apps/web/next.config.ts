import fs from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// Load root monorepo .env / .env.local so env vars work whether placed at root or in apps/web
function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const monorepoRoot = path.resolve(process.cwd(), '..', '..');
loadEnvFile(path.join(monorepoRoot, '.env.local'));
loadEnvFile(path.join(monorepoRoot, '.env'));

const nextConfig: NextConfig = {
  transpilePackages: ['@gotoresume/shared', '@gotoresume/ats-engine'],
  serverExternalPackages: ['pdf-parse', 'mammoth', 'mongoose', 'bcryptjs'],
};

export default nextConfig;
