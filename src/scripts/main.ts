// Client behaviour for every page. No framework: each block looks for its own elements and does nothing if they are absent.
// Everything on the page is readable and usable before this runs; scripts only add playback, filtering and form delivery.

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* Header -------------------------------------------------------------------------------- */
const header = $('[data-header]');
const onScroll = () => header?.classList.toggle('is-solid', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* Desktop dropdowns ------------------------------------------------------------------
 * Click or Enter toggles; hovering opens with a short grace period on the way out, so moving the pointer
 * from the button into the panel never closes it. Esc closes and returns focus to the button. */
const dropdowns = $$('[data-dd]');
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
function setDropdown(dd: HTMLElement, open: boolean, focusBack = false) {
  const btn = $<HTMLButtonElement>('[data-dd-btn]', dd)!;
  const panel = $('[data-dd-panel]', dd)!;
  btn.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
  if (!open && focusBack) btn.focus();
}
const closeAllDropdowns = (except?: HTMLElement) => dropdowns.forEach((d) => d !== except && setDropdown(d, false));
dropdowns.forEach((dd) => {
  const btn = $<HTMLButtonElement>('[data-dd-btn]', dd)!;
  let leaveTimer = 0;
  let hoverOpenedAt = 0;
  btn.addEventListener('click', (e) => {
    window.clearTimeout(leaveTimer);
    // A click that lands just after hover opened the panel means "open", not "toggle closed"
    if (e.detail > 0 && Date.now() - hoverOpenedAt < 600) return;
    const open = btn.getAttribute('aria-expanded') !== 'true';
    closeAllDropdowns(dd);
    setDropdown(dd, open);
  });
  dd.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || !canHover.matches) return;
    window.clearTimeout(leaveTimer);
    if (btn.getAttribute('aria-expanded') !== 'true') hoverOpenedAt = Date.now();
    closeAllDropdowns(dd);
    setDropdown(dd, true);
  });
  dd.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || !canHover.matches) return;
    leaveTimer = window.setTimeout(() => {
      if (!dd.contains(document.activeElement)) setDropdown(dd, false);
    }, 220);
  });
  dd.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
      e.stopPropagation();
      setDropdown(dd, false, true);
    }
    // Arrow keys move through the links in an open panel
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      window.clearTimeout(leaveTimer);
      closeAllDropdowns(dd);
      const links = $$<HTMLAnchorElement>('a', dd);
      if (btn.getAttribute('aria-expanded') !== 'true') setDropdown(dd, true);
      const i = links.indexOf(document.activeElement as HTMLAnchorElement);
      const next = e.key === 'ArrowDown' ? (i + 1) % links.length : i <= 0 ? links.length - 1 : i - 1;
      e.preventDefault();
      links[next]?.focus();
    }
  });
  dd.addEventListener('focusout', (e) => {
    if (!dd.contains(e.relatedTarget as Node)) setDropdown(dd, false);
  });
});
document.addEventListener('click', (e) => {
  if (!(e.target as HTMLElement).closest('[data-dd]')) closeAllDropdowns();
});

/* Mobile menu ------------------------------------------------------------------------
 * A modal <dialog>: the browser puts it in the top layer, traps focus, makes the page behind it inert and
 * handles Esc. The page under it is locked by fixing the body in place, which also holds on iOS Safari. */
