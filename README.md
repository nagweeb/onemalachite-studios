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
npm test           # browser tests against dist/, see Tests
```

## Pages

| URL | What |
|---|---|
| `/` | Opening film with the theme player, recognition, The Price of Purpose, selected work, listening room, services, founder, contact |
| `/work/` | Every project, filterable, plus scores and editing work |
| `/work/<slug>/` | One page per project: trailer, credits, stills, disclosures (shareable, works on refresh) |
| `/music/` | Listening room with every score to picture (`#score-<youtube id>` opens one), studio theme; the composer reel cue list returns when `reelsOpen` in site.ts is true |
| `/services/` | Music, film and game services; each has an inquiry button that preselects its type, and a listen or view button where there is work to show |
| `/studio/` | About Henry: his story, the meaning of the name, dates, influences, the Platinum Prize, IMDb credits (support links are in the footer) |
| `/contact/` | Inquiry form, email and booking link. `?type=film-scoring` (any service id) preselects a type; `?area=music` (`film`, `games`) puts that group of services first and leaves the choice open |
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
| Listening room and the small "now playing" bar | `src/scripts/room.ts`, `src/scripts/mini.ts` |
| Colour of each score, taken from its picture | `src/data/tints.json` |
| Browser tests | `tests/`, `playwright.config.ts` |
| The stone scene on the About page | `src/scripts/stone.ts`, `src/pages/studio.astro` |
| Opening film: component, playback | `src/components/Hero.astro`, `src/scripts/opening.ts` |
| Opening film: 3D scene, its sources, encoding | `art/film.py`, `art/make-sources.py`, `art/source/`, `scripts/encode-film.py` |
| Design tokens and shared styles | `src/styles/global.css` |
| Images (optimised at build time) | `src/assets/media/` |
| Favicons, manifest, social card, theme MP3 | `public/` |
| The Price of Purpose trailer in 1080p, and its captions | `public/video/` |

To add a project, add an entry to `projects` in `src/data/site.ts`; its page is generated automatically. To add a
score, add an entry to `scores` with its YouTube id, length in seconds and an image in `src/assets/media/`.

A video plays from YouTube unless its entry has a `file` (and `captions`) in `public/video/`; then the site plays that
file at full quality and keeps the YouTube link beside it. Use an MP4 with its index at the front
(`ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4`) so it starts before it has fully loaded. GitHub refuses files over 100 MB.

## Tests

`npm test` checks the production build under the same sub-folder as GitHub Pages: every page (missing files, links and
anchors, headings, metadata, accessibility with axe), 19 screen sizes from 320 to 3440 wide, the menus, the listening
room, the video viewer, filters, reduced motion, no JavaScript, and the form. The form's service is always replaced by a
stand-in and all outside requests are blocked, so tests never send an inquiry. Build with the same base path first:

```bash
BASE_PATH=/onemalachite-studios npm run build && npm test
```

On a computer the tests use the installed Chrome. The `Tests` workflow on GitHub runs them in Chromium, Firefox and WebKit.

## Scroll effects

The walk to the sanctuary, the turning station and the drifting pictures are CSS scroll timelines, without any script.
Browsers without them, small screens (for the walk) and visitors who ask for reduced motion get still pictures.
Write timelines as `--tl: --name; animation-timeline: var(--tl)`: the build's CSS minifier otherwise folds the name into
the `animation` shorthand, which browsers reject.

## The opening film

The name builds up from liquid malachite: ONE rises first with the stone as its O, then the stone breaks and its pieces
form MALACHITE. It plays once per visit, then rests on a quiet loop with a pause button. Visitors who ask for reduced
motion or data saving, or whose connection is slow, get the finished picture instead. To change it, edit `art/film.py`
(Blender 4.5) and run, one after the other:

```bash
blender -b -P art/film.py -- art/out/film/wide wide 0:509:1 20 2240
blender -b -P art/film.py -- art/out/film/mid mid 0:509:1 16 1080
python scripts/warm-film.py wide art/out/warm/wide      # light on the landscape at the sides, mist and dust; no Blender
python scripts/warm-film.py mid art/out/warm/mid
python scripts/encode-film.py art/out/warm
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

