// Every internal link goes through here so the site works both at the domain root and under /onemalachite-studios/.
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Path inside the site, e.g. url('work/') -> /onemalachite-studios/work/ */
export const url = (p = '') => (/^(https?:|mailto:|tel:|#)/.test(p) ? p : base + p.replace(/^\//, ''));

/** True for links that leave the site */
export const isExternal = (p: string) => /^https?:/.test(p);

/** Absolute URL for metadata (canonical, Open Graph, JSON-LD) */
export const absolute = (site: URL | undefined, p = '') => new URL(url(p), site ?? 'https://www.onemalachite.com').href;
