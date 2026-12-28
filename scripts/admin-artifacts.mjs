/**
 * Static-hosting artifacts for the standalone staff console (dist-admin/).
 *
 * - index.html: the host serves the console at the root of the domain
 *   (admin.damdot.com/), but Vite emits the entry as admin.html. A copy named
 *   index.html makes the root URL work on any static host.
 * - 404.html: static hosts have no rewrites, so a direct visit to /orders/123
 *   returns 404.html; serving the console there lets the client router take over.
 * - .nojekyll: stops GitHub Pages' Jekyll step from dropping files/folders that
 *   begin with "_".
 * - CNAME: written only when VITE_ADMIN_CNAME is set (GitHub Pages custom domain).
 */
import { access, copyFile, writeFile } from 'node:fs/promises';

const distDir = new URL('../dist-admin/', import.meta.url);

await access(new URL('admin.html', distDir));
await copyFile(new URL('admin.html', distDir), new URL('index.html', distDir));
await copyFile(new URL('admin.html', distDir), new URL('404.html', distDir));
await writeFile(new URL('.nojekyll', distDir), '');

const cname = (process.env.VITE_ADMIN_CNAME || '').trim();
if (cname) {
  await writeFile(new URL('CNAME', distDir), `${cname}\n`);
  console.log(`[admin] Created dist-admin/CNAME for ${cname}`);
}

console.log('[admin] Created dist-admin/index.html, dist-admin/404.html and dist-admin/.nojekyll');
