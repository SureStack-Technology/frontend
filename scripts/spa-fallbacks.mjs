// Static hosts that cannot rewrite to index.html still need real files for
// client-side routes. Copy the built index.html into each route directory so
// direct requests and refreshes resolve instead of returning 404.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROUTES = ['risk', 'thesis', 'dashboard', 'documents', 'admin/users'];

const dist = path.resolve('dist');
const source = path.join(dist, 'index.html');

if (!existsSync(source)) {
  console.error('[spa-fallbacks] dist/index.html not found — run vite build first.');
  process.exit(1);
}

const html = await readFile(source, 'utf8');

for (const route of ROUTES) {
  const directory = path.join(dist, route);
  const canonical = `https://surestack.tech/${route}`;
  const routeHtml = html.replace(
    /<link rel="canonical" href="[^"]*"\/>/,
    `<link rel="canonical" href="${canonical}"/>`,
  );

  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), routeHtml);
}

console.log(`[spa-fallbacks] wrote index.html for ${ROUTES.length} routes.`);
