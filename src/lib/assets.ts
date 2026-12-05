/**
 * Resolves a public asset path (e.g. "/images/hero-gathering.jpg") against Vite's BASE_URL
 * so assets work both at root "/" and on GitHub Pages subpaths ("/gen-z-for-mk/").
 * External URLs (https://, http://, data:) are returned unchanged.
 */
export function assetUrl(path?: string | null, fallback?: string): string {
  const target = path?.trim() || fallback?.trim() || '';
  if (!target) return '';
  if (/^(https?:|data:|blob:)/i.test(target)) {
    return target;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = target.startsWith('/') ? target.slice(1) : target;
  return `${normalizedBase}${normalizedPath}`;
}
