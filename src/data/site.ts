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
import popCourtyard from '../assets/media/pop-courtyard.jpg';
import popBraziers from '../assets/media/pop-braziers.jpg';
import samurai from '../assets/media/dreams-samurai.jpg';
import brightwater from '../assets/media/brightwater-duel.jpg';
import patterns from '../assets/media/patterns-window.jpg';
import orbital from '../assets/media/orbital-station.jpg';
import orbitalCabin from '../assets/media/orbital.jpg';
import orbitalRiot from '../assets/media/orbital-riot.jpg';
import warrior from '../assets/media/visions-warrior.jpg';
import leap from '../assets/media/visions-leap.jpg';
import brightwaterWoman from '../assets/media/brightwater-woman.jpg';
import cutout from '../assets/media/henry-cutout.webp';
import tints from './tints.json';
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
  country: 'Canada',
  // Shown on the privacy and terms pages. Change it whenever either page changes.
  policiesUpdated: '2026-12-27',
  // The Stan page from the old site returns 404 ("under construction", December 2026).
  // Every current YouTube description links this Calendly event: "Consult, 30 min, web conferencing".
  // It shows no price, so the site does not call it free.
  booking: 'https://calendly.com/onemalachite/onemalachite-consult',
  bookingLabel: 'Book a 30-minute call',
  officialSite: 'https://www.onemalachite.com',
};

/**
 * Both ReelCrafter reels answered "no longer available" on 2026-12-27, so nothing on the site links to them.
 * Once new reels are up: put their addresses in `links`, set this to true and every reel link and list returns.
 */
export const reelsOpen: boolean = false;

export const links = {
  composerReel: 'https://play.reelcrafter.com/pket7e1dSMW673chNUs10w',
  editorReel: 'https://play.reelcrafter.com/3rlDbG7NQyKM_6obz5j9Qg',
  imdb: 'https://www.imdb.com/name/nm16983274/',
  linkedin: 'https://ca.linkedin.com/in/onemalachite',
  linktree: 'https://linktr.ee/onemalachite',
  interview: 'https://www.lusakatimes.com/2014/01/24/interview-zambian-rapper-malachite/',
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
  /** Full quality copy kept on this site, played instead of YouTube's, with its captions (paths under public/) */
  file?: string;
  captions?: string;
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
  /** How the picture sits behind the title on the project page */
  hero?: { image?: ImageMetadata; position?: string; layout?: 'cover' | 'porthole'; mood?: string; zoom?: number };
  /** Picture for shared links, when it should differ from the page's own */
  card?: ImageMetadata;
  /** The service an inquiry from this page starts with */
  inquiry: string;
  external?: { label: string; href: string };
  disclosure?: string;
  /** The visuals were generated with AI tools. Said wherever the piece is shown, not only on its own page. */
  ai?: boolean;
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
    video: {
      id: 'H_7C_fkEyTI', seconds: 66, date: '2026-12-06', title: 'The Price of Purpose, official game trailer',
      file: 'video/the-price-of-purpose-1080p.mp4', captions: 'video/the-price-of-purpose-en.vtt',
    },
    image: popStairs,
    alt: 'Torch-lit stairs climbing to the red doors of a desert sanctuary, flanked by two cat statues',
    card: popTitle,
    hero: { position: '50% 40%', mood: '#c98a3c' },
    inquiry: 'games',
    stills: [
      { image: popCourtyard, alt: 'The courtyard seen through its arch, with fires burning before the red doors' },
      { image: popExterior, alt: 'The sanctuary half buried in sand, seen from above' },
      { image: popBraziers, alt: 'A brazier burning beside a cat statue at the foot of the stairs' },
      { image: popStairs, alt: 'Stairs climbing to the sanctuary’s red doors, flanked by two cat statues' },
      { image: popTitle, alt: 'The title card: the name carved in gold over the sanctuary doors' },
    ],
    external: { label: 'Follow on YouTube', href: links.youtubeSubscribe },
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
    ai: true,
    disclosure: 'The visuals were generated with RunwayML and combined with Artlist stock footage. Story, edit and score are original.',
    video: { id: 'LYuhuINIhrQ', seconds: 112, date: '2024-11-28', title: 'Visions of Victory' },
    image: samurai,
    alt: 'A lone samurai in blue mist, sword drawn',
    hero: { image: warrior, position: '50% 30%', mood: '#4f9aa6' },
    inquiry: 'cinematics',
    stills: [
      { image: samurai, alt: 'A lone samurai in blue mist, sword drawn' },
      { image: leap, alt: 'Three fighters leaping between trees, in silhouette against a green sky' },
    ],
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
      'An original score for the trailer of Orbital, a science fiction film by Hashem Al-Ghaili, written for the UJAM Sci-Fi Trailer Scoring Contest.',
    body: [
      'The score builds its tension and scale around moody guitar textures, played with UJAM’s Virtual Guitarist CINEDREAM.',
      'Henry titled the piece “Periapsis”, the word for the point where an orbit passes closest to the body it circles.',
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
    alt: 'A vast station above the curve of the Earth, seen through a round opening in a ship’s hull',
    hero: { layout: 'porthole', mood: '#3f6fc4' },
    inquiry: 'trailer-music',
    stills: [
      { image: orbitalCabin, alt: 'A presenter aboard a space station with the Earth in the window' },
      { image: orbitalRiot, alt: 'Riot police with shields in orange smoke' },
    ],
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
    ai: true,
    disclosure: 'Visuals were generated with RunwayML. Narration and music are licensed from Artlist, not composed by the studio.',
    video: { id: '-fWb4n-Yyzg', seconds: 80, date: '2024-11-19', title: 'Brightwater, concept trailer' },
    image: brightwater,
    alt: 'Two armoured knights crossing swords in white fog',
    hero: { position: '50% 25%', mood: '#7f9fae' },
    inquiry: 'cinematics',
    stills: [{ image: brightwaterWoman, alt: 'A woman in profile walking through a pale, misty forest' }],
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
    hero: { position: '60% 30%', mood: '#8d7f6a' },
    inquiry: 'editing',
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
    // Cropped in, so the game's on-screen gauge doesn't sit behind the site's header
    hero: { position: '50% 60%', mood: '#5a86c9', zoom: 1.2 },
    inquiry: 'game-music',
    stills: [{ image: tethergeistTitle, alt: 'The TetherGeist title screen' }],
  },
];

