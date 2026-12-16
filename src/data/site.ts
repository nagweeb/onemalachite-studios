import rtHome from '../assets/web/robs-tires-baltimore/home-1440.webp';
import rtPhone from '../assets/web/robs-tires-baltimore/home-390.webp';
import rtServices from '../assets/web/robs-tires-baltimore/services-1440.webp';
import rtMobileServices from '../assets/web/robs-tires-baltimore/services-390.webp';
import rtFinder from '../assets/web/robs-tires-baltimore/tire-finder-1440.webp';
import rtMobileFinder from '../assets/web/robs-tires-baltimore/tire-finder-390.webp';
/**
 * Every fact on the site lives in this file, so updates never touch the layout.
 *
 * Sources, checked December 2026:
 *  - YouTube video descriptions on youtube.com/@OneMalachite (credits, contest names, collaborators)
 *  - IMDb, nm16983274 (credits, biography)
 *  - ReelCrafter composer and editor reels (track names and exact durations)
 *  - onemalachite.com and linktr.ee/onemalachite (mission, motto, links)
 * Nothing here is invented. When a detail could not be verified (release dates, platforms,
 * prices, turnaround times) it is left out on purpose.
 */
import type { ImageMetadata } from 'astro';

import popExterior from '../assets/media/pop-sanctuary-exterior.jpg';
import popStairs from '../assets/media/pop-temple-stairs.jpg';
import popTitle from '../assets/media/pop-title.jpg';
import emblemScene from '../assets/media/studio-emblem-scene.jpg';
import samurai from '../assets/media/dreams-samurai.jpg';
import brightwater from '../assets/media/brightwater-duel.jpg';
import patterns from '../assets/media/patterns-window.jpg';
import orbital from '../assets/media/orbital.jpg';
import tethergeist from '../assets/media/tethergeist-world.jpg';
import tethergeistTitle from '../assets/media/tethergeist.jpg';
import tinyGarden from '../assets/media/tiny-garden.jpg';
import rootbound from '../assets/media/rootbound.jpg';
import adl from '../assets/media/adl-trailer.jpg';
import closingTime from '../assets/media/closing-time.jpg';
import grizzly from '../assets/media/grizzly-business.jpg';
import mia from '../assets/media/mias-world.jpg';
import greg from '../assets/media/greg-its-all-a-game.jpg';
import journey from '../assets/media/composers-journey.jpg';
import insects from '../assets/media/insect-kingdom.jpg';
import binocular from '../assets/media/binocular-trick.jpg';
import cowbell from '../assets/media/cowbell.jpg';
import brokenMan from '../assets/media/broken-man.jpg';
import stormCello from '../assets/media/storm-cello.jpg';
import channelTrailer from '../assets/media/channel-trailer.jpg';
import brandIntro from '../assets/media/brand-intro.jpg';
import henry from '../assets/media/henry-busili.jpg';
// Web design: screenshots of the live Palma Cutz Studio concept site, captured December 2026
import palmaDesktopHero from '../assets/web/palma/desktop-hero.jpg';
import palmaDesktopServices from '../assets/web/palma/desktop-services.jpg';
import palmaDesktopTeam from '../assets/web/palma/desktop-team.jpg';
import palmaDesktopGallery from '../assets/web/palma/desktop-gallery.jpg';
import palmaDesktopReviews from '../assets/web/palma/desktop-reviews.jpg';
import palmaMobileHero from '../assets/web/palma/mobile-hero.jpg';
import palmaMobileServices from '../assets/web/palma/mobile-services.jpg';
import palmaMobileTeam from '../assets/web/palma/mobile-team.jpg';
import palmaMobileGallery from '../assets/web/palma/mobile-gallery.jpg';
// K Bar: screenshots of the live concept site, captured with Playwright in December 2026 (desktop 1440 @2x, phone 390 @3x)
import kbarDesktopHero from '../assets/web/k-bar/desktop-hero.webp';
import kbarDesktopMenu from '../assets/web/k-bar/desktop-menu.webp';
import kbarDesktopStory from '../assets/web/k-bar/desktop-story.webp';
import kbarDesktopGallery from '../assets/web/k-bar/desktop-gallery.webp';
import kbarDesktopMap from '../assets/web/k-bar/desktop-map.webp';
import kbarMobileHero from '../assets/web/k-bar/mobile-hero.webp';
import kbarMobileMenu from '../assets/web/k-bar/mobile-menu.webp';
import kbarMobileStory from '../assets/web/k-bar/mobile-story.webp';
import kbarMobileGallery from '../assets/web/k-bar/mobile-gallery.webp';
// The Village Store & Diner: same capture setup as K Bar, December 2026
import villageDesktopHero from '../assets/web/village-store-diner/desktop-hero.webp';
import villageDesktopMenu from '../assets/web/village-store-diner/desktop-menu.webp';
import villageDesktopStory from '../assets/web/village-store-diner/desktop-story.webp';
import villageDesktopStore from '../assets/web/village-store-diner/desktop-store.webp';
import villageDesktopMap from '../assets/web/village-store-diner/desktop-map.webp';
import villageMobileHero from '../assets/web/village-store-diner/mobile-hero.webp';
import villageMobileMenu from '../assets/web/village-store-diner/mobile-menu.webp';
import villageMobileStore from '../assets/web/village-store-diner/mobile-store.webp';
import villageMobileVisit from '../assets/web/village-store-diner/mobile-visit.webp';

/* Studio ------------------------------------------------------------------------------ */

export const studio = {
  name: 'OneMalachite Studios',
  short: 'OneMalachite',
  founder: 'Henry “Malachite” Busili',
  founderPlain: "Henry 'Malachite' Busili",
  tagline: 'There is only OneMalachite',
  mission: 'Creating and innovating in pursuit of truth, purpose and hope.',
  motto: 'Many expressions, one calling',
  email: 'malachite@onemalachite.com',
  // The Stan page from the old site returns 404 ("under construction", December 2026).
  // Every current YouTube description links this Calendly event: "Consult, 30 min, web conferencing".
  // It shows no price, so the site does not call it free.
  booking: 'https://calendly.com/onemalachite/onemalachite-consult',
  bookingLabel: 'Book a 30-minute call',
  officialSite: 'https://www.onemalachite.com',
};

export const links = {
  composerReel: 'https://play.reelcrafter.com/pket7e1dSMW673chNUs10w',
  editorReel: 'https://play.reelcrafter.com/3rlDbG7NQyKM_6obz5j9Qg',
  imdb: 'https://www.imdb.com/name/nm16983274/',
  linkedin: 'https://ca.linkedin.com/in/onemalachite',
  linktree: 'https://linktr.ee/onemalachite',
  youtube: 'https://www.youtube.com/@OneMalachite',
  youtubeSubscribe: 'https://www.youtube.com/@OneMalachite?sub_confirmation=1',
  instagram: 'https://www.instagram.com/onemalachite/',
  paypal: 'https://paypal.me/formalachite',
  coffee: 'https://buymeacoffee.com/xf9pzvm8fjl',
};

export type SocialId = 'youtube' | 'instagram' | 'linkedin' | 'imdb' | 'x' | 'tiktok' | 'twitch' | 'kick';
// Professional platforms first. The rest are reachable from Linktree.
export const socials: { id: SocialId; label: string; href: string }[] = [
  { id: 'youtube', label: 'YouTube', href: links.youtube },
  { id: 'imdb', label: 'IMDb', href: links.imdb },
  { id: 'linkedin', label: 'LinkedIn', href: links.linkedin },
  { id: 'instagram', label: 'Instagram', href: links.instagram },
];

/* Shared types ------------------------------------------------------------------------- */

export interface Video {
  id: string; // YouTube id
  seconds: number;
  date: string; // upload date, ISO
}