const burger = $<HTMLButtonElement>('[data-burger]');
const mnav = $<HTMLDialogElement>('[data-mnav]');
let lockedY = 0;
function lockScroll(on: boolean) {
  const b = document.body.style;
  const root = document.documentElement;
  if (on) {
    lockedY = window.scrollY;
    b.position = 'fixed';
    b.top = `-${lockedY}px`;
    b.left = '0';
    b.right = '0';
  } else {
    b.position = b.top = b.left = b.right = '';
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, lockedY);
    root.style.scrollBehavior = '';
  }
}
// Restore the page and put focus back on the menu button. Called directly on close, because some browsers
// deliver the dialog's close event late.
let menuLocked = false;
let menuCloseTimer = 0;
function afterClose() {
  if (!menuLocked || mnav?.open) return;
  window.clearTimeout(menuCloseTimer);
  menuLocked = false;
  lockScroll(false);
  burger?.setAttribute('aria-expanded', 'false');
  burger?.focus({ preventScroll: true });
}
function openMenu() {
  if (!mnav || mnav.open) return;
  lockScroll(true);
  menuLocked = true;
  mnav.classList.remove('is-closing');
  mnav.showModal();
  burger?.setAttribute('aria-expanded', 'true');
  $<HTMLButtonElement>('[data-mnav-close]', mnav)?.focus();
}
function closeMenu(animate = true) {
  if (!mnav || !mnav.open) return;
  const finish = () => {
    mnav.classList.remove('is-closing');
    if (mnav.open) mnav.close();
    afterClose();
  };
  window.clearTimeout(menuCloseTimer);
  if (animate && !reduceMotion.matches) {
    mnav.classList.add('is-closing');
    menuCloseTimer = window.setTimeout(finish, 160);
  } else finish();
}
if (mnav && burger) {
  burger.addEventListener('click', openMenu);
  $('[data-mnav-close]', mnav)!.addEventListener('click', () => closeMenu());
  mnav.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeMenu();
  });
  // The close event also covers any other way the dialog closes; afterClose only acts once
  mnav.addEventListener('close', afterClose);
  // Choosing a link closes the menu first, so same-page anchors land in the right place
  mnav.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (a) closeMenu(false);
    if (e.target === mnav) closeMenu();
  });
  // Work and Services expand in place; opening one closes the other so the list stays short
  const toggles = $$<HTMLButtonElement>('[data-acc]', mnav);
  toggles.forEach((t) =>
    t.addEventListener('click', () => {
      const open = t.getAttribute('aria-expanded') !== 'true';
      toggles.forEach((o) => {
        o.setAttribute('aria-expanded', String(o === t && open));
        document.getElementById(o.getAttribute('aria-controls')!)!.hidden = !(o === t && open);
      });
      // Bring the opened links into view, without scrolling the toggle itself out of sight
      if (open) {
        const body = $('.mnav__body', mnav)!;
        const sub = document.getElementById(t.getAttribute('aria-controls')!)!;
        const overflow = sub.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom;
        const room = t.getBoundingClientRect().top - body.getBoundingClientRect().top;
        if (overflow > 0) body.scrollBy({ top: Math.min(overflow + 16, room), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
    }),
  );
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => m.matches && closeMenu(false));
}

/* Shared media coordination: only one thing plays at a time --------------------------- */
type PlaySource = HTMLAudioElement | 'video';
const announcePlay = (source: PlaySource) => document.dispatchEvent(new CustomEvent<PlaySource>('media:play', { detail: source }));

/* Hero slideshow ---------------------------------------------------------------------- */
const reel = $('[data-reel]');
if (reel) {
  const slides = $$('[data-slide]', reel);
  const captions = $$('[data-caption]', reel);
  const glows = $$('[data-glow]');
  const count = $('[data-reel-count]', reel)!;
  const toggle = $<HTMLButtonElement>('[data-reel-toggle]', reel)!;
  const watch = $<HTMLButtonElement>('[data-reel-watch]', reel)!;
  const tc = $('[data-reel-tc]', reel)!;
  const data: { id: string; title: string; note: string; tc: string }[] = JSON.parse($<HTMLTemplateElement>('[data-reel-data]', reel)!.innerHTML);
  const total = String(slides.length).padStart(2, '0');
  let i = 0;
  let timer = 0;
  let userPaused = reduceMotion.matches; // reduced motion: start still, visitors can still play it
  let visible = true;

  const show = (n: number) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('is-on', k === i);
      if (k === i) s.removeAttribute('aria-hidden');
      else s.setAttribute('aria-hidden', 'true');
    });
    captions.forEach((c, k) => (c.hidden = k !== i));
    glows.forEach((g, k) => g.classList.toggle('is-on', k === i));
    count.textContent = `${String(i + 1).padStart(2, '0')} / ${total}`;
    watch.dataset.video = data[i].id;
    watch.dataset.title = data[i].title;
    watch.dataset.meta = data[i].note;
    tc.textContent = data[i].tc;
  };
  const running = () => !userPaused && visible && !document.hidden;
  const schedule = () => {
    window.clearInterval(timer);
    if (running()) timer = window.setInterval(() => show(i + 1), 7000);
    reel.toggleAttribute('data-paused', !running());
  };
  const paint = () => {
    toggle.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
    $('[data-i-pause]', toggle)!.hidden = userPaused;
    $('[data-i-play]', toggle)!.hidden = !userPaused;
  };
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    paint();
    schedule();
  });
  // Pause while someone is reading the caption or using the controls
  reel.addEventListener('focusin', () => {
    window.clearInterval(timer);
    reel.setAttribute('data-paused', '');
  });
  reel.addEventListener('focusout', schedule);
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      schedule();
    }).observe(reel);
  }
  // Previous and next step through the slides and restart the timer, so a slide never changes right after a click
  const step = (d: number) => {
    show(i + d);
    schedule();
  };
  $('[data-reel-prev]', reel)?.addEventListener('click', () => step(-1));
  $('[data-reel-next]', reel)?.addEventListener('click', () => step(1));
  // Clicking the picture plays the film it shows
  $('[data-reel-play]', reel)?.addEventListener('click', () => watch.click());
  // Swipe on touch screens
  const frame = $('.screen__frame', reel)!;
  let x0 = 0;
  let y0 = 0;
  let swiped = false;
  frame.addEventListener(
    'touchstart',
    (e) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      swiped = false;
    },
    { passive: true },
  );
  frame.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swiped = true;
        step(dx < 0 ? 1 : -1);
      }
    },
    { passive: true },
  );
  frame.addEventListener('click', (e) => {
    if (swiped) {
      e.stopPropagation();
      e.preventDefault();
      swiped = false;
    }
  }, true);
  reel.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).closest('input, textarea')) return;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  paint();
  schedule();
}

