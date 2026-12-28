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
  let timers: number[] = []; // everything waiting on the current player, cleared with it
  let answered = false;
  let stalled = 0; // set while the player reports that it is fetching more
  let last = 0; // when a player was last opened
  let time = 0;
  let inView = true;

  // 'waiting' is a player that has answered but isn't playing: some phones want a second tap, on the video itself
  type State = 'idle' | 'loading' | 'waiting' | 'playing' | 'buffering' | 'paused' | 'error';
  const words: Record<State, string> = {
    idle: 'Ready to play',
    loading: 'Loading the video',
    waiting: 'Press play on the video',
    playing: 'Now playing',
    buffering: 'Buffering',
    paused: 'Paused',
    error: 'Not playing',
  };
  const state = (s?: State) => {
    if (!s) return room.dataset.state as State;
    if (s === room.dataset.state && s !== 'loading') return s; // a new try waits its full time again
    room.dataset.state = s;
    const status = one('[data-s]');
    if (status.textContent !== words[s]) status.textContent = words[s];
    verb(row, s === 'playing' ? 'Pause ' : 'Play ');
    if (s === 'loading' || s === 'buffering') later(() => state() === s && help(SLOW), PATIENCE);
    else if (s !== 'error') help('');
    mini();
  };
  const later = (then: () => void, ms: number) => void timers.push(window.setTimeout(then, ms));
  const clear = () => {
    timers.forEach((t) => (window.clearTimeout(t), window.clearInterval(t)));
    timers = [];
    window.clearTimeout(stalled);
    stalled = 0;
  };

  // When a video doesn't start: what happened, a new try, and the same video on YouTube
  const PATIENCE = 8000;
  const SLOW = 'This is taking longer than usual.';
  const box = one('[data-help]');
  const again = one<HTMLButtonElement>('[data-again]');
  const help = (text: string, retry = true) => {
    const line = one('[data-help-text]');
    if (line.textContent !== text) line.textContent = text;
    box.hidden = !text;
    again.hidden = !retry;
  };
  const fail = (text: string, retry = true) => {
    clear();
    frame?.remove();
    frame = null;
    state('error');
    help(text, retry);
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
    clear();
    frame?.remove();
    frame = null;
    time = 0;
    row.style.removeProperty('--p');
    state('idle');
  }

  function start(from = 0) {
    clear();
    frame?.remove();
    frame = null;
    answered = false;
    time = from;
    if (!navigator.onLine) return fail('You appear to be offline. Reconnect, then try again.');
    help('');
    state('loading');
    document.dispatchEvent(new CustomEvent('media:play', { detail: room }));
    // Stepping quickly through the list opens only the score someone settles on
    const wait = performance.now() - last < 600 ? 350 : 0;
    last = performance.now();
    if (wait) later(() => open(from), wait);
    else open(from);
  }

  function open(from: number) {
    last = performance.now();
    frame = document.createElement('iframe');
    frame.src = `${PLAYER}/embed/${row.dataset.track}?autoplay=1&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}${from ? `&start=${Math.floor(from)}` : ''}`;
    frame.title = `${row.dataset.title}, video`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    screen.append(frame);
    const mine = frame;
    // The picture stays until the player has something to show
    mine.addEventListener('load', () => mine.classList.add('is-ready'));
    // Asks the player for updates, and for its errors, until it answers. Only its own word turns the bars on.
    timers.push(
      window.setInterval(() => {
        if (answered) return;
        const say = (what: object) => mine.contentWindow?.postMessage(JSON.stringify({ id: room.id, channel: 'widget', ...what }), PLAYER);
        say({ event: 'listening' });
        say({ event: 'command', func: 'addEventListener', args: ['onError'] });
      }, 300),
    );
  }

  /** Puts a score on the screen. What was happening carries on: music goes on with the new score, silence stays silent. */
  function choose(next: HTMLButtonElement) {
    if (next === row) return;
    // After a failure the next score is a new try, not a silent stop
    const playing = state() !== 'idle';
    if (playing) stop();
    row.removeAttribute('aria-current');
    row = next;
    row.setAttribute('aria-current', 'true');
    const d = row.dataset;
    one('[data-t]').textContent = d.title!;
    one('[data-r]').textContent = d.role!;
    one('[data-c]').textContent = d.context!;
    one('[data-play-label]').textContent = `Play ${d.title}`;
    room.querySelectorAll<HTMLAnchorElement>('[data-yt]').forEach((l) => (l.href = `https://www.youtube.com/watch?v=${d.track}`));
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
        if (state() === 'idle') start();
      } else if (state() === 'idle' || state() === 'error') start();
      else if (state() === 'playing') tell('pauseVideo');
      else if (state() !== 'loading') tell('playVideo');
    }),
  );
  // Steps through the whole list and passes over what a filter hides. The score on screen may itself be hidden
  // (it keeps playing when the filter changes), and its own place in the list still decides what comes next.
  const hidden = (r: HTMLElement) => !!r.closest('[hidden]');
  room.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) =>
    b.addEventListener('click', () => {
      let i = rows.indexOf(row);
      for (let n = rows.length; n; n--) {
        i = (i + Number(b.dataset.step) + rows.length) % rows.length;
        if (!hidden(rows[i])) return choose(rows[i]);
      }
    }),
  );
  play.addEventListener('click', () => {
    start();
    frame?.focus({ preventScroll: true });
  });
  again.addEventListener('click', () => {
    start(time > 5 ? time : 0);
    // This button has just disappeared, so the keyboard goes on from the score itself
    if (state() !== 'error') (hidden(row) ? one('[data-step="1"]') : row).focus({ preventScroll: true });
  });
  window.addEventListener('online', () => state() === 'error' && !again.hidden && help('You’re back online.'));

  // The player reports where it is. Without its answers everything still works, only the progress line stays empty.
  window.addEventListener('message', (e) => {
    if (!frame || e.origin !== PLAYER || e.source !== frame.contentWindow || typeof e.data !== 'string') return;
    let said: { event?: string; info?: number | { currentTime?: number; playerState?: number } | null };
    try {
      said = JSON.parse(e.data);
    } catch {
      return;
    }
    if (!answered) {
      answered = true;
      later(() => state() === 'loading' && !stalled && state('waiting'), 4000);
    }
    const { info } = said;
    // YouTube's numbers: 100 is gone or private, 101 and 150 may not be shown on other sites
    if (said.event === 'onError')
      return [100, 101, 150].includes(Number(info)) ? fail('This video can’t be played here. It may still be on YouTube.', false) : fail('The video stopped with an error.');
    if (!info || typeof info !== 'object') return;
    if (typeof info.currentTime === 'number') {
      time = info.currentTime;
      progress();
      mini();
    }
    if (typeof info.playerState === 'number') {
      window.clearTimeout(stalled);
      // A short pause for breath isn't worth a word; a longer one is
      stalled = info.playerState === 3 ? window.setTimeout(() => state() !== 'loading' && state('buffering'), 700) : 0;
    }
    if (info.playerState === 0) stop();
    else if (info.playerState === 1) state('playing');
    else if (info.playerState === 2) state('paused');
  });

  // Anything else that makes sound closes this player
  document.addEventListener('media:play', (e) => (e as CustomEvent).detail !== room && state() !== 'idle' && stop());

  function mini() {
    if ((state() !== 'playing' && state() !== 'buffering') || inView) return hideMini(room);
    showMini({
      owner: room,
      title: row.dataset.title!,
      time: `${fmt(time)} / ${fmt(Number(row.dataset.seconds))}`,
      pause: () => tell('pauseVideo'),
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
    if (!hidden(row) || state() !== 'idle') return;
    const next = rows.find((r) => !hidden(r));
    if (next) choose(next);
  };
  refit();
  room.addEventListener('room:filtered', refit);
});
