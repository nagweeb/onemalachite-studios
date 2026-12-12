/**
 * Every fact on the site lives here, so updates don't touch the layout.
 * Sources are noted next to each block. Nothing here is invented: when a
 * detail couldn't be verified (release date, platforms, IMDb credits) it is left out.
 */
import type { ImageMetadata } from 'astro';

import popStairs from '../assets/media/pop-temple-stairs.jpg';
import popExterior from '../assets/media/pop-sanctuary-exterior.jpg';
import popTitle from '../assets/media/pop-title.jpg';
import emblemScene from '../assets/media/studio-emblem-scene.jpg';
import channelTrailer from '../assets/media/channel-trailer.jpg';
import brandIntro from '../assets/media/brand-intro.jpg';
import brightwater from '../assets/media/brightwater.jpg';
import patterns from '../assets/media/patterns.jpg';
import dreamsSamurai from '../assets/media/dreams-samurai.jpg';
import adl from '../assets/media/adl-trailer.jpg';
import orbital from '../assets/media/orbital.jpg';
import closingTime from '../assets/media/closing-time.jpg';
import grizzly from '../assets/media/grizzly-business.jpg';
import mia from '../assets/media/mias-world.jpg';
import greg from '../assets/media/greg-its-all-a-game.jpg';
import journey from '../assets/media/composers-journey.jpg';
import tethergeist from '../assets/media/tethergeist.jpg';
import henry from '../assets/media/henry-busili.jpg';

export const studio = {
  name: 'OneMalachite Studios',
  short: 'OneMalachite',
  founder: 'Henry “Malachite” Busili',
  founderPlain: "Henry 'Malachite' Busili",
  tagline: 'There Is Only OneMalachite.',
  // From onemalachite.com and the trailer description
  mission: 'Creating and innovating in pursuit of truth, purpose, and hope.',
  motto: 'Many Expressions, One Calling',
  email: 'malachite@onemalachite.com',
  // The Stan booking page provided in the brief is deactivated ("under construction", HTTP 404, Dec 2026).
  // Henry's YouTube descriptions link this Calendly consult instead; it is live (30 min, video call).
  booking: 'https://calendly.com/onemalachite/onemalachite-consult',
  bookingLabel: 'Book a free 30-minute consult',
  officialSite: 'https://www.onemalachite.com',
};

export const links = {
  composerReel: 'https://play.reelcrafter.com/pket7e1dSMW673chNUs10w',
  videoReel: 'https://play.reelcrafter.com/3rlDbG7NQyKM_6obz5j9Qg',
  imdb: 'https://www.imdb.com/name/nm16983274/',
  linkedin: 'https://www.linkedin.com/in/onemalachite/',
  linktree: 'https://linktr.ee/onemalachite',
  youtube: 'https://www.youtube.com/@OneMalachite',
  youtubeSubscribe: 'https://www.youtube.com/@OneMalachite?sub_confirmation=1',
  paypal: 'https://paypal.me/formalachite',
  coffee: 'https://buymeacoffee.com/xf9pzvm8fjl',
};