/* Audio players ----------------------------------------------------------------------- */
const players = $$('[data-player]');
const audios: HTMLAudioElement[] = [];
let mini: HTMLElement | null = null;

players.forEach((player) => {
  const audio = $<HTMLAudioElement>('[data-audio]', player)!;
  audios.push(audio);
  const toggle = $<HTMLButtonElement>('[data-toggle]', player)!;
  const seek = $<HTMLInputElement>('[data-seek]', player)!;
  const vol = $<HTMLInputElement>('[data-volume]', player);
  const mute = $<HTMLButtonElement>('[data-mute]', player);
  const cur = $('[data-current]', player)!;
  const durEl = $('[data-duration]', player)!;
  const status = $('[data-status]', player)!;
  const progress = $<SVGRectElement>('[data-progress]', player)!;
  const svgW = Number(progress.ownerSVGElement!.viewBox.baseVal.width);
  const title = $('.tp__title', player)?.textContent ?? 'track';
  let seeking = false;
  let lastVolume = Number(vol?.value) || 1;

  const setState = (s: 'idle' | 'loading' | 'playing' | 'paused' | 'error') => {
    player.dataset.state = s;
    toggle.setAttribute('aria-label', `${s === 'playing' ? 'Pause' : 'Play'} ${title}`);
    status.textContent = { idle: 'Studio theme', loading: 'Loading', playing: 'Playing', paused: 'Paused', error: 'The audio didn’t load. Press play to try again.' }[s];
    updateMini();
  };
  const duration = () => (Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : Number(seek.max));
  const paint = () => {
    const d = duration();
    const t = seeking ? Number(seek.value) : audio.currentTime;
    progress.setAttribute('width', String((t / d) * svgW));
    cur.textContent = fmt(t);
    if (!seeking) seek.value = String(Math.floor(t));
    seek.setAttribute('aria-valuetext', `${fmt(t)} of ${fmt(d)}`);
    updateMini();
  };

  toggle.addEventListener('click', () => {
    if (audio.paused) {
      if (player.dataset.state === 'error') audio.load();
      setState('loading');
      audio.play().catch(() => setState(audio.error ? 'error' : 'paused'));
    } else {
      audio.pause();
    }
  });
  audio.addEventListener('playing', () => setState('playing'));
  audio.addEventListener('play', () => announcePlay(audio));
  audio.addEventListener('waiting', () => !audio.paused && setState('loading'));
  audio.addEventListener('pause', () => player.dataset.state !== 'error' && setState(audio.currentTime > 0 ? 'paused' : 'idle'));
  audio.addEventListener('error', () => setState('error'));
  audio.addEventListener('ended', () => {
    audio.currentTime = 0;
    setState('idle');
    paint();
  });
  audio.addEventListener('timeupdate', paint);
  audio.addEventListener('loadedmetadata', () => {
    seek.max = String(Math.floor(audio.duration));
    durEl.textContent = fmt(audio.duration);
    paint();
  });
  seek.addEventListener('input', () => {
    seeking = true;
    paint();
  });
  seek.addEventListener('change', () => {
    audio.currentTime = Number(seek.value);
    seeking = false;
    paint();
  });
  vol?.addEventListener('input', () => {
    audio.volume = Number(vol.value);
    if (audio.volume > 0) lastVolume = audio.volume;
    audio.muted = audio.volume === 0;
  });
  mute?.addEventListener('click', () => {
    if (audio.muted && audio.volume === 0) {
      audio.volume = lastVolume;
      if (vol) vol.value = String(lastVolume);
    }
    audio.muted = !audio.muted;
  });
  audio.addEventListener('volumechange', () => {
    mute?.setAttribute('aria-pressed', String(audio.muted));
    mute?.setAttribute('aria-label', audio.muted ? 'Unmute' : 'Mute');
  });
  if (vol) audio.volume = Number(vol.value);

  // Compact player: appears only once this player is playing and has scrolled out of view
  let inView = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      updateMini();
    }).observe(player);
  }
  function updateMini() {
    const active = player.dataset.state === 'playing' || player.dataset.state === 'loading';
    if (!active && !mini?.dataset.owner) return;
    if (active && !inView) {
      mini ??= buildMini();
      mini.dataset.owner = player.id;
      $('[data-mini-title]', mini)!.textContent = title;
      $('[data-mini-time]', mini)!.textContent = `${fmt(audio.currentTime)} / ${fmt(duration())}`;
      mini.hidden = false;
    } else if (mini && mini.dataset.owner === player.id && (inView || !active)) {
      mini.hidden = true;
    }
  }
});

