// The listening room (components/ListeningRoom.astro): picks a score, crossfades its picture and plays its video in place.
import { showMini, hideMini } from './mini';
const PLAYER = 'https://www.youtube-nocookie.com';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

document.querySelectorAll<HTMLElement>('[data-room]').forEach((room) => {
  const one = <T extends HTMLElement>(sel: string) => room.querySelector<T>(sel)!;
  const screen = one('[data-screen]');
  const art = one('[data-art]');
  const glow = one('[data-glow]').parentElement!;
  const play = one<HTMLButtonElement>('[data-play]');
  const rows = [...room.querySelectorAll<HTMLButtonElement>('[data-track]')];
  let row = rows[0];
  let frame: HTMLIFrameElement | null = null;
  let hello = 0; // asks the player for updates until it answers
  let answered = false;
  let buffering = false;
  let time = 0;
  let inView = true;

  // 'waiting' is a loaded player that hasn't said it is playing: some phones want a second tap, on the video itself
  type State = 'idle' | 'loading' | 'waiting' | 'playing' | 'paused';
  const words: Record<State, string> = { idle: 'Ready to play', loading: 'Loading', waiting: 'Press play on the video', playing: 'Now playing', paused: 'Paused' };
  const state = (s: State) => {
    room.dataset.state = s;
    const status = one('[data-s]');
    if (status.textContent !== words[s]) status.textContent = words[s];
    verb(row, s === 'playing' ? 'Pause ' : 'Play ');
    mini();
  };
  const verb = (r: HTMLElement, to: string) => (r.querySelector('[data-verb]')!.textContent = to);
  const tell = (func: string) => frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), PLAYER);
  const progress = () => row.style.setProperty('--p', String(Math.min(1, time / Number(row.dataset.seconds))));

  function swap(box: HTMLElement, src: string, srcset?: string) {
    const old = [...box.querySelectorAll('img')];
    const img = old[0].cloneNode() as HTMLImageElement;
    img.className = 'is-in';
    img.loading = 'eager';
    if (srcset) img.srcset = srcset;
    img.src = src;
    box.append(img);
    const show = () => {
      if (box.lastElementChild !== img) return img.remove(); // another score was chosen while this one loaded
      void img.offsetWidth;
      img.classList.remove('is-in');
      old.forEach((o) => {
        o.classList.add('is-out');
        window.setTimeout(() => o.remove(), calm.matches ? 0 : 950);
      });
    };
    img.decode().then(show, show);
  }

  function stop() {
    window.clearInterval(hello);
    frame?.remove();
    frame = null;
    time = 0;
    row.style.removeProperty('--p');
    state('idle');
  }

  function start() {
    window.clearInterval(hello);
    frame?.remove();
    answered = buffering = false;
    time = 0;
    frame = document.createElement('iframe');
    frame.src = `${PLAYER}/embed/${row.dataset.track}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    frame.title = `${row.dataset.title}, video`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    screen.append(frame);
    state('loading');
    document.dispatchEvent(new CustomEvent('media:play', { detail: room }));
    const mine = frame;
    hello = window.setInterval(() => {
      if (answered || frame !== mine) return window.clearInterval(hello);
      mine.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: room.id, channel: 'widget' }), PLAYER);
    }, 400);
    // Only the player's own word turns the bars on
    mine.addEventListener('load', () =>
      window.setTimeout(() => frame === mine && !buffering && room.dataset.state === 'loading' && state('waiting'), 4000),
    );
  }

  /** Puts a score on the screen. What was happening carries on: music goes on with the new score, silence stays silent. */
  function choose(next: HTMLButtonElement) {
    if (next === row) return;
    const playing = room.dataset.state !== 'idle';
    if (playing) stop();
    row.removeAttribute('aria-current');
    row = next;
    row.setAttribute('aria-current', 'true');
    const d = row.dataset;
    one('[data-t]').textContent = d.title!;
    one('[data-r]').textContent = d.role!;
    one('[data-c]').textContent = d.context!;
    one('[data-play-label]').textContent = `Play ${d.title}`;
    one<HTMLAnchorElement>('[data-yt]').href = `https://www.youtube.com/watch?v=${d.track}`;
    room.style.setProperty('--tint', d.tint!);
    swap(art, d.src!, d.srcset);
    swap(glow, d.glowsrc!);
    if (playing) start();
  }

  // Pressing a row plays it. Pressing the one that is playing pauses it.
  rows.forEach((r) =>
    r.addEventListener('click', () => {
      if (r !== row) {
        choose(r);
        if (room.dataset.state === 'idle') start();
      } else if (room.dataset.state === 'idle') start();
      else if (room.dataset.state === 'playing') tell('pauseVideo');
      else if (room.dataset.state !== 'loading') tell('playVideo');
    }),
  );
  room.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) =>
    b.addEventListener('click', () => {
      const open = rows.filter((r) => !r.closest('[hidden]'));
      if (open.length) choose(open[(open.indexOf(row) + Number(b.dataset.step) + open.length) % open.length]);
    }),
  );
  play.addEventListener('click', () => {
    start();
    frame?.focus({ preventScroll: true });
  });

  // The player reports where it is. Without its answers everything still works, only the progress line stays empty.
  window.addEventListener('message', (e) => {
    if (!frame || e.origin !== PLAYER || e.source !== frame.contentWindow || typeof e.data !== 'string') return;
    let info: { currentTime?: number; playerState?: number } | undefined;
    try {
      info = JSON.parse(e.data).info;
    } catch {
      return;
    }
    answered = true;
    if (!info || typeof info !== 'object') return;
    if (typeof info.currentTime === 'number') {
      time = info.currentTime;
      progress();
      mini();
    }
    if (typeof info.playerState === 'number') buffering = info.playerState === 3;
    if (info.playerState === 0) stop();
    else if (info.playerState === 1) state('playing');
    else if (info.playerState === 2) state('paused');
  });

  // Anything else that makes sound closes this player
  document.addEventListener('media:play', (e) => (e as CustomEvent).detail !== room && frame && stop());

  function mini() {
    if ((room.dataset.state !== 'playing' && !(room.dataset.state === 'waiting' && !answered)) || inView) return hideMini(room);
    showMini({
      owner: room,
      title: row.dataset.title!,
      time: `${fmt(time)} / ${fmt(Number(row.dataset.seconds))}`,
      pause: () => (answered ? tell('pauseVideo') : stop()),
      show: () => {
        screen.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
        frame?.focus({ preventScroll: true });
      },
    });
  }
  new IntersectionObserver((entries) => {
    inView = entries.at(-1)!.isIntersecting;
    mini();
  }).observe(screen);

  // Links to one score (music/#score-<id>) open the room on it
  const fromHash = () => {
    const hit = rows.find((r) => `#score-${r.dataset.track}` === location.hash);
    if (hit && hit !== row) choose(hit);
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);

  // When a filter hides the chosen score, the first one left takes the screen, unless something is playing
  const refit = () => {
    if (!row.closest('[hidden]') || room.dataset.state !== 'idle') return;
    const next = rows.find((r) => !r.closest('[hidden]'));
    if (next) choose(next);
  };
  refit();
  room.addEventListener('room:filtered', refit);
});
