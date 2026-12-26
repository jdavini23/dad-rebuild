// Canonical origin for the site. Social scrapers (X, Facebook, LinkedIn, iMessage)
// do not resolve relative og:url / og:image paths, so every tag they read has to
// be absolute.
//
// Override per-environment with VITE_SITE_URL (e.g. a preview deployment). Vite
// inlines VITE_* at build time on both client and server, so the value is
// identical across SSR and hydration — no head mismatch.
//
// whichdadareyou.com is not connected to this site, so don't point at it until it is.
const FALLBACK_SITE_URL = "https://dad-rebuild.vercel.app";

export const SITE_URL = (import.meta.env.VITE_SITE_URL || FALLBACK_SITE_URL).replace(/\/+$/, "");

/** Resolve a root-relative path against SITE_URL. */
export function absoluteUrl(path: string): string {
  return new URL(path, `${SITE_URL}/`).toString();
}

export const OG_IMAGE = absoluteUrl("/og.png");
export const OG_IMAGE_ALT =
  "Which Dad Are You — the Dad you want to be is still in there. Four types: the Ghost, the Engine, the Bouncer, the Sleeper.";