export interface Picture {
  image: ImageMetadata;
  alt: string;
}

export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const yt = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/* Projects with their own page --------------------------------------------------------- */

export type Category = 'games' | 'film' | 'music';
// How the studio was involved. Shown on every piece of work so nothing reads as a commission when it wasn't.
export type Relation =
  | 'Original studio production'
  | 'Original short film'
  | 'Concept trailer'
  | 'Competition entry'
  | 'Contest entry';

export interface Project extends Picture {
  slug: string;
  title: string;
  year: number;
  medium: string;
  relation: Relation;
  categories: Category[];
  role: string;
  summary: string;
  body: string[];
  contribution: string[];
  credits: { label: string; value: string; href?: string }[];
  video: Video & { title: string };
  stills?: Picture[];
  status?: string;
  external?: { label: string; href: string };
  disclosure?: string;
}

export const projects: Project[] = [
  {
    slug: 'the-price-of-purpose',
    title: 'The Price of Purpose',
    year: 2026,
    medium: 'Game',
    relation: 'Original studio production',
    categories: ['games'],
    role: 'Studio production',
    status: 'In development',
    summary:
      'The studio’s debut game: a short, immersive 3D experience in Unreal Engine, set in an ancient desert sanctuary.',
    body: [
      'Many desire purpose. Few consider its cost.',
      'The Price of Purpose is a short, immersive 3D game experience built in Unreal Engine. It explores the sacrifices, choices and challenges that come with pursuing purpose, inside a mysterious ancient desert sanctuary, and asks players a question that reaches past the game itself: have you counted the cost?',
      'Its trailer, released in December 2026, marked the public launch of OneMalachite Studios. No release date or platforms have been announced.',
    ],
    contribution: ['Game development in Unreal Engine', 'Trailer'],
    credits: [
      { label: 'Developer', value: 'OneMalachite Studios' },
      { label: 'Engine', value: 'Unreal Engine' },
      { label: 'Status', value: 'In development, no release date announced' },
      {
        label: 'Desert assets',
        value: 'Realistic Desert Pack by DigitalTris Studio, CC BY 4.0',
        href: 'https://www.fab.com/listings/3d1ccab4-8a4c-470f-a5b8-4a91ca5040d1',
      },
      {
        label: 'Water materials',
        value: 'tharlevfx, CC BY 4.0',
        href: 'https://www.fab.com/listings/063155ea-d9d2-4f29-b09f-33270b0bc861',
      },
      { label: 'License', value: 'Creative Commons Attribution 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' },
    ],
    video: { id: 'H_7C_fkEyTI', seconds: 66, date: '2026-12-06', title: 'The Price of Purpose, official game trailer' },
    image: popTitle,
    alt: 'The Price of Purpose title card: the name carved in gold over the sanctuary doors',
    stills: [
      { image: popExterior, alt: 'The sanctuary half buried in sand, seen from above' },
      { image: popStairs, alt: 'Torch-lit stairs climbing to the sanctuary’s red doors, flanked by two cat statues' },
    ],
    external: { label: 'Follow development on YouTube', href: links.youtubeSubscribe },
  },
  {
    slug: 'visions-of-victory',
    title: 'Visions of Victory',
    year: 2024,
    medium: 'Short film',
    relation: 'Original short film',
    categories: ['film', 'music'],
    role: 'Writer, director, editor, composer',
    summary:
      'A warrior dreams his battles before they happen, so he walks into them at peace. Written, cut and scored by Henry Busili.',
    body: [
      'A warrior dreams his battles before they happen. When the time for combat comes he already knows the outcome, and enters with peace.',
      'Visions of Victory (Yume Miro Hito) grew out of Henry’s love for Japanese culture and for The Last Samurai. He wrote, directed and edited it and composed the score, in the emotionally rich orchestral style of Hans Zimmer.',
    ],
    contribution: ['Script', 'Direction', 'Edit', 'Original score'],
    credits: [
      { label: 'Writer and director', value: 'Henry Busili' },
      { label: 'Editor', value: 'Henry Busili' },
      { label: 'Composer', value: 'Henry Busili' },
      { label: 'Visuals', value: 'Made with RunwayML and Artlist stock footage' },
    ],
    disclosure: 'The visuals were generated with RunwayML and combined with Artlist stock footage. Story, edit and score are original.',
    video: { id: 'LYuhuINIhrQ', seconds: 112, date: '2024-11-28', title: 'Visions of Victory' },
    image: samurai,
    alt: 'A lone samurai in blue mist, sword drawn',
  },
  {
    slug: 'orbital-periapsis',
    title: 'Periapsis, for Orbital',
    year: 2025,
    medium: 'Trailer score',
    relation: 'Competition entry',
    categories: ['music'],
    role: 'Composer, mix',
    summary:
      'A sci-fi trailer score for the UJAM scoring contest. As “Periapsis” it won the Platinum Prize for Film/Game Music at the Carl Reinecke International Music Competition 2025.',
    body: [
      'Orbital is a science fiction film by Hashem Al-Ghaili. Henry scored its trailer for the UJAM Sci-Fi Trailer Scoring Contest in 2025, building tension and scale around the moody guitar textures of UJAM’s Virtual Guitarist CINEDREAM.',
      'Under the title “Periapsis”, the score went on to win the Platinum Prize in the Film/Game Music category of the Carl Reinecke International Music Competition 2025.',
    ],
    contribution: ['Original score', 'Mix'],
    credits: [
      { label: 'Film', value: 'Orbital, by Hashem Al-Ghaili' },
      { label: 'Contest', value: 'UJAM Sci-Fi Trailer Scoring Contest, 2025' },
      { label: 'Recognition', value: 'Platinum Prize, Film/Game Music, Carl Reinecke International Music Competition 2025' },
      { label: 'Composer', value: 'Henry Busili' },
    ],
    video: { id: 'q92B98F8OTw', seconds: 125, date: '2025-05-12', title: 'Orbital trailer, score by OneMalachite' },
    image: orbital,
    alt: 'A presenter aboard a space station with Earth in the window, from the Orbital trailer',
  },
  {
    slug: 'brightwater',
    title: 'Brightwater',
    year: 2024,
    medium: 'Concept trailer',
    relation: 'Concept trailer',
    categories: ['film'],
    role: 'Writer, director, editor',
    summary:
      'A medieval fantasy proof of concept about destiny and the cost of being chosen: a boy hunted for who he is meant to become.',
    body: [
      'Brightwater: Hunt of Vecintus is a medieval fantasy concept trailer, a visual proof of concept for a story about destiny, identity and the cost of being chosen.',
      'It follows the beginning of a young boy’s journey. He is pursued not for what he has done but for who he is meant to become.',
    ],
    contribution: ['Story', 'Direction', 'Edit'],
    credits: [
      { label: 'Writer, director, editor', value: 'Henry Busili' },
      { label: 'Visuals', value: 'Made with RunwayML' },
      { label: 'Narration and music', value: 'Licensed from Artlist' },
    ],
    disclosure: 'Visuals were generated with RunwayML. Narration and music are licensed from Artlist, not composed by the studio.',
    video: { id: '-fWb4n-Yyzg', seconds: 80, date: '2024-11-19', title: 'Brightwater, concept trailer' },
    image: brightwater,
    alt: 'Two armoured knights crossing swords in white fog',
  },
  {
    slug: 'patterns',
    title: 'Patterns',
    year: 2024,
    medium: 'Concept trailer',
    relation: 'Concept trailer',
    categories: ['film'],
    role: 'Writer, director, editor, producer',
    summary:
      'A personal concept film, based on a true story: a hard season, a divine experience, and the calling that followed.',
    body: [
      'Patterns is a deeply personal concept film project, based on a true story and told through a fictional lens.',
      'After a difficult season of emotional fallout and personal vices, a divine experience changed everything. The trailer explores that moment, where chaos met grace and purpose began to emerge.',
    ],
    contribution: ['Story', 'Direction', 'Edit', 'Production'],
    credits: [
      { label: 'Writer, director, editor, producer', value: 'Henry Busili' },
      { label: 'Footage and music', value: 'Licensed from Artlist' },
    ],
    disclosure: 'Footage and music are licensed from Artlist. The story, direction and edit are the studio’s.',
    video: { id: 'xutKLf0-3kA', seconds: 90, date: '2024-11-08', title: 'Patterns, concept trailer' },
    image: patterns,
    alt: 'A woman sitting by a window in low light, from the Patterns trailer',
  },
  {
    slug: 'tethergeist',
    title: 'TetherGeist score',
    year: 2025,
    medium: 'Game music',
    relation: 'Contest entry',
    categories: ['games', 'music'],
    role: 'Composer',
    summary:
      'An original score for O. and Co. Games’ atmospheric platformer, written for the Indie Game Music Contest.',
    body: [
      'TetherGeist is a mysterious, atmospheric game by O. and Co. Games. Henry wrote this score for it as his entry to the Indie Game Music Contest, aiming for tension, movement and recurring motifs that carry a sense of urgency, isolation and exploration.',
      'The same contest produced a second, gentler score for Ao Norte’s cozy Tiny Garden, which you can hear on the music page.',
    ],
    contribution: ['Original game score'],
    credits: [
      { label: 'Game', value: 'TetherGeist, by O. and Co. Games', href: 'https://store.steampowered.com/app/2474430/TetherGeist/' },
      { label: 'Contest', value: 'Indie Game Music Contest, 2025' },
      { label: 'Composer', value: 'Henry Busili' },
    ],
    video: { id: '_Io7FHYI9ME', seconds: 232, date: '2025-05-01', title: 'TetherGeist, game score by OneMalachite' },
    image: tethergeist,
    alt: 'A pixel-art world of floating castles and trees, from TetherGeist',
    stills: [{ image: tethergeistTitle, alt: 'The TetherGeist title screen' }],
  },
];

