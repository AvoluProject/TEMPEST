import { routes } from './routes.js';

export function currentRoute() {
  const raw = window.location.hash.replace(/^#\\/?/, '').split('?')[0];
  return routes.some((route) => route.id === raw) ? raw : 'overview';
}

export function navigate(id) {
  const exists = routes.some((route) => route.id === id);
  const target = exists ? id : 'overview';
  if (currentRoute() === target) {
    window.dispatchEvent(new Event('tempest:navigate'));
    return;
  }
  window.location.hash = '/' + target;
}
