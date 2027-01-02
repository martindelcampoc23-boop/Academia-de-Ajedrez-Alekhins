const { execSync } = require('child_process');

console.log('🚀 [Build] Generating Prisma Client...');
execSync('npx prisma generate', { stdio: 'inherit', env: process.env });

console.log('⚡ [Build] Compiling Next.js production build...');
execSync('npx next build', { stdio: 'inherit', env: process.env });