export const project = (slug: string) => projects.find((p) => p.slug === slug)!;

/* Hero: the studio's own productions, shown in turn ------------------------------------- */

// Order matters: the first frame is the one people see on arrival. An image here overrides the project's own.
export const heroReel = ([] as { slug: string; label: string; note: string; image?: ImageMetadata; alt?: string }[]).concat([
  { slug: 'visions-of-victory', label: 'Visions of Victory', note: 'Short film, 2024' },
  { slug: 'brightwater', label: 'Brightwater', note: 'Concept trailer, 2024' },
  { slug: 'the-price-of-purpose', label: 'The Price of Purpose', note: 'Game, in development', image: popStairs, alt: 'Torch-lit stairs climbing to the red doors of the desert sanctuary, from The Price of Purpose' },
  { slug: 'patterns', label: 'Patterns', note: 'Concept trailer, 2024' },
]).map((h) => {
  const p = project(h.slug);
  return { ...h, project: p, image: h.image ?? p.image, alt: h.alt ?? p.alt };
});

/* Music ------------------------------------------------------------------------------- */

export const theme = {
  title: 'OneMalachite theme',
  note: 'The studio’s own theme, as heard on onemalachite.com',
  src: 'audio/onemalachite-theme.mp3',
};

export type ScoreKind = 'Film' | 'Trailer' | 'Game' | 'Documentary' | 'Commercial' | 'Arrangement';
export interface Score extends Video, Picture {
  title: string;
  kind: ScoreKind;
  context: string; // contest or commission, and who made the picture
  role: string;
}

// Every score here is on the OneMalachite YouTube channel, credits taken from its description.
export const scores: Score[] = [
  {
    id: 'q92B98F8OTw', title: 'Orbital', kind: 'Trailer', seconds: 125, date: '2025-05-12',
    context: 'UJAM Sci-Fi Trailer Scoring Contest. Film by Hashem Al-Ghaili. Won Platinum at the Carl Reinecke competition as “Periapsis”',
    role: 'Score, mix', image: orbital, alt: 'Space station interior from the Orbital trailer',
  },
  {
    id: 'pew4hcRrVrI', title: 'Activities of Daily Living', kind: 'Trailer', seconds: 67, date: '2025-07-14',
    context: 'The Cue Tube competition', role: 'Trailer score', image: adl, alt: 'An elderly man in close-up',
  },
  {
    id: '_Io7FHYI9ME', title: 'TetherGeist', kind: 'Game', seconds: 232, date: '2025-05-01',
    context: 'Indie Game Music Contest. Game by O. and Co. Games', role: 'Game score', image: tethergeist, alt: 'Pixel-art castles from TetherGeist',
  },
  {
    id: 'zibmHz_ooYQ', title: 'Tiny Garden', kind: 'Game', seconds: 209, date: '2025-05-01',
    context: 'Indie Game Music Contest. Game by Ao Norte', role: 'Game score', image: tinyGarden, alt: 'A tiny garden inside a compact, from Tiny Garden',
  },
  {
    id: 'cig-5ZZOfGY', title: 'Rootbound', kind: 'Game', seconds: 69, date: '2025-04-12',
    context: 'Trailer rescore competition. Game by Brainlag Games, original score by Marika Schanz', role: 'Score, sound design', image: rootbound, alt: 'Glowing crystals in a dark forest, from the Rootbound trailer',
  },
  {
    id: 'MIpzjQg69eA', title: 'Closing Time', kind: 'Film', seconds: 199, date: '2025-07-31',
    context: 'Indie Film Contest. Film by Tané Hopper', role: 'Film score', image: closingTime, alt: 'A woman on a night street',
  },
  {
    id: 'yic06KZyyUY', title: 'Grizzly Business', kind: 'Film', seconds: 235, date: '2025-07-31',
    context: 'Indie Film Contest. Film by Kyle Nelson', role: 'Film score', image: grizzly, alt: 'An animated bear at a cluttered desk',
  },
  {
    id: 'UbmQZcIEc-Y', title: 'Binocular Trick', kind: 'Film', seconds: 39, date: '2025-04-13',
    context: 'AirWiggles Film Audio Face-Off. Film by Spencer Zimmerman', role: 'Suspense score', image: binocular, alt: 'A frightened woman in the dark',
  },
  {
    id: 'RwjOhNkF8lU', title: 'Mia’s World', kind: 'Trailer', seconds: 116, date: '2025-05-14',
    context: 'The Cue Tube competition', role: 'Anime trailer score', image: mia, alt: 'An anime girl with an umbrella on a rainy neon street',
  },
  {
    id: '3QuWR5tMN8s', title: 'Storm Cello trailer', kind: 'Trailer', seconds: 66, date: '2025-03-02',
    context: 'The Crow Hill Company competition, for Storm Cello with Tina Guo', role: 'Trailer rescore', image: stormCello, alt: 'A cellist silhouetted in orange light',
  },
  {
    id: '8dzxWn2oHjw', title: 'The Insect Kingdom', kind: 'Documentary', seconds: 146, date: '2025-04-14',
    context: 'The Cue Tube competition', role: 'Documentary score', image: insects, alt: 'A metallic green beetle on white flowers',
  },
  {
    id: 'aaL0OOXuA-4', title: 'Greg, It’s All A Game', kind: 'Film', seconds: 113, date: '2025-06-14',
    context: 'The Cue Tube competition', role: 'Comedy score, sound design', image: greg, alt: 'A smiling man in a suit in front of office towers',
  },
  {
    id: '-XzmK7sUBjE', title: 'Oops! All Cowbell', kind: 'Commercial', seconds: 45, date: '2025-04-22',
    context: 'Soundiron Creator Challenge, a 90s cereal ad parody', role: 'Commercial score', image: cowbell, alt: 'Two children at a breakfast table',
  },
  {
    id: 'eZ7A0j2S0jE', title: 'The Composer’s Journey', kind: 'Arrangement', seconds: 103, date: '2025-06-11',
    context: 'Orchestral Tools competition, using only Berlin Free Orchestra', role: 'Orchestral piece', image: journey, alt: 'A young woman reading a book',
  },
  {
    id: 'QL8ivG-0K34', title: 'A Broken Man, reimagined', kind: 'Arrangement', seconds: 51, date: '2025-04-25',
    context: 'Spitfire Audio × Dream Theater competition', role: 'Orchestral arrangement', image: brokenMan, alt: 'A soldier in a misty battlefield',
  },
];
export const score = (id: string) => scores.find((s) => s.id === id)!;

