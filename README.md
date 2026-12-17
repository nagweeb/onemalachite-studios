# OneMalachite Studios: website redesign

The website of OneMalachite Studios, the independent multimedia studio of Henry “Malachite” Busili: original games,
cinematic production, music and sound for film and games, and a web design and development division. Built with [Astro](https://astro.build) and
TypeScript. Fully static: no server, no database, no secrets in the repository.

> **Status: redesign preview.** It is set to **noindex** so it can't compete with the live site at
> onemalachite.com. See [Going live](#going-live).

## Run it locally

Requires [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-checks, then writes the site to dist/
npm run preview    # serves dist/ to check the real build
```

## Pages

| URL | What |
|---|---|
| `/` | Hero slideshow of studio productions, recognition, selected work, music, services, studio, contact |
| `/work/` | Every project, filterable, plus scores and editing work |
| `/work/<slug>/` | One page per project: trailer, credits, stills, disclosures (shareable, works on refresh) |
| `/music/` | Studio theme player, all scores to picture, composer reel cue list |
| `/services/` | Music, film and game services, then websites; each has an inquiry button that preselects its type, and a listen or view button where there is work to show |
| `/web-design/` | The web design division: portfolio grid (Palma Cutz Studio, K Bar, Rob’s Tires), website services, process, inquiry |
| `/web-design/<slug>/` | One case study per website (`palma-cutz-studio`, `k-bar`, `robs-tires-baltimore`): desktop and phone screenshots, features, live link, "Start a similar project" |
| `/studio/` | Henry's background, the Platinum Prize, IMDb credits |
| `/contact/` | Inquiry form with website or music and film questions depending on the type, email, booking link (music, film and games only). `?type=web-design` preselects a type; `&quote=1` marks a website quote request; `&ref=<slug>` preselects a portfolio site as the design reference |
| `/privacy/` | What is collected, why, by which services, how long, and how to ask for it (Canada, PIPEDA) |
| `/terms/` | Inquiries and quotes, payments and refunds, copyright, accessibility, law |
| `/404` | Not-found page |

## Where things live

| What | Where |
|---|---|
| All copy, links, credits, projects, scores, reel cues, services, navigation, website projects, inquiry routing | `src/data/site.ts` |
| Waveform of the studio theme (decoded from the MP3) | `src/data/theme-peaks.json` |
| Pages | `src/pages/` |
| Shared pieces (header, footer, player, video viewer, cards) | `src/components/` |
| Page shell, SEO, structured data | `src/layouts/Base.astro` |
| Behaviour (menu, slideshow, player, viewer, filters, form) | `src/scripts/main.ts` |
| Design tokens and shared styles | `src/styles/global.css` |
| Images (optimised at build time) | `src/assets/media/` |
| Favicons, manifest, social card, theme MP3 | `public/` |

To add a website to the web design portfolio, add an entry to `webProjectList` in `src/data/site.ts` (`order` sets its
position) with screenshots in `src/assets/web/<slug>/`. The portfolio grid, the case study page at `/web-design/<slug>/`,
the footer, the contact page and the inquiry form's design reference all read from that list. Website work stays out
of `projects`, which is the music, film and game portfolio.

To add a project, add an entry to `projects` in `src/data/site.ts`; its page is generated automatically. To add a
score, add an entry to `scores` with its YouTube id, length in seconds and an image in `src/assets/media/`.

When the site gains a service that receives visitor data (analytics, embeds, a new form provider, another host), update
`src/pages/privacy.astro` and `policiesUpdated` in `src/data/site.ts` in the same change.

## Going live

Set `SITE_URL`, `BASE_PATH` and `INDEXABLE` in `.github/workflows/deploy.yml` as its first lines describe. Before that:

- Have the owner read and approve `/privacy/` and `/terms/`, ideally with a lawyer. They are drafts, not legal advice.
- Confirm the registered business name and the province, and add them to both pages.
- Confirm the "certified audio engineer" credential and the Platinum Prize with documents on file.
- Confirm permission for film, game and business images that belong to others (see `IMAGE_CREDITS.md`).
- If the host changes from GitHub Pages, update the Hosting section of the privacy page.

`npm run icons` rebuilds the favicons, home-screen icons and `og-image.jpg` from the official artwork.

