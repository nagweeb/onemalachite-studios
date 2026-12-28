/**
 * The opening film on the home page. It plays once, then rests on a quiet loop of the finished name.
 * Whenever something is missing (reduced motion, data saver, a slow line, an error) the finished picture takes its place.
 * The picture is decoration: every word and button on the page is there from the start and never waits for it.
 */
const SEEN = 'onemalachite-opening'; // also read by the inline script in Hero.astro
const remember = () => {
  try {
    sessionStorage.setItem(SEEN, '1');
  } catch {
    /* Private windows may refuse. The film then plays again. */
  }
};

/** AV1 is about half the size. Used only where the device says it decodes it smoothly in hardware. */
async function codec(width: number, height: number) {
  try {
    const info = await navigator.mediaCapabilities.decodingInfo({
      type: 'file',
      video: { contentType: 'video/mp4; codecs="av01.0.08M.08"', width, height, bitrate: 3e6, framerate: 30 },
    });
    if (info.supported && info.smooth && info.powerEfficient) return 'av1';
  } catch {
    /* Older browsers */
  }
  return 'h264';
}

const hero = document.querySelector<HTMLElement>('[data-film]');
if (hero) {
  const main = hero.querySelector<HTMLVideoElement>('[data-main]')!;
  const loop = hero.querySelector<HTMLVideoElement>('[data-rest]')!;
  const pause = hero.querySelector<HTMLButtonElement>('[data-pause]')!;
  const upright = matchMedia('(max-aspect-ratio: 1/1), (max-width: 700px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let held = false; // paused by the visitor
  let shown = true; // on screen
  let watch = 0;
  const state = (to?: string) => {
    if (to) hero.dataset.state = to;
    return hero.dataset.state;
  };
  const current = () => (state() === 'resting' ? loop : state() === 'playing' ? main : null);

  const finish = () => {
    window.clearInterval(watch);
    main.pause();
    loop.pause();
    state('done');
    remember();
  };
  const go = () => {
    const video = current();
    if (!video) return;
    if (held || !shown || document.hidden) video.pause();
    else video.play().catch((e: Error) => e.name === 'NotAllowedError' && finish());
  };

  async function play() {
    const kind = upright.matches ? 'mid' : 'wide';
    const box = main.getBoundingClientRect();
    const ratio = kind === 'mid' ? 1080 / 1188 : 2240 / 960;
    const drawn = Math.max(box.height, box.width / ratio) * Math.min(devicePixelRatio, 2);
    const size = drawn < (kind === 'mid' ? 960 : 760) ? 's' : 'l';
    const kin = await codec(kind === 'mid' ? 1080 : 2240, kind === 'mid' ? 1188 : 960);
    if (state() !== 'start') return;
    const at = (part: string) => `${hero!.dataset.film}${kind}-${part}-${size}-${kin}.mp4`;
    let ready = false;
    let time = -1;
    let moved = performance.now();
    const show = () => {
      if (ready || state() !== 'start') return;
      ready = true;
      state('playing');
      go();
    };
    // The loop is fetched for the film's last seconds only: visitors who scroll on or leave never download it
    const LEAD = 5;
    main.addEventListener('timeupdate', () => {
      if (loop.src || state() !== 'playing' || !(main.duration - main.currentTime < LEAD)) return;
      loop.src = at('loop');
      loop.preload = 'auto';
      loop.load();
    });
    main.src = at('film');
    main.load();
    // Shown only once a frame is really there, so the first picture hands over without a blink
    if ('requestVideoFrameCallback' in main) main.requestVideoFrameCallback(show);
    else (main as HTMLVideoElement).addEventListener('timeupdate', show, { once: true });
    main.addEventListener('error', finish, { once: true });
    main.addEventListener(
      'ended',
      () => {
        if (state() !== 'playing') return;
        remember();
        if (loop.readyState < 3) return finish();
        state('resting');
        go();
      },
      { once: true },
    );
    main.play().catch((e: Error) => e.name !== 'AbortError' && finish());
    // A connection that can't keep up gets the finished picture instead of a frozen one
    watch = window.setInterval(() => {
      if (state() !== 'start' && state() !== 'playing') return window.clearInterval(watch);
      const now = performance.now();
      if (main.currentTime !== time || held || !shown || document.hidden) {
        time = main.currentTime;
        moved = now;
      } else if (now - moved > (ready ? 3500 : 7000)) finish();
    }, 500);
  }

  const line = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (line?.saveData || /2g/.test(line?.effectiveType ?? '')) finish();
  else if (state() === 'start') void play();

  pause.addEventListener('click', () => {
    held = !held;
    pause.toggleAttribute('data-paused', held);
    pause.setAttribute('aria-label', held ? 'Play the opening film' : 'Pause the opening film');
    go();
  });
  new IntersectionObserver(
    (entries) => {
      shown = entries.at(-1)!.intersectionRatio > 0.02;
      go();
    },
    { threshold: [0, 0.02, 0.05] },
  ).observe(hero);
  document.addEventListener('visibilitychange', go);
  // Leaving halfway counts as having seen it, so coming back doesn't start it again
  window.addEventListener('pagehide', () => state() !== 'start' && remember());
  window.addEventListener('pageshow', (e) => e.persisted && go());
  // Turning the phone changes the picture, so the finished one takes over
  upright.addEventListener('change', () => state() !== 'done' && finish());
  still.addEventListener('change', () => still.matches && finish());
}

export {};