export const scoreFilters: { id: string; label: string; kinds: ScoreKind[] }[] = [
  { id: 'all', label: 'All', kinds: [] },
  { id: 'film', label: 'Film and trailer', kinds: ['Film', 'Trailer'] },
  { id: 'game', label: 'Games', kinds: ['Game'] },
  { id: 'other', label: 'Documentary, ad, concert', kinds: ['Documentary', 'Commercial', 'Arrangement'] },
];

// The composer reel on ReelCrafter (names and durations from the reel itself).
// ReelCrafter has no embed or per-track links, so the reel is linked once and cues on YouTube get their video.
export const composerReel: { title: string; mood: string; seconds: number; video?: string }[] = [
  { title: 'Action / drama score', mood: 'Intense, orchestral', seconds: 47 },
  { title: 'Love score', mood: 'Elegant, joyful', seconds: 70 },
  { title: 'Sci-fi score', mood: 'Futuristic, atmospheric', seconds: 127 },
  { title: 'Sadness score', mood: 'Painful, reflective', seconds: 82 },
  { title: 'Anime score', mood: 'Beautiful, hopeful', seconds: 113 },
  { title: 'Fantasy score', mood: 'Mysterious, grand', seconds: 110 },
  { title: 'Suspense / thriller score', mood: 'Dark, tense', seconds: 40 },
  { title: 'Audio brand logo', mood: 'Cinematic mnemonic', seconds: 15 },
  { title: 'Cinematic sci-fi', mood: 'Trailer music, Orbital', seconds: 125, video: 'q92B98F8OTw' },
  { title: 'Game trailer', mood: 'Synced score, Rootbound', seconds: 69, video: 'cig-5ZZOfGY' },
  { title: 'Commercial sync', mood: 'Quirky, Oops! All Cowbell', seconds: 45, video: '-XzmK7sUBjE' },
  { title: 'Suspense / thriller to picture', mood: 'Binocular Trick', seconds: 39, video: 'UbmQZcIEc-Y' },
  { title: 'In-game adaptive score', mood: 'TetherGeist', seconds: 232, video: '_Io7FHYI9ME' },
  { title: 'Plugin trailer', mood: 'Storm Cello', seconds: 66, video: '3QuWR5tMN8s' },
];

// The two editor-reel pieces that are not on YouTube.
export const editorReelOnly: (Picture & { title: string; role: string; seconds: number })[] = [
  { title: 'OneMalachite channel trailer', role: 'Edit', seconds: 62, image: channelTrailer, alt: 'Coins and banknotes on a dark table' },
  { title: 'OneMalachite brand intro', role: 'Live-action edit', seconds: 34, image: brandIntro, alt: 'A figure walking on still water at sunset' },
];

/* Services ------------------------------------------------------------------------------ */

// 'creative' is Henry's music, film and game work. 'web' is the web design division.
export type Division = 'creative' | 'web';

export interface Service {
  id: string; // also the inquiry type slug: contact/?type=<id>
  title: string;
  short: string; // label in menus
  division: Division;
  forWho: string;
  what: string;
  includes: string[];
  examples: { label: string; href: string }[];
  cta: string; // always opens the inquiry form with this service selected
  listen?: { label: string; href: string }; // a second action that shows the work itself
  page?: string; // a dedicated page, when the service has one
}

export const services: Service[] = [
  {
    id: 'film-scoring',
    title: 'Film scoring',
    short: 'Film scoring',
    division: 'creative',
    forWho: 'Directors and producers of short films, features and documentaries.',
    what: 'Original music written to picture, from spotting the film to the final mix.',
    includes: ['Orchestral, piano and hybrid scores', 'Themes that follow character and story', 'Mixed stems for the dub'],
    examples: [
      { label: 'Closing Time', href: 'music/#score-MIpzjQg69eA' },
      { label: 'El Avicultor (2009)', href: 'studio/#credits' },
    ],
    cta: 'Discuss a film score',
    listen: { label: 'Listen to film scores', href: 'music/?filter=film#scores' },
  },
  {
    id: 'trailer-music',
    title: 'Trailer and original music',
    short: 'Original music',
    division: 'creative',
    forWho: 'Studios, publishers and brands cutting a trailer, teaser or campaign.',
    what: 'Music built around the cut, with the lifts, hits and silences where the picture needs them.',
    includes: ['Trailer and teaser scores', 'Audio logos and short brand cues', 'Commercial and sync music'],
    examples: [
      { label: 'Orbital, Platinum Prize', href: 'work/orbital-periapsis/' },
      { label: 'Storm Cello trailer', href: 'music/#score-3QuWR5tMN8s' },
    ],
    cta: 'Discuss a trailer',
    listen: { label: 'Hear the composer reel', href: 'music/#composer-reel' },
  },
  {
    id: 'game-music',
    title: 'Game music and adaptive audio',
    short: 'Game music',
    division: 'creative',
    forWho: 'Indie teams who want a score that responds to play.',
    what: 'Themes and loops written for interactive scenes, from cozy to tense.',
    includes: ['Exploration, menu and combat music', 'Layered cues for adaptive playback', 'Trailer scores for your launch'],
    examples: [
      { label: 'TetherGeist', href: 'work/tethergeist/' },
      { label: 'Tiny Garden', href: 'music/#score-zibmHz_ooYQ' },
    ],
    cta: 'Discuss game music',
    listen: { label: 'Listen to game music', href: 'music/?filter=game#scores' },
  },
  {
    id: 'sound-design',
    title: 'Sound design and audio engineering',
    short: 'Sound design',
    division: 'creative',
    forWho: 'Films, games and videos that need their sound built, cleaned or finished.',
    what: 'Effects, ambiences and mixing from a certified audio engineer.',
    includes: ['Sound effects and ambiences', 'Dialogue and music mixing', 'Sonic logos'],
    examples: [
      { label: 'Rootbound trailer', href: 'music/#score-cig-5ZZOfGY' },
      { label: 'Greg, It’s All A Game', href: 'music/#score-aaL0OOXuA-4' },
    ],
    cta: 'Request sound design',
  },
  {
    id: 'cinematics',
    title: 'Cinematic production',
    short: 'Cinematic production',
    division: 'creative',
    forWho: 'Creators who want a concept trailer or short film taken from idea to screen.',
    what: 'Story, direction and edit in one place, with the score written alongside the cut when the project calls for it.',
    includes: ['Concept and proof-of-concept trailers', 'Short films', 'AI-assisted visuals, always disclosed'],
    examples: [
      { label: 'Visions of Victory', href: 'work/visions-of-victory/' },
      { label: 'Brightwater', href: 'work/brightwater/' },
    ],
    cta: 'Start a cinematic project',
    listen: { label: 'Watch the films', href: 'work/?filter=film' },
  },
  {
    id: 'editing',
    title: 'Video editing and post-production',
    short: 'Video editing',
    division: 'creative',
    forWho: 'Brands, channels and filmmakers with footage that needs a cut.',
    what: 'Commercials, trailers, short films and branded pieces, cut in Final Cut Pro or Premiere Pro.',
    includes: ['Story and pacing edits', 'Trailers and channel intros', 'Music and sound finished in house'],
    examples: [
      { label: 'Patterns', href: 'work/patterns/' },
      { label: 'Editor reel', href: links.editorReel },
    ],
    cta: 'Discuss an edit',
  },
  {
    id: 'games',
    title: 'Game development',
    short: 'Game development',
    division: 'creative',
    forWho: 'Partners interested in small, story-led experiences in Unreal Engine.',
    what: 'The studio is building its first game, The Price of Purpose. Collaboration inquiries are welcome.',
    includes: ['Unreal Engine environments', 'Short narrative experiences', 'Music and sound designed with the build'],
    examples: [{ label: 'The Price of Purpose', href: 'work/the-price-of-purpose/' }],
    cta: 'Talk about a game',
    listen: { label: 'See The Price of Purpose', href: 'work/the-price-of-purpose/' },
  },
  {
    id: 'web-design',
    title: 'Web design and development',
    short: 'Web design and development',
    division: 'web',
    forWho: 'Small businesses, creators and professionals who need a new website or a better one.',
    what: 'Custom websites designed around the business, responsive on every screen and connected to the tools customers already use to book and get in touch.',
    includes: ['Custom design and development', 'Redesigns of existing websites', 'Booking, contact and foundational SEO'],
    examples: [
      { label: 'Palma Cutz Studio', href: 'web-design/palma-cutz-studio/' },
      { label: 'K Bar', href: 'web-design/k-bar/' },
      { label: 'The Village Store & Diner', href: 'web-design/village-store-diner/' },
    ],
    cta: 'Start a website project',
    listen: { label: 'See the web design work', href: 'web-design/' },
    page: 'web-design/',
  },
];