/** How a piece came about, in one line: "Contest entry, game music, 2025" */
export const typeOf = (p: Project) =>
  p.relation.toLowerCase().endsWith(p.medium.toLowerCase()) ? p.relation : `${p.relation}, ${p.medium.toLowerCase()}`;
export const kindOf = (p: Project) => {
  return `${typeOf(p)}, ${p.year}${p.ai ? '. Visuals made with AI' : ''}`;
};

export const project = (slug: string) => projects.find((p) => p.slug === slug)!;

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
  tint?: string;
  context: string; // starts with the contest it was written for, then who made the picture
  role: string;
}

// Every score here is on the OneMalachite YouTube channel, credits taken from its description.
export const scores: Score[] = [
  {
    id: 'q92B98F8OTw', title: 'Orbital', kind: 'Trailer', seconds: 125, date: '2025-05-12',
    context: 'UJAM Sci-Fi Trailer Scoring Contest. Film by Hashem Al-Ghaili. Won Platinum at the Carl Reinecke competition as “Periapsis”',
    role: 'Score, mix', image: orbital, alt: 'A vast station above the Earth, from the Orbital trailer artwork',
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
for (const s of scores) s.tint = (tints as Record<string, string>)[s.id];
/** The contest a score was written for: the first part of its context */
export const contestOf = (s: Score) => s.context.split(/\. |, /)[0];
export const score = (id: string) => scores.find((s) => s.id === id)!;

export const scoreFilters: { id: string; label: string; kinds: ScoreKind[] }[] = [
  { id: 'all', label: 'All', kinds: [] },
  { id: 'film', label: 'Films and trailers', kinds: ['Film', 'Trailer'] },
  { id: 'game', label: 'Games', kinds: ['Game'] },
  { id: 'other', label: 'Documentary, ads, concert', kinds: ['Documentary', 'Commercial', 'Arrangement'] },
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

// Henry's 2014 mixtape as Malachite. Titles and durations from its Bandcamp page, which is where it plays.
export const earlyMusic = {
  title: 'The Starting XI',
  year: 2014,
  href: 'https://formalachite.bandcamp.com/album/the-starting-xi-originals',
  tracks: [
    { title: 'Right Back', seconds: 235 },
    { title: 'Pass & Move', seconds: 191 },
    { title: 'Deadline Day', seconds: 267, with: 'Cri$i$ Mr. Swagger' },
    { title: 'Left Back', seconds: 184 },
    { title: 'First Touch', seconds: 187, with: 'ShenFM' },
    { title: 'KeepHer', seconds: 244, with: 'Angélique' },
    { title: 'Dark Horse', seconds: 277 },
  ] as { title: string; seconds: number; with?: string }[],
};

// The two editor-reel pieces that are not on YouTube.
export const editorReelOnly: (Picture & { title: string; role: string; seconds: number })[] = [
  { title: 'OneMalachite channel trailer', role: 'Edit', seconds: 62, image: channelTrailer, alt: 'Coins and banknotes on a dark table' },
  { title: 'OneMalachite brand intro', role: 'Live-action edit', seconds: 34, image: brandIntro, alt: 'A figure walking on still water at sunset' },
];

/* Services ------------------------------------------------------------------------------ */

export interface Service {
  id: string; // also the inquiry type slug: contact/?type=<id>
  title: string;
  short: string; // label in menus
  forWho: string;
  what: string;
  includes: string[];
  examples: { label: string; href: string }[];
  cta: string; // always opens the inquiry form with this service selected
  listen?: { label: string; href: string }; // a second action that shows the work itself
}

export const services: Service[] = [
  {
    id: 'film-scoring',
    title: 'Film scoring',
    short: 'Film scoring',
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
    forWho: 'Studios, publishers and brands cutting a trailer, teaser or campaign.',
    what: 'Music built around the cut, with the lifts, hits and silences where the picture needs them.',
    includes: ['Trailer and teaser scores', 'Audio logos and short brand cues', 'Commercial and sync music'],
    examples: [
      { label: 'Orbital, Platinum Prize', href: 'work/orbital-periapsis/' },
      { label: 'Storm Cello trailer', href: 'music/#score-3QuWR5tMN8s' },
    ],
    cta: 'Discuss a trailer',
    listen: reelsOpen ? { label: 'Hear the composer reel', href: 'music/#composer-reel' } : { label: 'Hear the scores', href: 'music/#scores' },
  },
  {
    id: 'game-music',
    title: 'Game music and adaptive audio',
    short: 'Game music',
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
    forWho: 'Brands, channels and filmmakers with footage that needs a cut.',
    what: 'Commercials, trailers, short films and branded pieces, cut in Final Cut Pro or Premiere Pro.',
    includes: ['Story and pacing edits', 'Trailers and channel intros', 'Music and sound finished in house'],
    examples: [
      { label: 'Patterns', href: 'work/patterns/' },
      ...(reelsOpen ? [{ label: 'Editor reel', href: links.editorReel }] : []),
    ],
    cta: 'Discuss an edit',
  },
  {
    id: 'games',
    title: 'Game development',
    short: 'Game development',
    forWho: 'Partners interested in small, story-led experiences in Unreal Engine.',
    what: 'The studio is building its first game, The Price of Purpose. Collaboration inquiries are welcome.',
    includes: ['Unreal Engine environments', 'Short narrative experiences', 'Music and sound designed with the build'],
    examples: [{ label: 'The Price of Purpose', href: 'work/the-price-of-purpose/' }],
    cta: 'Talk about a game',
    listen: { label: 'See The Price of Purpose', href: 'work/the-price-of-purpose/' },
  },
];

/** The seven services, grouped the way people think about them. Used on the home page and to order the services page. */
export interface Discipline extends Picture {
  id: string;
  title: string;
  line: string;
  does: string[];
  services: string[]; // ids, in page order
  seen: { label: string; href: string }; // the work in the picture, credited beside it
  position?: string;
}
export const disciplines: Discipline[] = [
  {
    id: 'music', title: 'Music and audio',
    line: 'Original music for films and games, with sound design and mixing handled in-house.',
    does: ['Film scoring', 'Trailer music', 'Game music', 'Adaptive audio', 'Sound design', 'Audio engineering'],
    services: ['film-scoring', 'trailer-music', 'game-music', 'sound-design'],
    image: stormCello, alt: 'A cellist silhouetted in orange light', position: '70% 40%',
    seen: { label: 'Storm Cello trailer, competition rescore', href: 'music/#score-3QuWR5tMN8s' },
  },
  {
    id: 'film', title: 'Film and cinematics',
    line: 'Concept trailers and short films, taken from the first page to the final cut.',
    does: ['Cinematic production', 'Concept trailers', 'Short films', 'Video editing', 'Post-production'],
    services: ['cinematics', 'editing'],
    image: leap, alt: 'Three fighters leaping between trees, in silhouette', position: '60% 50%',
    seen: { label: 'Visions of Victory, visuals made with AI', href: 'work/visions-of-victory/' },
  },
  {
    id: 'games', title: 'Games and interactive',
    line: 'Small, story-led worlds in Unreal Engine, with the music and sound built alongside them.',
    does: ['Game development', 'Unreal Engine environments', 'Short narrative experiences'],
    services: ['games'],
    image: popExterior, alt: 'A ruined sanctuary half buried in desert sand', position: '60% 50%',
    seen: { label: 'The Price of Purpose', href: 'work/the-price-of-purpose/' },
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

// What the form offers. The value is the slug used in links (contact/?type=film-scoring); the label is what people read.
export interface ProjectType {
  slug: string;
  label: string;
}
export const projectTypes: ProjectType[] = [
  ...services.map((s) => ({ slug: s.id, label: s.title })),
  { slug: 'other', label: 'Something else' },
];

/** The same list, grouped by discipline. contact/?area=music opens the form on that group with nothing chosen yet. */
export const typeGroups = disciplines.map((d) => ({ id: d.id, title: d.title, types: projectTypes.filter((t) => d.services.includes(t.slug)) }));

/**
 * Where inquiries go. Change the recipient or endpoint here and nowhere else.
 * - to: the studio address, shown as the direct email option and used when a send fails
 * - endpoint: the Formspree form that delivers inquiries to that address. A Formspree form URL is public by
 *   design (it is in every page that posts to it), so it is not a secret. PUBLIC_FORM_ENDPOINT overrides it at
 *   build time, which the tests use to point the form at a local mock.
 */
export const inquiryRoute = {
  to: studio.email,
  endpoint: import.meta.env.PUBLIC_FORM_ENDPOINT || 'https://formspree.io/f/mjyrwaeb',
};

/* Navigation ------------------------------------------------------------------------------ */

export interface NavLink {
  href: string;
  label: string;
  /** One line under the label in the desktop menu, where the label alone could be mistaken for another page */
  note?: string;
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
      { href: 'work/', label: 'All work' },
      { href: 'work/?filter=games', label: 'Games', note: 'The studio’s own game, and a score for another' },
      { href: 'work/?filter=film', label: 'Films', note: 'A short film and two concept trailers' },
      { href: 'work/?filter=music', label: 'Scores', note: `${projects.filter((p) => p.categories.includes('music')).length} projects. All ${scores.length} scores are under Music` },
    ],
  },
  { id: 'music', href: 'music/', label: 'Music' },
  {
    id: 'services',
    href: 'services/',
    label: 'Services',
    children: [{ href: 'services/', label: 'All services' }, ...services.map((s) => ({ href: `services/#${s.id}`, label: s.short }))],
  },
  { id: 'studio', href: 'studio/', label: 'About' },
];

/* Studio / founder ---------------------------------------------------------------------- */

export const about = {
  portrait: henry,
  cutout, // the same photograph without its studio backdrop
  portraitAlt: 'Henry “Malachite” Busili, founder of OneMalachite Studios',
  title: popTitle,
  roles: ['Composer', 'Producer', 'Audio engineer', 'Editor', 'Writer and director', 'Game developer'],
  // The home page's introduction. The journey, the prize and the dates are told on the About page.
  intro:
    'Henry Busili took the name Malachite from the green stone he used to see at Saturday markets in Zambia. Today he is a composer, filmmaker and certified audio engineer in Canada, and OneMalachite Studios is where his music, films and games meet.',
  /*
   * Where the story comes from. Nothing here is invented; keep it that way.
   *  - Zambia, the name, the markets, poetry at school, not being a big fan of music as a child, the move to Canada, music engineering, early charts:
   *    his interview in the Lusaka Times, 24 January 2014
   *  - The meaning of Periapsis: his own words on womco.org, 2025
   *  - The Starting XI, April 2014: his Bandcamp page
   *  - Influences: his own IMDb biography
   */
  // Who he is professionally. The name, the dates and leaving his job are told further down the page.
  bio: [
    'Henry’s creative journey began in Zambia, where a love of poetry and storytelling gradually found its way into music. He then moved to Canada to study music engineering.',
    'Today he scores films, trailers and games, designs their sound, and writes and cuts films of his own. Since 2024 he has scored more than a dozen pieces, mostly through open scoring competitions.',
    'OneMalachite Studios is where all of it meets: scores, films and now a first game, made in pursuit of truth, purpose and hope.',
  ],
  // In Henry's voice. This version was approved for the site on 2026-12-27. Change it only with his OK.
  note: [
    'I’ve always been drawn to stories. Some began as words on a page, others as melodies, and more recently as worlds you can step into.',
    'For a long time, these interests lived in different parts of my life. OneMalachite Studios is where they’ve finally come together.',
    'My hope is that something I create stays with you long after the music ends, the credits roll or you put down the controller.',
    'Thank you for taking the time to explore my work.',
  ],
  facts: [
    ['From', 'Zambia'],
    ['Based in', 'Canada'],
    ['Trained in', 'Music engineering'],
    ['Works in', 'Film and game scores, sound design, writing, directing, editing'],
  ],
  influences: {
    composers: ['James Horner', 'Max Richter', 'Hans Zimmer', 'Javier Navarrete'],
    films: ['Gladiator', 'Interstellar', 'Manchester by the Sea', 'The Dark Knight trilogy'],
  },
  tools: ['Unreal Engine', 'Final Cut Pro', 'Premiere Pro', 'Spitfire Audio', 'Orchestral Tools', 'UJAM'],
  award: {
    title: 'Platinum Prize, Film/Game Music',
    event: 'Carl Reinecke International Music Competition 2025',
    work: '“Periapsis”, the score for the Orbital trailer',
    speech: { id: 'lXBUi4qgsyw', seconds: 70, date: '2025-06-23', title: 'Henry Busili’s Platinum Prize speech' },
  },
};

// The path so far. Every date comes from the sources above, the credits below or a video's own upload date.
export const milestones: { year: string; title: string; body: string; href?: string }[] = [
  { year: 'Zambia', title: 'First songs', body: 'Poems from English class turn into songs, and while he is still a teenager they reach the Zambian charts.' },
  { year: '2009', title: 'A first film credit', body: 'Music and sound design for Gabriel Chiang’s short, El Avicultor.' },
  { year: '2014', title: 'The Starting XI', body: 'A return to music: a mixtape that tells his own story through the positions of a football team.', href: 'music/#the-starting-xi' },
  { year: '2024', title: 'All in', body: 'Henry leaves his job to follow the calling, and releases Patterns, Brightwater and Visions of Victory within a month.', href: 'work/?filter=film' },
  { year: '2025', title: 'Platinum Prize', body: '“Periapsis”, his score for the Orbital trailer, wins in Film/Game Music at the Carl Reinecke International Music Competition.', href: 'work/orbital-periapsis/' },
  { year: '2026', title: 'The studio opens', body: 'The trailer for The Price of Purpose launches OneMalachite Studios to the public.', href: 'work/the-price-of-purpose/' },
];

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