function buildMini() {
  const el = document.createElement('div');
  el.className = 'mini';
  el.setAttribute('role', 'region');
  el.setAttribute('aria-label', 'Now playing');
  el.innerHTML = `
    <button type="button" class="mini__btn" data-mini-pause aria-label="Pause">
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/></svg>
    </button>
    <span class="mini__txt"><span class="mini__t" data-mini-title></span><span class="tc" data-mini-time></span></span>
    <button type="button" class="mini__go" data-mini-go>Show player</button>`;
  document.body.append(el);
  el.hidden = true;
  $('[data-mini-pause]', el)!.addEventListener('click', () => {
    audios.forEach((a) => a.pause());
    el.hidden = true;
  });
  $('[data-mini-go]', el)!.addEventListener('click', () => {
    const owner = el.dataset.owner ? document.getElementById(el.dataset.owner) : null;
    owner?.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    $<HTMLButtonElement>('[data-toggle]', owner || document)?.focus({ preventScroll: true });
  });
  return el;
}

document.addEventListener('media:play', (e) => {
  const src = (e as CustomEvent<PlaySource>).detail;
  audios.forEach((a) => a !== src && !a.paused && a.pause());
});

/* Viewer: videos and full-size images ---------------------------------------------------- */
const viewer = $<HTMLDialogElement>('[data-viewer]');
if (viewer) {
  const stage = $('[data-v-stage]', viewer)!;
  const titleEl = $('[data-v-title]', viewer)!;
  const metaEl = $('[data-v-meta]', viewer)!;
  const countEl = $('[data-v-count]', viewer)!;
  const ext = $<HTMLAnchorElement>('[data-v-ext]', viewer)!;
  const loading = $('[data-v-loading]', viewer)!;
  const errorBox = $('[data-v-error]', viewer)!;
  const errorLink = $<HTMLAnchorElement>('[data-v-error-link]', viewer)!;
  const prev = $<HTMLButtonElement>('[data-v-prev]', viewer)!;
  const next = $<HTMLButtonElement>('[data-v-next]', viewer)!;
  let opener: HTMLElement | null = null;
  let list: HTMLElement[] = [];
  let index = 0;
  let failTimer = 0;

  const isShown = (el: HTMLElement) => !el.closest('[hidden]');
  const clearStage = () => {
    window.clearTimeout(failTimer);
    $$('iframe, img', stage).forEach((n) => n.remove());
  };

  const load = (trigger: HTMLElement) => {
    clearStage();
    errorBox.hidden = true;
    loading.textContent = 'Loading';
    loading.hidden = false;
    titleEl.textContent = trigger.dataset.title ?? '';
    metaEl.textContent = trigger.dataset.meta ?? '';
    // Mark the row that is playing, so it is easy to find again after closing
    $$('[data-active]').forEach((n) => n.removeAttribute('data-active'));
    if (trigger.classList.contains('sl__row')) trigger.setAttribute('data-active', '');
    const vid = trigger.dataset.video;
    if (vid) {
      const watchUrl = `https://www.youtube.com/watch?v=${vid}`;
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0&playsinline=1`;
      f.title = trigger.dataset.title ?? 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.addEventListener('load', () => {
        if (!stage.contains(f)) return;
        window.clearTimeout(failTimer);
        errorBox.hidden = true;
        loading.hidden = true;
      });
      stage.append(f);
      ext.href = watchUrl;
      errorLink.href = watchUrl;
      ext.hidden = false;
      failTimer = window.setTimeout(() => {
        loading.hidden = true;
        errorBox.hidden = false;
      }, 15000);
      announcePlay('video');
    } else if (trigger.dataset.image) {
      const img = new Image();
      img.alt = trigger.dataset.title ?? '';
      img.addEventListener('load', () => {
        if (stage.contains(img)) loading.hidden = true;
      });
      img.addEventListener('error', () => {
        if (!stage.contains(img)) return;
        loading.textContent = 'The image didn’t load.';
      });
      img.src = trigger.dataset.image;
      stage.append(img);
      ext.hidden = true;
    }
    const many = list.length > 1;
    prev.hidden = next.hidden = !many;
    countEl.textContent = many ? `${String(index + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}` : '';
  };

  const open = (trigger: HTMLElement) => {
    opener = trigger;
    const group = trigger.dataset.group;
    list = group ? $$<HTMLElement>(`[data-group="${group}"]`).filter(isShown) : [trigger];
    index = Math.max(0, list.indexOf(trigger));
    load(trigger);
    if (!viewer.open) viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
  };
  const step = (d: number) => {
    if (list.length < 2) return;
    index = (index + d + list.length) % list.length;
    load(list[index]);
  };
  // Teardown runs synchronously on every way out (button, Esc, backdrop, music starting), because the
  // dialog's own close event can arrive late. Removing the iframe is what stops playback.
  const teardown = () => {
    clearStage();
    document.documentElement.style.overflow = '';
    const back = opener;
    opener = null;
    back?.focus();
  };
  const close = () => {
    if (!viewer.open) return;
    viewer.close();
    teardown();
  };
  viewer.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  viewer.addEventListener('close', () => !viewer.open && opener && teardown());
  $('[data-v-close]', viewer)!.addEventListener('click', close);
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) close();
  });
  // Swipe between images or videos on touch screens
  let x0: number | null = null;
  stage.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  stage.addEventListener(
    'touchend',
    (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
      x0 = null;
    },
    { passive: true },
  );
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-video], [data-image]');
    if (!t || t.closest('[data-viewer]')) return;
    e.preventDefault();
    open(t);
  });
  // Music starting elsewhere closes the video
  document.addEventListener('media:play', (e) => {
    if ((e as CustomEvent<PlaySource>).detail !== 'video') close();
  });
}

/* Filters ---------------------------------------------------------------------------
 * Both lists read ?filter= so a link can open them filtered (music/?filter=game, work/?filter=games),
 * and write it back when the choice changes, so a refresh or a shared link keeps it. */
const filterParam = new URLSearchParams(location.search).get('filter');
function writeFilter(value: string) {
  const params = new URLSearchParams(location.search);
  if (value === 'all') params.delete('filter');
  else params.set('filter', value);
  const q = params.toString();
  history.replaceState(history.state, '', `${location.pathname}${q ? `?${q}` : ''}${location.hash}`);
}
function bindFilter(radios: HTMLInputElement[], apply: (r: HTMLInputElement) => void) {
  radios.forEach((r) =>
    r.addEventListener('change', () => {
      apply(r);
      writeFilter(r.value);
    }),
  );
  const start = filterParam && radios.find((r) => r.value === filterParam);
  if (start) {
    start.checked = true;
    apply(start);
  }
}

$$('[data-filterable]').forEach((box) => {
  const status = $('[data-filter-status]', box);
  const items = $$<HTMLLIElement>('li[data-kind]', box);
  bindFilter($$<HTMLInputElement>('[data-filter]', box), (r) => {
    const kinds = r.dataset.kinds ? r.dataset.kinds.split(',') : [];
    let n = 0;
    items.forEach((li) => {
      li.hidden = kinds.length > 0 && !kinds.includes(li.dataset.kind!);
      if (!li.hidden) n++;
    });
    if (status) status.textContent = `Showing ${n} ${n === 1 ? 'score' : 'scores'}`;
  });
});

const work = $('[data-work]');
if (work) {
  const status = $('[data-work-status]', work);
  const cards = $$<HTMLElement>('[data-cats]', work);
  bindFilter($$<HTMLInputElement>('[data-work-filter]', work), (r) => {
    let n = 0;
    cards.forEach((c) => {
      c.hidden = r.value !== 'all' && !c.dataset.cats!.split(' ').includes(r.value);
      if (!c.hidden) n++;
    });
    if (status) status.textContent = `Showing ${n} ${n === 1 ? 'project' : 'projects'}`;
  });
}

/* Copy helpers ------------------------------------------------------------------------ */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
function flash(label: HTMLElement | null, text: string) {
  if (!label) return;
  const orig = label.dataset.orig ?? label.textContent ?? '';
  label.dataset.orig = orig;
  label.textContent = text;
  window.setTimeout(() => (label.textContent = orig), 2400);
}
$$<HTMLButtonElement>('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    const ok = await copyText(b.dataset.copy!);
    flash($('[data-copy-label]', b), ok ? 'Copied' : 'Select and copy');
  }),
);

/* Inquiry form -------------------------------------------------------------------------
 * The project type decides the division (creative or web). Each division has its own recipient and endpoint
 * in data-routes, so website inquiries can move to another inbox without touching this code.
 * Sends with fetch to Formspree and shows success only when Formspree accepts the inquiry. The visitor stays
 * on the page; nothing opens their email app. */
type Division = 'creative' | 'web';
type Route = { to: string; endpoint: string };
const formEl = $<HTMLFormElement>('[data-inquiry]');
if (formEl) {
  const form = formEl;
  const routes = JSON.parse(form.dataset.routes!) as Record<Division, Route>;
  const submit = $<HTMLButtonElement>('[data-submit]', form)!;
  const submitLabel = $('[data-submit-label]', form)!;
  const summary = $('[data-error]', form)!;
  const live = $('[data-live]', form);
  const statusBox = $('[data-status]', form)!;
  const statusTitle = $('[data-status-title]', form)!;
  const statusBody = $('[data-status-body]', form)!;
  const statusActions = $('[data-status-actions]', form)!;
  const sent = $('[data-sent]');
  const typeSelect = $<HTMLSelectElement>('#f-type', form)!;
  const quoteInput = $<HTMLInputElement>('[name="request"]', form)!;
  const groups = $$<HTMLFieldSetElement>('[data-for]', form);
  // Fields to validate: only enabled ones, so questions for the other division never block sending
  const fields = () =>
    $$<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input:not([type="hidden"]):not([name="_gotcha"]), select, textarea', form).filter(
      (f) => !f.matches(':disabled') && f.type !== 'checkbox',
    );
  let busy = false;

  const division = (): Division => (typeSelect.selectedOptions[0]?.dataset.division as Division) || 'creative';
  const route = () => routes[division()];

  const refSelect = $<HTMLSelectElement>('[data-ref]', form);
  function syncInquiryUrl() {
    const params = new URLSearchParams(location.search);
    const web = division() === 'web';
    if (typeSelect.value) params.set('type', typeSelect.value);
    else params.delete('type');
    if (web && refSelect?.value) params.set('ref', refSelect.value);
    else params.delete('ref');
    if (web && quoteInput.value) params.set('quote', '1');
    else params.delete('quote');
    const q = params.toString();
    history.replaceState(history.state, '', `${location.pathname}${q ? `?${q}` : ''}${location.hash}`);
  }

  // Show the questions for the chosen division and swap the labels that read differently for websites
  function applyType(updateUrl: boolean) {
    const d = division();
    const chosen = Boolean(typeSelect.value);
    groups.forEach((g) => {
      const on = chosen && g.dataset.for === d;
      g.hidden = !on;
      g.disabled = !on;
    });
    $$<HTMLElement>('[data-label-web]').forEach((el) => {
      el.dataset.labelCreative ??= el.textContent ?? '';
      el.textContent = d === 'web' ? el.dataset.labelWeb! : el.dataset.labelCreative;
    });
    $$<HTMLElement>('[data-only]').forEach((el) => (el.hidden = el.dataset.only !== d));
    if (!busy) submitLabel.textContent = quoteInput.value ? 'Send Quote Request' : 'Send Inquiry';
    if (updateUrl) syncInquiryUrl();
  }

  // Links preselect the type: contact/?type=web-design. Older links used the visible label, which still works.
  const params = new URLSearchParams(location.search);
  const wanted = (params.get('type') ?? '').trim().toLowerCase();
  if (wanted) {
    const match = [...typeSelect.options].find((o) => o.value && [o.value, o.text, o.dataset.alias ?? ''].some((x) => x.toLowerCase() === wanted));
    if (match) typeSelect.value = match.value;
  }
  const ref = (params.get('ref') ?? '').trim().toLowerCase();
  const knownRef = ref && refSelect && [...refSelect.options].some((o) => o.value === ref);
  const quote = params.get('quote') === '1';
  if (!wanted && (knownRef || quote)) typeSelect.value = 'web-design';
  if (division() === 'web') {
    if (quote) quoteInput.value = 'Quote';
    if (knownRef && refSelect) refSelect.value = ref;
  }
  refSelect?.addEventListener('change', syncInquiryUrl);
  $$('[data-quote]').forEach((el) => (el.hidden = !quoteInput.value));
  typeSelect.addEventListener('change', () => {
    if (division() !== 'web') quoteInput.value = '';
    $$('[data-quote]').forEach((el) => (el.hidden = !quoteInput.value));
    applyType(true);
  });
  applyType(false);

  const errFor = (f: Element) => document.getElementById(`e-${f.id.replace(/^f-/, '')}`);
  const check = (f: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
    if (f instanceof HTMLInputElement || f instanceof HTMLTextAreaElement) f.value = f.value.replace(/^\s+$/, '');
    const ok = f.checkValidity();
    f.setAttribute('aria-invalid', String(!ok));
    const err = errFor(f);
    if (err) err.hidden = ok;
    return ok;
  };
  form.addEventListener('focusout', (e) => {
    const f = e.target as HTMLInputElement;
    if (f.matches?.('input:not([type="checkbox"]), select, textarea') && (f.getAttribute('aria-invalid') === 'true' || f.value)) check(f);
  });

  const read = () => {
    const d = new FormData(form);
    const v = (k: string) => String(d.get(k) ?? '').trim();
    return { d, v, typeLabel: typeSelect.selectedOptions[0]?.text ?? '' };
  };
  // A plain, organized message: who, what, then the details, in the same order for every inquiry
  const compose = () => {
    const { d, v, typeLabel } = read();
    const web = division() === 'web';
    const quote = web && v('request');
    const subject = web
      ? `${quote ? 'Website Quote Request' : 'Website Design Inquiry'} | ${v('business') || v('name')}`
      : `Project Inquiry | ${typeLabel} | ${v('name')}`;
    const row = (label: string, value: string) => (value ? [`${label}: ${value}`] : []);
    const lines: string[] = [];
    lines.push(web ? (quote ? 'WEBSITE QUOTE REQUEST' : 'WEBSITE DESIGN INQUIRY') : 'PROJECT INQUIRY', '');
    lines.push(...row('Name', v('name')), ...row('Email', v('email')), ...row('Project type', typeLabel));
    if (web) {
      const features = d.getAll('features').map(String).filter(Boolean);
      const refOpt = refSelect?.value ? refSelect.selectedOptions[0] : null;
      const reference = refOpt ? `${refOpt.dataset.name} (${refOpt.dataset.url})` : '';
      lines.push(
        '',
        'BUSINESS',
        ...row('Business or brand', v('business')),
        ...row('Current website', v('site') || 'None yet'),
        ...row('Website type', v('siteType')),
        ...row('Design reference', reference),
        '',
        'PROJECT',
        ...row('Features', features.join(', ')),
        ...row('Budget', v('budget')),
        ...row('Launch date', v('timeline')),
        '',
        'WHAT THE WEBSITE NEEDS TO DO',
        v('details'),
      );
      if (v('extra')) lines.push('', 'ANYTHING ELSE', v('extra'));
    } else {
      lines.push(...row('Length or runtime', v('length')), ...row('Budget', v('budget')), ...row('Timeline', v('timeline')), '', 'PROJECT DETAILS', v('details'));
      if (v('refs')) lines.push('', 'LINKS AND REFERENCES', v('refs'));
    }
    return { subject, body: lines.join('\n') };
  };
  // The fields Formspree receives, with readable names, in the order they appear in the email.
  // Only fields that apply to the chosen division are sent, and empty ones are left out.
  const payload = () => {
    const { d, v, typeLabel } = read();
    const web = division() === 'web';
    const { subject } = compose();
    const out = new FormData();
    const add = (label: string, value: string) => value && out.append(label, value);
    out.append('_subject', subject);
    out.append('_replyto', v('email')); // replies go straight to the customer
    out.append('_gotcha', v('_gotcha')); // honeypot, also checked by Formspree
    add('Full name', v('name'));
    add('Email address', v('email'));
    add('Project type', typeLabel);
    if (web) {
      const refOpt = refSelect?.value ? refSelect.selectedOptions[0] : null;
      add('Inquiry', v('request') ? 'Website quote request' : 'Website design inquiry');
      add('Business or organization', v('business'));
      add('Existing website', v('site') || 'None yet');
      add('Website type', v('siteType'));
      add('Design reference', refOpt ? `${refOpt.dataset.name} (${refOpt.dataset.url})` : '');
      add('Features needed', d.getAll('features').map(String).filter(Boolean).join(', '));
      add('Project description', v('details'));
      add('Budget', v('budget'));
      add('Timeline', v('timeline'));
      add('Additional information', v('extra'));
    } else {
      add('Inquiry', 'Music, film or games project');
      add('Project description', v('details'));
      add('Length or runtime', v('length'));
      add('Links and references', v('refs'));
      add('Budget', v('budget'));
      add('Timeline', v('timeline'));
    }
    return out;
  };

  const showStatus = (tone: 'info' | 'error', title: string, body: string | Node[], actions: HTMLElement[]) => {
    statusBox.dataset.tone = tone;
    statusTitle.textContent = title;
    if (typeof body === 'string') statusBody.textContent = body;
    else statusBody.replaceChildren(...body);
    statusActions.replaceChildren(...actions);
    statusBox.hidden = false;
    statusBox.focus({ preventScroll: true });
    statusBox.scrollIntoView({ block: 'nearest' });
  };
  const actionButton = (label: string, fn: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--ghost btn--sm';
    b.textContent = label;
    b.addEventListener('click', fn);
    return b;
  };
  const copyMessage = () => {
    const b = actionButton('Copy message', async () => {
      const { subject, body } = compose();
      const ok = await copyText(`To: ${route().to}\nSubject: ${subject}\n\n${body}`);
      b.textContent = ok ? 'Copied' : 'Copy failed, select the text in the form';
    });
    return b;
  };
  const setBusy = (on: boolean) => {
    busy = on;
    submit.disabled = on;
    form.setAttribute('aria-busy', String(on));
    if (on) {
      submitLabel.textContent = 'Sending...';
      if (live) live.textContent = 'Sending your inquiry';
    } else applyType(false);
  };

  // Success only after Formspree confirms: a 2xx response whose JSON does not report errors
  async function send() {
    const { v } = read();
    if (v('_gotcha')) return; // A bot filled the hidden field. Pretend nothing happened.
    const destination = route();
    setBusy(true);
    statusBox.hidden = true;
    try {
      const res = await fetch(destination.endpoint, { method: 'POST', body: payload(), headers: { Accept: 'application/json' } });
      let json: { ok?: boolean; errors?: { message?: string }[] } | null = null;
      try {
        json = await res.json();
      } catch {
        /* not JSON */
      }
      if (res.ok && !(json?.errors && json.errors.length) && json?.ok !== false) {
        form.hidden = true;
        form.reset();
        quoteInput.value = '';
        $$('[data-quote]').forEach((el) => (el.hidden = true));
        if (refSelect) refSelect.value = '';
        if (live) live.textContent = '';
        if (sent) {
          sent.hidden = false;
          sent.focus({ preventScroll: true });
          // The form collapses, so bring the confirmation into view below the sticky header
          sent.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
        return;
      }
      throw new Error(String(res.status));
    } catch {
      // Keep everything the visitor typed. Offer a retry and the direct address.
      const mail = document.createElement('a');
      mail.href = `mailto:${destination.to}`;
      mail.textContent = destination.to;
      showStatus('error', 'Something went wrong.', [document.createTextNode('Please try again or contact us directly at '), mail, document.createTextNode('.')], [
        actionButton('Try again', () => form.requestSubmit()),
        copyMessage(),
      ]);
      if (live) live.textContent = 'Something went wrong. Your inquiry was not sent.';
    } finally {
      setBusy(false);
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    const bad = fields().filter((f) => !check(f));
    if (bad.length) {
      summary.textContent =
        bad.length === 1 ? 'One field needs attention before you continue.' : `${bad.length} fields need attention before you continue.`;
      summary.hidden = false;
      bad[0].focus();
      return;
    }
    summary.hidden = true;
    void send();
  });

  $('[data-again]')?.addEventListener('click', () => {
    if (sent) sent.hidden = true;
    form.hidden = false;
    statusBox.hidden = true;
    applyType(true);
    fields()[0]?.focus();
  });
}

/* Footer year ---------------------------------------------------------------------- */
$$('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