export const service = (id: string) => services.find((s) => s.id === id);

export const process = [
  { title: 'Conversation', body: 'A call or an email about the project, its schedule and what it needs.' },
  { title: 'Direction', body: 'References, themes and the sound or look you are after, agreed before work starts.' },
  { title: 'Production', body: 'Writing, recording, editing or building, shared in drafts.' },
  { title: 'Review', body: 'Your notes on each draft, worked into the next version.' },
  { title: 'Delivery', body: 'Final files in the formats your project needs.' },
];

/* Inquiries ------------------------------------------------------------------------------ */

// What the form offers. The value is the slug used in links (contact/?type=web-design); the label is what people read.
export interface ProjectType {
  slug: string;
  label: string;
  division: Division;
}
export const projectTypes: ProjectType[] = [
  ...services.map((s) => ({ slug: s.id, label: s.title, division: s.division })),
  { slug: 'other', label: 'Something else', division: 'creative' as Division },
];

/**
 * Where each division's inquiries go. Change a recipient or endpoint here and nowhere else.
 * - to: the studio address, shown as the direct email option and used when a send fails
 * - endpoint: the Formspree form that delivers inquiries to that address. A Formspree form URL is public by
 *   design (it is in every page that posts to it), so it is not a secret. PUBLIC_FORM_ENDPOINT overrides it at
 *   build time, which the tests use to point the form at a local mock.
 * Website inquiries use their own endpoint when PUBLIC_FORM_ENDPOINT_WEB is set, so they can be routed to
 * a separate inbox later without touching the form.
 */
const FORMSPREE = 'https://formspree.io/f/mjyrwaeb';
export const inquiryRouting: Record<Division, { to: string; endpoint: string }> = {
  creative: {
    to: studio.email,
    endpoint: import.meta.env.PUBLIC_FORM_ENDPOINT || FORMSPREE,
  },
  web: {
    to: studio.email,
    endpoint: import.meta.env.PUBLIC_FORM_ENDPOINT_WEB || import.meta.env.PUBLIC_FORM_ENDPOINT || FORMSPREE,
  },
};

// Extra questions shown only for website inquiries
export const websiteTypes = [
  'New business website',
  'Existing website redesign',
  'Portfolio website',
  'Landing page',
  'Restaurant website',
  'Barbershop or salon website',
  'Professional services website',
  'Other',
];
export const websiteFeatures = [
  'Appointment booking',
  'Contact form',
  'Service listings',
  'Photo gallery',
  'Customer reviews',
  'Online menu',
  'Social media integration',
  'Mobile optimization',
  'Search engine optimization',
  'Other',
];

/* Web design division ---------------------------------------------------------------------- */

export const webDivision = {
  title: 'Web design and development',
  services: [
    {
      group: 'Design',
      items: [
        { title: 'Custom website design', body: 'Layout, type and imagery built around your brand and your customers, not a template.' },
        { title: 'Website redesigns', body: 'A new design and build for an existing site, keeping the content and links that already work.' },
        { title: 'Responsive layouts', body: 'Designed for phones first, then tablets and desktops, so every visitor gets the full site.' },
      ],
    },
    {
      group: 'Build',
      items: [
        { title: 'Small business websites', body: 'Services, prices, hours, location and the way to book, in the order customers look for them.' },
        { title: 'Portfolio websites', body: 'For artists, creators and professionals whose work needs to be seen at its best.' },
        { title: 'Landing pages', body: 'One focused page for a launch, an event or a campaign.' },
      ],
    },
    {
      group: 'Connect',
      items: [
        { title: 'Booking and inquiries', body: 'Links into the booking platform you already use, and contact forms that reach your inbox.' },
        { title: 'Foundational SEO', body: 'Page titles, descriptions, structured data, a sitemap and clean links from day one.' },
        { title: 'Performance', body: 'Optimised images and lean code, so pages open fast on a phone signal.' },
      ],
    },
  ],
  process: [
    { title: 'Discovery', body: 'Your business, your customers, what the site has to do, and the look you are drawn to.', out: 'A short brief and a page plan' },
    { title: 'Design', body: 'The structure, the visual direction and the key pages, shaped around your brand.', out: 'Designs to review' },
    { title: 'Development', body: 'A responsive, working website built from the approved design, with your real content.', out: 'A private preview link' },
    { title: 'Review', body: 'You go through the site on your own phone and computer, and the details are refined.', out: 'Your changes, made' },
    { title: 'Launch', body: 'The site is prepared for your domain, checked again and published.', out: 'Your website, live' },
  ],
};

/**
 * Website portfolio. Adding a project = one entry here plus its screenshots in src/assets/web/<slug>/.
 * The listing, the case study page (web-design/<slug>/), the footer, the sitemap and the inquiry
 * reference (contact/?type=web-design&ref=<slug>) all read from this list.
 */
export interface WebProject {
  slug: string;
  name: string;
  /** Position in listings, lowest first */
  order: number;
  industry: string;
  location: string;
  /** What the studio did */
  type: string;
  /** How the project came about, e.g. an independent concept or client work */
  status: string;
  year: number;
  url: string;
  /** One or two sentences for cards and page descriptions */
  summary: string;
  overview: string[];
  objectives: string[];
  direction: string[];
  /** Short labels for cards */
  tags: string[];
  features: { title: string; body: string }[];
  built: string[];
  /** Copy for the case study's phone section and live-site strip */
  phoneNote: string;
  liveNote: string;
  disclosure: string;
  shots: {
    hero: Picture;
    mobileHero: Picture;
    /** The pair shown on the portfolio card */
    card: { desktop: Picture; mobile: Picture };
    desktop: (Picture & { caption: string })[];
    mobile: (Picture & { caption: string })[];
  };
}

