// Canonical origin of the production site, from astro.config.mjs `site`.
const configured = (import.meta.env.SITE ?? "https://www.sinocrypt.org").toString();
export const SITE_URL = configured.replace(/\/+$/, "");

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
