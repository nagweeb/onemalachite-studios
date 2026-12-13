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
| `/web-design/` | The web design division: Palma Cutz Studio, website services, process, inquiry |
| `/web-design/palma-cutz-studio/` | Case study with desktop and phone screenshots and a link to the live concept site |
| `/studio/` | Henry's background, the Platinum Prize, IMDb credits |
| `/contact/` | Inquiry form with website or music and film questions depending on the type, email, booking link (music, film and games only). `?type=web-design` preselects a type; `&quote=1` marks a website quote request |
| `/privacy/`, `/404` | Privacy note, not-found page |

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

To add a website to the web design portfolio, add an entry to `webProjects` in `src/data/site.ts` with screenshots in
`src/assets/web/<slug>/`, and copy `src/pages/web-design/palma-cutz-studio.astro` for its case study. Website work
stays out of `projects`, which is the music, film and game portfolio.

To add a project, add an entry to `projects` in `src/data/site.ts`; its page is generated automatically. To add a
score, add an entry to `scores` with its YouTube id, length in seconds and an image in `src/assets/media/`.

`npm run icons` rebuilds the favicons, home-screen icons and `og-image.jpg` from the official artwork.

