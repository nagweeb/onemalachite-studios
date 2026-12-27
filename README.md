# OneMalachite Studios: website redesign

The website of OneMalachite Studios, the independent multimedia studio of Henry “Malachite” Busili: original games,
cinematic production, and music and sound for film and games. Built with [Astro](https://astro.build) and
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
| `/` | Opening film of the studio name with the slogan and theme player, recognition, selected work, music, services, studio, contact |
| `/work/` | Every project, filterable, plus scores and editing work |
| `/work/<slug>/` | One page per project: trailer, credits, stills, disclosures (shareable, works on refresh) |
| `/music/` | Studio theme player, all scores to picture, composer reel cue list |
| `/services/` | Music, film and game services; each has an inquiry button that preselects its type, and a listen or view button where there is work to show |
| `/studio/` | Henry's background, the Platinum Prize, IMDb credits |
| `/contact/` | Inquiry form, email and booking link. `?type=film-scoring` (any service id) preselects a type |
| `/privacy/` | What is collected, why, by which services, how long, and how to ask for it (Canada, PIPEDA) |
| `/terms/` | Inquiries and quotes, payments and refunds, copyright, accessibility, law |
| `/404` | Not-found page |

## Where things live

| What | Where |
|---|---|
| All copy, links, credits, projects, scores, reel cues, services, navigation, inquiry route | `src/data/site.ts` |
| Waveform of the studio theme (decoded from the MP3) | `src/data/theme-peaks.json` |
| Pages | `src/pages/` |
| Shared pieces (header, footer, player, video viewer, cards) | `src/components/` |
| Page shell, SEO, structured data | `src/layouts/Base.astro` |
| Behaviour (menu, player, viewer, filters, form) | `src/scripts/main.ts` |
| Opening film: component, playback | `src/components/Hero.astro`, `src/scripts/opening.ts` |
| Opening film: 3D scene, its sources, encoding | `art/film.py`, `art/make-sources.py`, `art/source/`, `scripts/encode-film.py` |
| Design tokens and shared styles | `src/styles/global.css` |
| Images (optimised at build time) | `src/assets/media/` |
| Favicons, manifest, social card, theme MP3 | `public/` |

To add a project, add an entry to `projects` in `src/data/site.ts`; its page is generated automatically. To add a
score, add an entry to `scores` with its YouTube id, length in seconds and an image in `src/assets/media/`.

## The opening film

The name builds up from liquid malachite: ONE rises first with the stone as its O, then the stone breaks and its pieces
form MALACHITE. It plays once per visit, then rests on a quiet loop with a pause button. Visitors who ask for reduced
motion or data saving, or whose connection is slow, get the finished picture instead. To change it, edit `art/film.py`
(Blender 4.5) and run, one after the other:

```bash
blender -b -P art/film.py -- art/out/film/wide wide 0:509:1 20 2240
blender -b -P art/film.py -- art/out/film/mid mid 0:509:1 16 1080
python scripts/encode-film.py art/out/film
npm run icons      # the social card uses the last picture of the film
```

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

