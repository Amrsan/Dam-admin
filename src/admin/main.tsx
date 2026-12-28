import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AdminApp } from './AdminApp.tsx';
import '../index.css';

/**
 * Entry module of the standalone staff console (admin.html).
 *
 * The storefront keeps its own entry (src/main.tsx) and still lazy-loads
 * AdminApp for the /admin URL, so a customer never downloads this bundle and
 * the console can be published on its own host without the storefront build.
 */
const container = document.getElementById('root');

if (!container) {
  throw new Error('admin.html is missing <div id="root">');
}

createRoot(container).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>,
);