export type SocialId = 'youtube' | 'instagram' | 'tiktok' | 'x' | 'linkedin' | 'twitch' | 'kick' | 'imdb';
// All from linktr.ee/onemalachite
export const socials: { id: SocialId; label: string; href: string }[] = [
  { id: 'youtube', label: 'YouTube', href: links.youtube },
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/onemalachite/' },
  { id: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@onemalachite' },
  { id: 'x', label: 'X', href: 'https://x.com/OneMalachite' },
  { id: 'linkedin', label: 'LinkedIn', href: links.linkedin },
  { id: 'twitch', label: 'Twitch', href: 'https://www.twitch.tv/onemalachite' },
  { id: 'kick', label: 'Kick', href: 'https://kick.com/onemalachite' },
  { id: 'imdb', label: 'IMDb', href: links.imdb },
];

export const nav = [
  { href: '#purpose', label: 'Projects' },
  { href: '#music', label: 'Music & Sound' },
  { href: '#cinematics', label: 'Cinematics' },
  { href: '#services', label: 'Services' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
];

export interface Video {
  id: string; // YouTube id
  title: string;
  seconds: number;
  date: string; // ISO upload date
  image: ImageMetadata;
  alt: string;
}

// ---------------------------------------------------------------------------
// The Price of Purpose (source: official trailer + its description, YouTube, 5 Dec 2026)
export const purpose = {
  title: 'The Price of Purpose',
  logline: 'Many desire purpose. Few consider its cost.',
  summary:
    'A short, immersive 3D game experience built in Unreal Engine. Set in a mysterious ancient desert sanctuary, it explores the sacrifices, choices and challenges that come with pursuing purpose.',
  question: 'Have you counted the cost?',
  facts: [
    { k: 'Studio', v: 'OneMalachite Studios' },
    { k: 'Format', v: 'Short 3D game experience' },
    { k: 'Engine', v: 'Unreal Engine' },
    { k: 'Status', v: 'In development' },
  ],
  trailer: {
    id: 'H_7C_fkEyTI',
    title: 'The Price of Purpose · Official Game Trailer',
    seconds: 66,
    date: '2026-12-06',
    image: popTitle,
    alt: 'The Price of Purpose title card in carved gold lettering',
  } satisfies Video,
  stills: [
    { image: popStairs, alt: 'Torch-lit stone stairs leading to the red doors of the desert sanctuary' },
    { image: popExterior, alt: 'The ancient sanctuary half-buried in desert sand, seen from above' },
    { image: popTitle, alt: 'The Price of Purpose title card' },
    { image: emblemScene, alt: 'The OneMalachite Studios emblem rising over a dark mountain range, from the trailer opening' },
  ],
  credits: 'Desert assets: Realistic Desert Pack by DigitalTris Studio; water materials by tharlevfx (both CC BY 4.0).',
};

// ---------------------------------------------------------------------------
// Music (source: Composer Reel on ReelCrafter; durations from the reel)
export const theme = {
  title: 'OneMalachite Theme',
  note: 'The studio’s own theme, from onemalachite.com',
  src: 'audio/onemalachite-theme.mp3',
};

export type Mood = 'Score' | 'Sync';
export const composerReel: { title: string; mood: string; seconds: number; kind: Mood }[] = [
  { title: 'Action / Drama Score', mood: 'Intense & orchestral', seconds: 47, kind: 'Score' },
  { title: 'Love Score', mood: 'Elegant & joyful', seconds: 70, kind: 'Score' },
  { title: 'Sci-Fi Score', mood: 'Futuristic & atmospheric', seconds: 127, kind: 'Score' },
  { title: 'Sadness Score', mood: 'Painful & reflective', seconds: 82, kind: 'Score' },
  { title: 'Anime Score', mood: 'Beautiful & hopeful', seconds: 113, kind: 'Score' },
  { title: 'Fantasy Score', mood: 'Mysterious & grand', seconds: 110, kind: 'Score' },
  { title: 'Suspense / Thriller Score', mood: 'Dark & tense', seconds: 40, kind: 'Score' },
  { title: 'Audio Brand Logo', mood: 'Cinematic brand mnemonic', seconds: 15, kind: 'Sync' },
  { title: 'Cinematic Sci-Fi', mood: 'Trailer music', seconds: 125, kind: 'Sync' },
  { title: 'Game Trailer', mood: 'Synced score', seconds: 69, kind: 'Sync' },
  { title: 'Commercial Sync', mood: 'Quirky score', seconds: 45, kind: 'Sync' },
  { title: 'Suspense / Thriller', mood: 'Film score to picture', seconds: 39, kind: 'Sync' },
  { title: 'In-Game Adaptive Score', mood: 'Tethergeist demo', seconds: 232, kind: 'Sync' },
  { title: 'Plugin Trailer', mood: 'Synced score', seconds: 66, kind: 'Sync' },
];

// Scores to picture, all on the OneMalachite YouTube channel (descriptions checked for each)
export const scoredToPicture: (Video & { context: string })[] = [
  {
    id: 'pew4hcRrVrI',
    title: 'Activities of Daily Living',
    context: 'Trailer score · The Cue Tube competition',
    seconds: 67,
    date: '2025-07-14',
    image: adl,
    alt: 'An elderly man in close-up, from the Activities of Daily Living trailer',
  },
  {
    id: 'q92B98F8OTw',
    title: 'Orbital',
    context: 'Sci-fi trailer score · UJAM contest entry. Film by Hashem Al-Ghaili',
    seconds: 125,
    date: '2025-05-12',
    image: orbital,
    alt: 'A presenter aboard a space station with Earth through the window, from the Orbital trailer',
  },
  {
    id: 'MIpzjQg69eA',
    title: 'Closing Time',
    context: 'Indie Film Contest score. Film by Tané Hopper',
    seconds: 199,
    date: '2025-07-31',
    image: closingTime,
    alt: 'A woman on a night street, from the short film Closing Time',
  },
  {
    id: 'yic06KZyyUY',
    title: 'Grizzly Business',
    context: 'Indie Film Contest score. Film by Kyle Nelson',
    seconds: 235,
    date: '2025-07-31',
    image: grizzly,
    alt: 'An animated bear at a cluttered desk, from Grizzly Business',
  },
  {
    id: 'RwjOhNkF8lU',
    title: 'Mia’s World',
    context: 'Anime trailer score · The Cue Tube competition',
    seconds: 116,
    date: '2025-05-14',
    image: mia,
    alt: 'Anime artwork of a traveller at a glowing portal',
  },
  {
    id: 'aaL0OOXuA-4',
    title: 'Greg, It’s All A Game',
    context: 'Comedy score & sound design · The Cue Tube competition',
    seconds: 113,
    date: '2025-06-14',
    image: greg,
    alt: 'Title artwork for Greg It’s All A Game',
  },
  {
    id: 'eZ7A0j2S0jE',
    title: 'The Composer’s Journey',
    context: 'Orchestral Tools competition. Berlin Free Orchestra only',
    seconds: 103,
    date: '2025-06-11',
    image: journey,
    alt: 'Illustration of a composer writing in a sunlit forest',
  },
];

// ---------------------------------------------------------------------------
// Cinematics (source: Video Editor Reel on ReelCrafter + YouTube)
export type FilmKind = 'Original short film' | 'Concept trailer' | 'Studio piece';
export interface Film {
  title: string;
  kind: FilmKind;
  roles: string;
  seconds: number;
  image: ImageMetadata;
  alt: string;
  note?: string;
  youtube?: string; // playable in place when it's on YouTube
}
export const films: Film[] = [
  {
    title: 'Visions of Victory: A Dreamer’s Journey',
    kind: 'Original short film',
    roles: 'Writer · Director · Editor · Composer',
    seconds: 112,
    image: dreamsSamurai,
    alt: 'A lone samurai silhouetted in blue mist with a drawn sword',
    note: 'A warrior who dreams his battles before they happen, and so walks into them at peace. Visuals made with RunwayML and Artlist stock footage; score after Hans Zimmer.',
    youtube: 'LYuhuINIhrQ',
  },
  {
    title: 'Brightwater',
    kind: 'Concept trailer',
    roles: 'Video editing',
    seconds: 79,
    image: brightwater,
    alt: 'Riders with swords charging through blue fog',
  },
  {
    title: 'Patterns',
    kind: 'Concept trailer',
    roles: 'Video editing',
    seconds: 90,
    image: patterns,
    alt: 'Shafts of orange light falling between dark columns',
  },
  {
    title: 'OneMalachite Channel Trailer',
    kind: 'Studio piece',
    roles: 'Video editing',
    seconds: 62,
    image: channelTrailer,
    alt: 'Coins and banknotes scattered on a dark table',
  },
  {
    title: 'OneMalachite Brand Intro',
    kind: 'Studio piece',
    roles: 'Live-action editing',
    seconds: 34,
    image: brandIntro,
    alt: 'A figure walking on still water at sunset',
  },
];

// ---------------------------------------------------------------------------
// Services (from onemalachite.com, Linktree, ReelCrafter bios)
export const services = [
  {
    n: '01',
    title: 'Original Score',
    body: 'Film, trailer and game music written to picture: orchestral, piano, hybrid and genre work, mixed and delivered.',
    proof: 'Orbital · Closing Time · Mia’s World',
    image: orbital,
    alt: 'Still from the Orbital sci-fi trailer',
    href: '#music',
    cta: 'Hear the scores',
  },
  {
    n: '02',
    title: 'Sound Design & Audio Engineering',
    body: 'SFX, ambiences, sonic logos and mixing from a certified audio engineer, including the music and SFX for El Avicultor.',
    proof: 'Audio Brand Logo · Greg, It’s All A Game',
    image: greg,
    alt: 'Title art for Greg It’s All A Game',
    href: links.composerReel,
    cta: 'Composer reel',
  },
  {
    n: '03',
    title: 'Game Development & Game Audio',
    body: 'Unreal Engine experiences and adaptive in-game scores that follow the player.',
    proof: 'The Price of Purpose · Tethergeist adaptive score',
    image: tethergeist,
    alt: 'Tethergeist title screen, for which OneMalachite wrote an adaptive score',
    href: '#purpose',
    cta: 'See the game',
  },
  {
    n: '04',
    title: 'Cinematics & Trailers',
    body: 'Concept trailers, short films and brand pieces, taken from the first idea through edit and score.',
    proof: 'Visions of Victory · Brightwater · Patterns',
    image: brightwater,
    alt: 'Still from the Brightwater concept trailer',
    href: '#cinematics',
    cta: 'Watch the films',
  },
  {
    n: '05',
    title: 'Video Editing & Post-Production',
    body: 'Commercials, trailers, short films and branded content, cut in Final Cut Pro and Premiere Pro with pacing and flow in mind.',
    proof: 'Video editor reel',
    image: patterns,
    alt: 'Still from the Patterns concept trailer',
    href: links.videoReel,
    cta: 'Editor reel',
  },
];

// ---------------------------------------------------------------------------
// About (ReelCrafter biographies + the competition video on YouTube)
export const about = {
  portrait: henry,
  portraitAlt: 'Portrait of Henry “Malachite” Busili',
  roles: ['Composer', 'Producer', 'Audio engineer', 'Video editor', 'Game developer'],
  influences: 'Hans Zimmer, Max Richter, James Horner, Javier Navarrete',
  films: 'Gladiator, Interstellar, Manchester by the Sea, The Dark Knight trilogy',
  tools: 'Unreal Engine, Final Cut Pro, Adobe Premiere Pro',
  award: {
    title: 'Platinum Prize, Film/Game Music',
    event: 'Carl Reinecke International Music Competition 2025',
    work: '“Periapsis”, an original score for the Orbital trailer',
    video: { id: 'lXBUi4qgsyw', title: 'Platinum Prize winner’s speech', seconds: 70 },
  },
};

export const projectTypes = [
  'Film or trailer score',
  'Game music / game audio',
  'Sound design',
  'Video editing',
  'Cinematic / trailer production',
  'Collaboration or partnership',
  'Something else',
];

export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
