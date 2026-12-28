import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

/** Vite joins asset URLs onto `base`, so it has to end with a slash. */
const withTrailingSlash = (value: string) => (value.endsWith('/') ? value : `${value}/`);

/** Accept '/', '/staff', 'staff' and 'https://admin.damdot.com'. */
const normalizeBase = (value: string): string => {
  const trimmed = (value || '').trim();
  if (!trimmed) return '/';
  if (/^https?:\/\//i.test(trimmed)) return withTrailingSlash(trimmed);
  return withTrailingSlash(trimmed.startsWith('/') ? trimmed : `/${trimmed}`);
};

/** Path part of a base: the runtime route prefix when the base is a full URL. */
const basePath = (value: string): string => {
  const normalized = normalizeBase(value);
  if (!/^https?:\/\//i.test(normalized)) return normalized;
  try {
    return new URL(normalized).pathname || '/';
  } catch {
    return '/';
  }
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const readEnv = (key: string) => process.env[key] ?? env[key];

  // `admin` builds the staff console on its own (admin.html -> dist-admin/).
  const isAdminBuild = mode === 'admin';

  // GitHub Pages serves project sites from https://<user>.github.io/<repo>/.
  // Only the `pages` build mode uses that subdirectory; the regular build
  // (Express/self-hosting) and the dev server stay at the domain root.
  const storefrontBase =
    mode === 'pages' ? normalizeBase(readEnv('VITE_BASE_PATH') || '/Dammdot-dashboard/') : '/';

  // Where the console is published when it stands alone: '/' for
  // https://admin.damdot.com, '/staff' for a subpath on any host. Only the
  // standalone admin build uses it; inside the storefront build the console
  // always sits at <storefront base>/admin so today's /admin URL keeps working.
  const adminBase = normalizeBase(readEnv('VITE_ADMIN_BASE') || '/');

  return {
    base: isAdminBuild ? adminBase : storefrontBase,
    define: {
      // null -> the console derives its prefix from the storefront base + /admin.
      __ADMIN_BASE__: JSON.stringify(isAdminBuild ? basePath(adminBase) : null),
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      outDir: isAdminBuild ? 'dist-admin' : 'dist',
      rollupOptions: {
        // index.html = storefront, admin.html = staff console. The admin build
        // emits the console alone, so no storefront module can reach it.
        input: isAdminBuild
          ? { admin: path.resolve(__dirname, 'admin.html') }
          : {
              main: path.resolve(__dirname, 'index.html'),
              admin: path.resolve(__dirname, 'admin.html'),
            },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
