/**
 * The walk to the sanctuary doors on the home page. One unbroken shot from the game's own trailer, moved by plain
 * scrolling: scroll on and the camera walks forward, scroll back and it walks back. The page itself is never slowed or
 * held. The video is made of many key frames, so any moment of it can be shown at once.
 * Reduced motion, data saver, no script or an error: the still picture at normal height.
 */
const section = document.querySelector<HTMLElement>('[data-walk]');
if (section?.classList.contains('is-walk')) {
  const stage = section.querySelector<HTMLElement>('.pop__stage')!;
  const video = section.querySelector<HTMLVideoElement>('[data-walk-video]')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const FPS = 60;
  const EASE = 0.13; // seconds: rounds off the steps of a mouse wheel
  let now = -1; // where the camera is, 0 to 1
  let last = 0;
  let near = false;
  let running = 0;
  let ready = false;
  let asked = false;
  let file = '';

  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const soft = (x: number) => ((t) => t * t * (3 - 2 * t))(clamp(x));

  /** The camera sets off while the section slides in and settles as it leaves, so it never starts or stops with a jolt */
  const goal = () => {
    const h = stage.offsetHeight;
    const lead = h * 0.45;
    return clamp((lead - section.getBoundingClientRect().top) / (section.offsetHeight - h + lead + h * 0.12));
  };

  /** The words step aside for the walk and return at the doors */
  let shown = -1;
  const words = (p: number) => {
    const w = Math.round(Math.max(1 - soft((p - 0.2) / 0.14), soft((p - 0.76) / 0.13)) * 100) / 100;
    if (w === shown) return;
    shown = w;
    stage.style.setProperty('--words', String(w));
    stage.toggleAttribute('data-clear', w < 0.4);
  };

  const seek = () => {
    if (!ready || video.seeking) return;
    const frames = Math.round(video.duration * FPS);
    const t = (Math.round(now * (frames - 1)) + 0.5) / FPS;
    if (Math.abs(video.currentTime - t) > 0.4 / FPS) video.currentTime = t;
  };

  const frame = (time: number) => {
    const to = goal();
    const dt = Math.min(0.1, (time - last) / 1000);
    last = time;
    now = now < 0 || Math.abs(to - now) < 0.0004 ? to : now + (to - now) * (1 - Math.exp(-dt / EASE));
    words(now);
    seek();
    running = near ? requestAnimationFrame(frame) : 0;
  };
  const start = () => {
    if (running || !near) return;
    last = performance.now();
    running = requestAnimationFrame(frame);
  };

  /** Back to the still picture. The page only gets shorter when nobody is looking at or past this section. */
  const giveUp = () => {
    ready = false;
    section.removeAttribute('data-ready');
    if (section.getBoundingClientRect().top < innerHeight) return;
    near = false;
    section.classList.remove('is-walk');
    stage.style.removeProperty('--words');
    stage.removeAttribute('data-clear');
  };

  async function fetchFilm() {
    if (asked) return;
    asked = true;
    const box = video.getBoundingClientRect();
    const tall = box.width / box.height < 0.86;
    const pixels = Math.max(box.width, box.height * (tall ? 0.8 : 16 / 9)) * Math.min(devicePixelRatio, 2);
    const name = tall ? 'tall' : pixels > 1500 ? 'wide-l' : 'wide-s';
    try {
      // Fetched whole: moving through a half loaded file would stutter
      const answer = await fetch(`${section!.dataset.walk}${name}.mp4`);
      if (!answer.ok) throw new Error(String(answer.status));
      file = URL.createObjectURL(await answer.blob());
      video.src = file;
      await new Promise<void>((yes, no) => {
        video.addEventListener('loadeddata', () => yes(), { once: true });
        video.addEventListener('error', () => no(new Error('video')), { once: true });
        video.load();
      });
      // Phones draw nothing until a video has been started once
      await video.play().catch(() => {});
      video.pause();
      ready = true;
      now = goal();
      seek();
      const show = () => section!.setAttribute('data-ready', '');
      if (video.seeking) video.addEventListener('seeked', show, { once: true });
      else show();
      video.addEventListener('seeked', seek);
    } catch {
      giveUp();
    }
  }

  // Fetched once someone scrolls and the scene is near, so visitors who stay at the top never download it
  const arm = () =>
    new IntersectionObserver((e, me) => e.at(-1)!.isIntersecting && (me.disconnect(), void fetchFilm()), {
      rootMargin: '150% 0px',
    }).observe(section);
  if (scrollY > 0) arm();
  else window.addEventListener('scroll', arm, { once: true, passive: true });
  new IntersectionObserver((e) => {
    near = e.at(-1)!.isIntersecting && section.classList.contains('is-walk');
    start();
  }, { rootMargin: '10% 0px' }).observe(section);
  calm.addEventListener('change', () => calm.matches && location.reload());
}

export {};
