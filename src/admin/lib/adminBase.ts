/**
 * Where the staff console is mounted.
 *
 * The console ships in two shapes:
 *   1. inside the storefront build, reached at <storefront base>/admin - today's URL;
 *   2. as its own app (admin.html -> dist-admin/) served at the root of a subdomain
 *      such as admin.damdot.com, or under a subpath of any host.
 *
 * vite.config.ts injects `__ADMIN_BASE__`: `null` in the combined storefront build
 * (the console then sits under the storefront base + /admin) and the configured
 * path in the standalone admin build (VITE_ADMIN_BASE).
 *
 * Internal routes keep their historical /admin prefix, so the route table and the
 * navigation calls are unchanged; only the public prefix is translated here.
 */

declare const __ADMIN_BASE__: string | null;

const ROUTE_ROOT = '/admin';

const normalizeBase = (value: string): string => {
  const trimmed = (value || '').trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '');
};

const storefrontBase = ((import.meta.env?.BASE_URL as string | undefined) || '/').replace(/\/+$/, '');

/**
 * Public path prefix of the console, without a trailing slash:
 * '' at the root of its own host, '/staff' under a subpath, '/admin'
 * (or '/Dammdot-dashboard/admin' on GitHub Pages) when the storefront serves it.
 */
export const ADMIN_BASE = normalizeBase(__ADMIN_BASE__ ?? `${storefrontBase}/admin`);

/** Browser pathname -> internal console route ('/admin/orders/123'). */
export const stripAdminBase = (pathname: string): string => {
  const path = (pathname || '/').replace(/\/+$/, '') || '/';

  if (!ADMIN_BASE) {
    // Own host: /orders/123 is /admin/orders/123, and /admin/* keeps working too.
    if (path === '/admin' || path.startsWith('/admin/')) {
      const rest = path.slice('/admin'.length);
      return rest ? `${ROUTE_ROOT}${rest}` : ROUTE_ROOT;
    }
    return path === '/' ? ROUTE_ROOT : `${ROUTE_ROOT}${path}`;
  }

  if (path === ADMIN_BASE) return ROUTE_ROOT;
  if (path.startsWith(`${ADMIN_BASE}/`)) return `${ROUTE_ROOT}${path.slice(ADMIN_BASE.length)}`;
  return ROUTE_ROOT;
};

/** Internal console route -> browser pathname ('/admin/orders' -> '/orders'). */
export const toAdminPublicPath = (route: string): string => {
  const path = route.startsWith('/') ? route : `/${route}`;
  const internal = path.startsWith(ROUTE_ROOT)
    ? path
    : `${ROUTE_ROOT}${path === '/' ? '' : path}`;
  const relative = internal.slice(ROUTE_ROOT.length) || '/';
  if (!ADMIN_BASE) return relative;
  return relative === '/' ? ADMIN_BASE : `${ADMIN_BASE}${relative}`;
};