const webProjectList: WebProject[] = [
  {
    slug: 'robs-tires-baltimore',
    name: "Rob’s Tires",
    order: 4,
    industry: 'Automotive services',
    location: 'Baltimore, Maryland',
    type: 'Website design and development',
    status: 'Independent design concept',
    year: 2026,
    url: 'https://nagweeb.github.io/robs-tires-baltimore/',
    summary: 'A Baltimore tire shop concept with an interactive 3D wheel and a tire finder that turns sidewall markings into a request you can read over the phone.',
    overview: [
      'A driver calling about tires needs to know what size to ask for. The numbers are printed on the sidewall, but it can be hard to tell which ones matter.',
      'The site pairs a guide to those markings with a wheel you can turn. Drivers can check the shop’s hours, find the right service and call with their size in front of them.',
    ],
    objectives: ['Help drivers read the size on a tire', 'Make it easy to call about availability', 'Keep directions and opening hours within reach'],
    direction: ['Studio lighting picks out the silver spokes and the edges of the tread against graphite.', 'The same wheel model supplies the interactive view and the detail renders throughout the site.', 'Red draws attention to the primary action and selected controls.'],
    tags: ['3D wheel', 'Tire finder', 'Original renders', 'Live hours'],
    features: [
      { title: 'Turn the wheel', body: 'Drag the wheel to inspect the tread, pause its rotation or compare silver and graphite finishes in the 3D viewer.' },
      { title: 'Read the sidewall', body: 'The tire finder separates width, aspect ratio and rim diameter so drivers can check each number.' },
      { title: 'Prepare a call', body: 'The finder assembles a short request to copy or read to the shop. The shop confirms current stock and pricing by phone.' },
      { title: 'A lighter viewer', body: 'When WebGL is unavailable, dragging moves through 37 views rendered from the same model.' },
    ],
    built: ['Astro for the five main pages', 'Blender for wheel geometry and detail renders', 'Three.js for real-time lighting and rotation'],
    phoneNote: 'Swipe sideways to turn the wheel. Swipe vertically to keep reading. The call and directions buttons stay within thumb reach.',
    liveNote: 'Try the tire finder or turn the wheel on the home page.',
    disclosure: 'An independent design concept based on public business information. Rob’s Tires did not commission or approve this site.',
    shots: {
      hero: { image: rtHome, alt: 'Rob’s Tires desktop home page with a silver alloy wheel on graphite' },
      mobileHero: { image: rtPhone, alt: 'Rob’s Tires mobile home page' },
      card: { desktop: { image: rtHome, alt: 'Rob’s Tires home page' }, mobile: { image: rtPhone, alt: 'Mobile home page' } },
      desktop: [
        { image: rtServices, alt: 'Rob’s Tires services page', caption: 'Services' },
        { image: rtFinder, alt: 'Desktop tire size selector and wheel preview', caption: 'Tire finder' },
      ],
      mobile: [
        { image: rtPhone, alt: 'Wheel and headline on a phone', caption: 'Home' },
        { image: rtMobileServices, alt: 'Service options on mobile', caption: 'Services' },
        { image: rtMobileFinder, alt: 'Tire finder on a phone', caption: 'Tire finder' },
      ],
    },
  },
  {
    slug: 'palma-cutz-studio',
    name: 'Palma Cutz Studio',
    order: 1,
    industry: 'Barbershop and hair salon',
    location: 'Frederick, Maryland',
    type: 'Website design and development',
    status: 'Independent design concept',
    year: 2026,
    url: 'https://nagweeb.github.io/palma-cutz-studio/',
    summary:
      'A website concept for a Frederick barbershop and salon: the full service menu with starting prices, the team, a gallery of finished cuts and booking one tap away on any screen.',
    overview: [
      'Palma Cutz Studio is a barbershop and hair salon on W Patrick Street in Frederick, Maryland, with eight barbers and a stylist. Its bookings run through Booksy.',
      'The concept turns the shop’s public information and its own photos into one fast page that answers what a new customer wants to know: what they offer, what it costs, who cuts, what the work looks like, and how to book.',
    ],
    objectives: [
      'Get visitors from the first screen to a booking in one tap',
      'Show the whole service menu with prices and appointment lengths',
      'Let customers choose a professional before they book',
      'Show real work from the chair instead of stock photography',
      'Make hours, location and parking easy to find on a phone',
    ],
    direction: [
      'Black, warm ivory and a brass gold taken from the shop’s own logo wall.',
      'A tall condensed display face for the barbershop signage feel, with a quiet sans for prices and details.',
      'The shop’s photography carries the page: the logo wall in the hero, the floor and stations in the menu.',
    ],
    tags: ['Booksy booking', 'Team booking links', 'Gallery filters', 'Open now status'],
    features: [
      { title: 'Booking from every screen', body: 'Every “Book” button opens the shop’s Booksy page. On phones a fixed bar keeps Call, Directions and Book now within reach.' },
      { title: 'Pick your professional', body: 'All nine professionals with their photo and role, each with a “Book with” link straight to their own Booksy page.' },
      { title: 'The full menu', body: 'Six service categories with starting prices and appointment lengths, and a clear note that prices vary by professional.' },
      { title: 'Gallery with filters', body: 'Fifteen finished cuts from the shop’s own Instagram reels, filtered by fades, classic cuts, beards, styling and color, with a full-screen viewer.' },
      { title: 'Open now, in real time', body: 'The opening status is worked out from the weekly hours in Eastern Time, with room for holiday closures.' },
      { title: 'Ratings without invented quotes', body: 'Google and Booksy ratings with the themes reviewers mention most, paraphrased and linked to the real reviews.' },
      { title: 'Visit and FAQ', body: 'Address, map, directions, click-to-call, amenities and answers to the questions people ask before booking.' },
      { title: 'Found by search', body: 'Local business structured data, page titles and descriptions, kept out of search until the owner approves it.' },
    ],
    built: ['Astro, as a fast static site', 'Responsive from 320px phones to wide desktop screens', 'Images converted to modern formats at build time', 'Prices, hours, team and photos edited in one file'],
    phoneNote:
      'The layout was designed on a phone screen first. On small screens the menu, team and gallery keep their full content, and calling, directions and booking stay one tap away at the bottom of the screen.',
    liveNote: 'See every section working, including the gallery filters, the service tabs and the open now status.',
    disclosure:
      'A self-initiated design concept built from Palma Cutz Studio’s public information and photos. It was not commissioned by the business and is not its official website.',
    shots: {
      hero: { image: palmaDesktopHero, alt: 'Palma Cutz Studio home page on desktop: “Sharp fades. Clean lines.” over a photo of a client’s fresh fade in front of the logo wall' },
      mobileHero: { image: palmaMobileHero, alt: 'Palma Cutz Studio home page on a phone, with the Call, Directions and Book now bar at the bottom' },
      card: {
        desktop: { image: palmaDesktopServices, alt: 'Palma Cutz Studio service menu on desktop' },
        mobile: { image: palmaMobileTeam, alt: 'Palma Cutz Studio team section on a phone' },
      },
      desktop: [
        { image: palmaDesktopServices, alt: 'The service menu: category tabs, haircut prices and appointment lengths beside a photo of the shop floor', caption: 'The menu, with starting prices and appointment lengths' },
        { image: palmaDesktopTeam, alt: 'Team section titled “Pick your chair” with photos of the stylist and barbers and Book with links', caption: 'Every professional, with a direct booking link' },
        { image: palmaDesktopGallery, alt: 'Gallery titled “Fresh from the chair” with filters for fades, classic cuts, beards, styling and color', caption: 'Real work, filtered by style' },
        { image: palmaDesktopReviews, alt: 'Reviews section with Google 4.9 and Booksy 5.0 ratings and paraphrased review themes', caption: 'Ratings and what reviewers mention most' },
      ],
      mobile: [
        { image: palmaMobileServices, alt: 'The service menu on a phone', caption: 'Menu' },
        { image: palmaMobileTeam, alt: 'The team section on a phone', caption: 'Team' },
        { image: palmaMobileGallery, alt: 'The gallery on a phone', caption: 'Gallery' },
      ],
    },
  },
  {
    slug: 'k-bar',
    name: 'K Bar',
    order: 2,
    industry: 'Restaurant and hospitality',
    location: 'Cumberland, Maryland',
    type: 'Website design and development',
    status: 'Independent design concept',
    year: 2026,
    url: 'https://nagweeb.github.io/k-bar-cumberland/',
    summary:
      'A retro-inspired restaurant website for a three-generation, family-owned American diner in Cumberland, Maryland, with an interactive menu, online ordering through DoorDash and a visual identity inspired by classic American diners.',
    overview: [
      'K Bar is a family-owned diner on Virginia Avenue in Cumberland, Maryland, kept by the same family for three generations. It serves breakfast, quarter-pound burgers, subs, crab cakes, homemade soups and fresh-cut fries, with pickup and delivery through DoorDash.',
      'The concept brings K Bar’s neighborhood character into a modern website. Vintage typography, a cherry red and cream palette, real photos of the food and the storefront, and custom illustrations give it a distinctive identity, while the menu, directions and online ordering stay easy to reach on any screen.',
    ],
    objectives: [
      'Put the whole menu online, organized by category and searchable',
      'Get hungry visitors to online ordering in one tap from any page',
      'Show whether the diner is open right now, and when it opens next',
      'Make the address, directions and phone number easy to find on a phone',
      'Give a small neighborhood diner a look as distinctive as the place itself',
    ],
    direction: [
      'Cherry red, cream and ink, after classic diner signage, with checkered trim between sections.',
      'A heavy vintage serif for headlines and a condensed sans for menu items, like a printed diner menu.',
      'Hand-drawn diner illustrations, a stamp built around the K Bar mark from the window sign, and an illustrated map of the neighborhood.',
    ],
    tags: ['Interactive menu', 'Live menu search', 'DoorDash ordering', 'Open now status', 'Illustrated map'],
    features: [
      { title: 'Interactive menu', body: 'Nine categories from breakfast to desserts, a category bar that stays in view, DoorDash prices and a clear mark on items to confirm by phone.' },
      { title: 'Live menu search', body: 'The menu narrows as you type, with the number of matches announced to screen readers.' },
      { title: 'DoorDash ordering', body: 'Order buttons in the header, on every menu category and in a fixed phone bar open K Bar’s DoorDash store for pickup or delivery.' },
      { title: 'Open now, in real time', body: 'The top bar works out from the weekly hours in Eastern Time whether K Bar is open, and when it opens next.' },
      { title: 'Photo gallery', body: 'Real photos of the food and the storefront, filtered by burgers, plates and salads, soups and sides, and the place.' },
      { title: 'Illustrated location map', body: 'A custom drawn map of Virginia Avenue, the river and downtown Cumberland, next to a Get directions button.' },
      { title: 'Google Maps directions', body: 'Every Directions link opens the route to 1118 Virginia Avenue in Google Maps.' },
      { title: 'Navigation for the thumb', body: 'On phones a fixed bar keeps Menu, Call, Directions and Order within reach on every page.' },
      { title: 'Local search foundations', body: 'Restaurant structured data with address, hours and location, plus page titles and descriptions, kept out of search until the owner approves it.' },
      { title: 'Custom graphic design', body: 'Diner doodles, a circular family owned stamp, checkered dividers and a headline type system built for this site.' },
    ],
    built: ['Astro, as a fast static site', 'Responsive from 320px phones to wide desktop screens', 'Photos converted to modern formats and sized at build time', 'Menu, hours, photos and links edited in a few small files'],
    phoneNote:
      'The layout was designed on a phone screen first. The menu keeps its search box and category bar at the top of the screen, and Menu, Call, Directions and Order stay one tap away at the bottom.',
    liveNote: 'See every section working, including the menu search, the gallery filters and the open now status.',
    disclosure:
      'A self-initiated design concept built from K Bar’s public information and photos. It was not commissioned by the restaurant and is not its official website.',
    shots: {
      hero: { image: kbarDesktopHero, alt: 'K Bar home page on desktop: “Good food. Good people. Three generations.” beside a bacon Swiss mushroom burger on a red panel' },
      mobileHero: { image: kbarMobileHero, alt: 'K Bar home page on a phone, with the Menu, Call, Directions and Order bar at the bottom' },
      card: {
        desktop: { image: kbarDesktopHero, alt: 'K Bar home page on desktop' },
        mobile: { image: kbarMobileMenu, alt: 'K Bar menu on a phone' },
      },
      desktop: [
        { image: kbarDesktopMenu, alt: 'The burgers section of the menu with a photo, DoorDash prices, the category bar and the search box', caption: 'The menu, with a category bar, search and DoorDash prices' },
        { image: kbarDesktopStory, alt: 'Our Story page opening with “Three generations. One neighborhood table.” beside a photo of the storefront', caption: 'Our Story, opening on the storefront on Virginia Avenue' },
        { image: kbarDesktopGallery, alt: 'Gallery of food and storefront photos in white frames, with filters for burgers, plates and salads, soups and sides, and the place', caption: 'Real photos, filtered by dish' },
        { image: kbarDesktopMap, alt: 'An illustrated map of Virginia Avenue and the river in Cumberland, beside a Get directions button', caption: 'An illustrated map of the neighborhood' },
      ],
      mobile: [
        { image: kbarMobileMenu, alt: 'The burgers section of the menu on a phone, under the search box and category bar', caption: 'Menu' },
        { image: kbarMobileStory, alt: 'Our Story page on a phone with the storefront photo', caption: 'Our Story' },
        { image: kbarMobileGallery, alt: 'The gallery on a phone with its filters', caption: 'Gallery' },
      ],
    },
  },
  {
    slug: 'village-store-diner',
    name: 'The Village Store & Diner',
    order: 3,
    industry: 'Restaurant and retail',
    location: 'Keymar, Maryland',
    type: 'Website design and development',
    status: 'Independent design concept',
    year: 2026,
    url: 'https://nagweeb.github.io/village-store-diner/',
    summary:
      'A digital home for a countryside diner and general store in Keymar, Maryland. Warm food photography, refined typography and a heritage-inspired palette carry the character of the place, alongside a searchable menu.',
    overview: [
      'The Village Store & Diner stands where Route 194 meets Middleburg Road in Keymar, Maryland. One side is a diner serving breakfast, subs, burgers and fried chicken. The other is a general store with milk, eggs, cheddar and honey from a farm down the road.',
      'The concept gives both halves one calm, editorial website. Food photos lead, black and white photos tell the story of the building, and the menu, hours, phone number and directions stay close on any screen.',
    ],
    objectives: [
      'Put the whole menu online with prices, easy to search and filter',
      'Show the diner and the general store as one place',
      'Make calling in an order the simplest thing to do',
      'Show opening hours and whether the diner is open right now',
      'Help people find a rural crossroads from any direction',
    ],
    direction: [
      'Forest green, warm cream and a muted gold, kept to small details so the food carries the color.',
      'An editorial serif for headlines, with a wordmark built around a gold ampersand.',
      'Food in warm color on a dark counter, the building in brown-toned black and white.',
    ],
    tags: ['Searchable menu', 'Menu filters', 'Custom wordmark', 'Open now status', 'Illustrated map'],
    features: [
      { title: 'Searchable menu', body: 'Eleven sections from breakfast to dessert. The list narrows as you type and the number of matches is announced to screen readers.' },
      { title: 'Filters you can share', body: 'Breakfast, sandwiches and subs, plates and sides each have a filter. The search and filter stay in the address, so a link opens the same view.' },
      { title: 'Call to order', body: 'One tap calls the counter from the header or the fixed phone bar, with a link to the Uber Eats listing on the menu page.' },
      { title: 'Open now, in real time', body: 'The site works out from the weekly hours in Eastern Time whether the diner is open, and when it opens next.' },
      { title: 'Visual identity', body: 'A custom wordmark with a gold ampersand, repeated as the map marker, and line icons for what the store keeps on its shelves.' },
      { title: 'Illustrated map', body: 'A drawn map of the Keymar crossroads with directions from four nearby towns. The live Google map loads only when someone opens it.' },
      { title: 'The store side', body: 'A page of its own for local honey, eggs, cheddar and the everyday goods on the shelves.' },
      { title: 'Our story', body: 'How the store moved from Detour to the crossroads, credited to the local newspaper that reported it, with photos that open full screen.' },
      { title: 'A printable menu', body: 'A print button gives a clean copy of the menu without the photos and buttons.' },
      { title: 'Ready for review', body: 'Labeled as a concept on every page and kept out of search until the owner approves it.' },
    ],
    built: ['Astro, as a fast static site', 'Responsive from 320px phones to wide desktop screens', 'Photos converted to modern formats, with a separate hero crop for phones', 'Menu, prices, hours and links edited in two small files'],
    phoneNote:
      'On a phone the hero uses its own taller photo, the menu keeps its search box and filters at the top, and Menu, Directions and Call to order stay one tap away at the bottom.',
    liveNote: 'See every section working, including the menu search, the filters and the open now status.',
    disclosure:
      'A self-initiated design concept built from The Village Store & Diner’s public information and photos. It was not commissioned by the business and is not its official website.',
    shots: {
      hero: { image: villageDesktopHero, alt: 'The Village Store & Diner home page on desktop: the name in large serif type over a full-width photo of French toast and bacon' },
      mobileHero: { image: villageMobileHero, alt: 'The Village Store & Diner home page on a phone, with the Menu, Directions and Call to order bar at the bottom' },
      card: {
        desktop: { image: villageDesktopHero, alt: 'The Village Store & Diner home page on desktop' },
        mobile: { image: villageMobileMenu, alt: 'The Village Store & Diner menu on a phone' },
      },
      desktop: [
        { image: villageDesktopMenu, alt: 'The menu page: filters and a search box above the breakfast section, with prices and a photo of French toast', caption: 'The menu, with filters, search and prices' },
        { image: villageDesktopStory, alt: 'Our Story page titled “At home in Keymar” above a wide black and white photo of the storefront', caption: 'Our Story, opening on the building at the crossroads' },
        { image: villageDesktopStore, alt: 'The Store page with a large photo of honey jars beside the heading “Honey from down the road”', caption: 'The store side, starting with local honey' },
        { image: villageDesktopMap, alt: 'A drawn map of the Keymar crossroads beside directions from Taneytown, Woodsboro, Thurmont and Middleburg', caption: 'A drawn map with directions from nearby towns' },
      ],
      mobile: [
        { image: villageMobileMenu, alt: 'The menu on a phone, with the search box and filters above the breakfast section', caption: 'Menu' },
        { image: villageMobileStore, alt: 'The store page on a phone with a photo of honey jars', caption: 'The store' },
        { image: villageMobileVisit, alt: 'The visit page on a phone with the address, directions, phone number and hours', caption: 'Visit us' },
      ],
    },
  },
];
export const webProjects = [...webProjectList].sort((a, b) => a.order - b.order);
export const webProject = (slug: string) => webProjects.find((p) => p.slug === slug)!;

