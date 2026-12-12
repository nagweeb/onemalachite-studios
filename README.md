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
| `/` | Hero slideshow of studio productions, recognition, selected work, music, services, studio, contact |
| `/work/` | Every project, filterable, plus scores and editing work |
| `/work/<slug>/` | One page per project: trailer, credits, stills, disclosures (shareable, works on refresh) |
| `/music/` | Studio theme player, all scores to picture, composer reel cue list |
| `/services/` | Seven services, each with its own “Start a project” that preselects the project type |
| `/studio/` | Henry's background, the Platinum Prize, IMDb credits |
| `/contact/` | Inquiry form, email, booking link |
| `/privacy/`, `/404` | Privacy note, not-found page |

## Where things live

| What | Where |
|---|---|
| All copy, links, credits, projects, scores, reel cues, services | `src/data/site.ts` |
| Waveform of the studio theme (decoded from the MP3) | `src/data/theme-peaks.json` |
| Pages | `src/pages/` |
| Shared pieces (header, footer, player, video viewer, cards) | `src/components/` |
| Page shell, SEO, structured data | `src/layouts/Base.astro` |
| Behaviour (menu, slideshow, player, viewer, filters, form) | `src/scripts/main.ts` |
| Design tokens and shared styles | `src/styles/global.css` |
| Images (optimised at build time) | `src/assets/media/` |
| Favicons, manifest, social card, theme MP3 | `public/` |

To add a project, add an entry to `projects` in `src/data/site.ts`; its page is generated automatically. To add a
score, add an entry to `scores` with its YouTube id, length in seconds and an image in `src/assets/media/`.

`npm run icons` rebuilds the favicons, home-screen icons and `og-image.jpg` from the official artwork.

## How the media works

- **Videos** play from YouTube (privacy-enhanced `youtube-nocookie.com`) in one viewer, loaded only when someone
  presses play. Closing it unloads the player. Arrow keys and swipes move through related videos or stills.
- **The studio theme** plays in the on-page player, never automatically. Starting it closes any open video and
  opening a video pauses it, so only one thing plays at a time. A small player follows the page while it plays.
- **The composer reel** lives on ReelCrafter, which offers no embed or per-track links and has downloads turned off.
  The site links to the reel once, lists each cue with its real length, and offers “Watch” where the same cue is on
  YouTube with its picture.

## Contact form

The form works two ways, chosen at build time:

1. **Direct sending (needs setup).** If `PUBLIC_FORM_ENDPOINT` is set, the form posts to that address and shows
   “Inquiry sent” only after the service accepts it. Errors keep the text in the form and offer retry or email.
2. **Email draft (current).** Without it, “Open email draft” opens the visitor's email app with the message written
   out to malachite@onemalachite.com, and the page says plainly that nothing has been sent yet.

To turn on direct sending with [Formspree](https://formspree.io) (free tier available):

1. The studio creates a Formspree account with malachite@onemalachite.com and a new form, and copies its URL
   (`https://formspree.io/f/xxxxxxx`). The URL is public by design; it is not a secret.
2. In this GitHub repository: Settings > Secrets and variables > Actions > Variables > New repository variable,
   name `FORM_ENDPOINT`, value the form URL.
3. Re-run the deploy (Actions > Deploy to GitHub Pages > Run workflow). The button changes to “Send inquiry”.

Formspree's own spam filtering applies, plus a hidden honeypot field. The form sends `name`, `email`, `type`,
`details`, `budget`, `timeline`, `_subject` and `_replyto`.

## Facts to confirm with Henry

- **Booking link.** The Stan page is deactivated (404, December 2026). The site uses the Calendly consult linked
  from his YouTube videos, `calendly.com/onemalachite/onemalachite-consult` (30 minutes; no price is stated, so the
  site doesn't call it free). onemalachite.com still links to the Stan page.
- **The Price of Purpose** has no announced platforms or release date; the site says so.
- **Recognition.** The Platinum Prize is taken from Henry's own speech video. No third-party coverage was found.

## Deploy

Every push to `main` builds and publishes to **https://nagweeb.github.io/onemalachite-studios/** through
`.github/workflows/deploy.yml`, which sets `SITE_URL`, `BASE_PATH` and `INDEXABLE` for the preview.

## Going live

1. In `.github/workflows/deploy.yml` set `SITE_URL: https://www.onemalachite.com`, `BASE_PATH: /`,
   `INDEXABLE: 'true'` (or build elsewhere with the same variables). This lifts the noindex and opens robots.txt.
2. Point the domain at the host and check `https://www.onemalachite.com/og-image.jpg` loads.
3. Remove the “Independent redesign preview” line in `src/components/Footer.astro`.

Image and audio credits: [IMAGE_CREDITS.md](IMAGE_CREDITS.md).
