# OneMalachite Studios: website redesign

A one-page site for OneMalachite Studios, the independent multimedia studio of Henry “Malachite” Busili:
game development, cinematics, film and game music, sound design and video editing.
Built with [Astro](https://astro.build) and TypeScript. Fully static: no backend, no database, no API keys.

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

## Where things live

| What | Where |
|---|---|
| All copy, links, credits, tracks, films, services | `src/data/site.ts` |
| Waveform of the studio theme (decoded from the MP3) | `src/data/theme-peaks.json` |
| Sections | `src/components/*.astro` (one file each) |
| Page shell, SEO, structured data | `src/layouts/Base.astro` |
| Behaviour (menu, player, lightbox, form) | `src/scripts/main.ts` |
| Images (optimised at build time) | `src/assets/media/` |
| Favicons, manifest, social card, theme MP3 | `public/` |

To add a video scored to picture, add an entry to `scoredToPicture` in `src/data/site.ts` with its YouTube id and a
thumbnail in `src/assets/media/`. Films, services and reel cues work the same way.

### Icons and the social card

`npm run icons` rebuilds `favicon.ico`, the PNG favicons, the home-screen icons, the nav gem and `og-image.jpg`
from the official artwork (the gem from the Malachite logo, the studio emblem). `public/favicon.svg` is a
hand-drawn simplified gem for small sizes; edit it first if the mark changes.

## How the media works

- **Videos** play from YouTube (privacy-enhanced `youtube-nocookie.com`) in a lightbox, loaded only when someone
  presses play. Closing the lightbox unloads the player.
- **The studio theme** (`public/audio/onemalachite-theme.mp3`, taken from onemalachite.com) plays in the on-page
  player. Starting it closes any open video, and opening a video pauses it, so only one source plays at a time.
- **The composer reel** lives on ReelCrafter. The reel has downloads turned off and ReelCrafter doesn't offer an
  embed, so the site lists each cue with its real length and links to the reel instead of copying the audio.
  To play cues on the site, export the MP3s and add them like the theme.

## Contact form

There is no form backend. “Write the email” opens the visitor's email app with a pre-filled message to
malachite@onemalachite.com, and the page says plainly that nothing has been sent yet, with a “Copy message”
fallback. To receive form submissions directly, connect a service such as Formspree or Netlify Forms.

## Facts to confirm with Henry

- **Booking link.** The Stan page `stan.store/malachite/p/book-a-free-11-call-to-chat` is deactivated
  ("under construction", December 2026). The site uses the Calendly consult linked from his YouTube videos:
  `calendly.com/onemalachite/onemalachite-consult`. Change `studio.booking` in `src/data/site.ts` if that's wrong.
- **IMDb and LinkedIn** block automated reading, so no credits from them appear here; the site links to both.
- **Concept trailers** (Brightwater, Patterns) are credited as *video editing* only, as listed on the editor reel.

## Deploy

Every push to `main` builds and publishes to **https://nagweeb.github.io/onemalachite-studios/** through
`.github/workflows/deploy.yml`, which sets `SITE_URL` and `BASE_PATH` for the sub-folder.

## Going live

1. In `.github/workflows/deploy.yml` set `SITE_URL: https://www.onemalachite.com`, `BASE_PATH: /`,
   `INDEXABLE: 'true'` (or build elsewhere with the same variables).
2. Point the domain at the host and check `https://www.onemalachite.com/og-image.jpg` loads.
3. Remove the "Redesign preview" line in `src/components/Footer.astro`.

Image and audio credits: [IMAGE_CREDITS.md](IMAGE_CREDITS.md).