/* Navigation ------------------------------------------------------------------------------ */

export interface NavLink {
  href: string;
  label: string;
}
export interface NavItem extends NavLink {
  id: string;
  children?: NavLink[];
}
export const nav: NavItem[] = [
  {
    id: 'work',
    href: 'work/',
    label: 'Work',
    children: [
      { href: 'work/', label: 'All creative work' },
      { href: 'work/?filter=games', label: 'Games' },
      { href: 'work/?filter=film', label: 'Cinematics' },
      { href: 'music/', label: 'Music and sound' },
      { href: 'web-design/#work', label: 'Web design' },
    ],
  },
  { id: 'music', href: 'music/', label: 'Music' },
  {
    id: 'services',
    href: 'services/',
    label: 'Services',
    children: [
      ...services.filter((s) => s.division === 'creative').map((s) => ({ href: `services/#${s.id}`, label: s.short })),
      { href: 'web-design/', label: 'Web design and development' },
    ],
  },
  { id: 'studio', href: 'studio/', label: 'Studio' },
  { id: 'contact', href: 'contact/', label: 'Contact' },
];

/* Studio / founder ---------------------------------------------------------------------- */

export const about = {
  portrait: henry,
  portraitAlt: 'Henry “Malachite” Busili, founder of OneMalachite Studios',
  emblem: emblemScene,
  emblemAlt: 'The OneMalachite emblem, a malachite gem in a stone crest, rising over a mountain range',
  title: popTitle,
  roles: ['Composer', 'Producer', 'Audio engineer', 'Editor', 'Writer and director', 'Game developer'],
  bio: [
    'Henry “Malachite” Busili is a Canadian composer, producer and certified audio engineer, and the founder of OneMalachite Studios.',
    'He writes cinematic scores, game music and sound design, and he writes, directs and cuts his own concept films. His first film credit, the music and sound design for Gabriel Chiang’s short El Avicultor, dates from 2009.',
    'In 2024 he left his job to follow that calling. Since then he has scored more than a dozen films, trailers and games, mostly through open scoring competitions, and in 2025 his “Periapsis” score for the Orbital trailer won the Platinum Prize for Film/Game Music at the Carl Reinecke International Music Competition.',
    'Everything the studio makes starts from the same place: stories that point toward truth, purpose and hope.',
  ],
  tools: ['Unreal Engine', 'Final Cut Pro', 'Premiere Pro', 'Spitfire Audio', 'Orchestral Tools', 'UJAM'],
  award: {
    title: 'Platinum Prize, Film/Game Music',
    event: 'Carl Reinecke International Music Competition 2025',
    work: '“Periapsis”, the score for the Orbital trailer',
    speech: { id: 'lXBUi4qgsyw', seconds: 70, date: '2025-06-23', title: 'Henry Busili’s Platinum Prize speech' },
  },
};

// Selected credits as listed on IMDb.
export const credits: { year: number; title: string; type: string; role: string; href?: string }[] = [
  { year: 2026, title: 'Mental Camouflage: From Book to Screen', type: 'Short', role: 'Composer' },
  { year: 2025, title: 'Dangerous Woman', type: 'Short', role: 'Composer, sound design' },
  { year: 2025, title: 'TetherGeist, game score', type: 'Video', role: 'Composer', href: 'work/tethergeist/' },
  { year: 2024, title: 'Visions of Victory: Yume Miro Hito', type: 'Short', role: 'Writer, director, editor, composer', href: 'work/visions-of-victory/' },
  { year: 2024, title: 'Brightwater: Hunt of Vecintus', type: 'Short', role: 'Writer, editor, producer', href: 'work/brightwater/' },
  { year: 2024, title: 'Patterns', type: 'Short', role: 'Writer, director, producer', href: 'work/patterns/' },
  { year: 2009, title: 'El Avicultor, by Gabriel Chiang', type: 'Short', role: 'Composer, sound designer' },
];
