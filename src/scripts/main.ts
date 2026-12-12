// Client behaviour for the whole page. No framework: each block finds its own elements and does nothing if they're absent.

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* Header: solid on scroll, active section ---------------------------------- */
const header = $('[data-header]');
const onScroll = () => header?.classList.toggle('is-solid', window.scrollY > 24);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const navLinks = $$<HTMLAnchorElement>('[data-nav]');
const sections = navLinks.map((a) => $(a.hash)).filter((s): s is HTMLElement => !!s);
if ('IntersectionObserver' in window && sections.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        navLinks.forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${e.target.id}`)));
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((s) => io.observe(s));
}

/* Mobile menu ---------------------------------------------------------------- */
const burger = $<HTMLButtonElement>('[data-burger]');
const menu = $('[data-menu]');
function setMenu(open: boolean) {
  if (!burger || !menu) return;
  burger.setAttribute('aria-expanded', String(open));
  burger.querySelector('.sr-only')!.textContent = open ? 'Close menu' : 'Menu';
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    header?.classList.add('is-solid');
    $<HTMLAnchorElement>('a', menu)?.focus();
  } else {
    menu.classList.remove('is-open');
    window.setTimeout(() => (menu.hidden = true), reduceMotion.matches ? 0 : 400);
    onScroll();
  }
}
burger?.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
$$('[data-menu-link]').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && burger?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    burger.focus();
  }
});
// Keep Tab inside the open menu (the burger counts as part of it)
menu?.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab' || !burger) return;
  const items = [burger, ...$$<HTMLElement>('a', menu)];
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === $('a', menu)) {
    e.preventDefault();
    first.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});
burger?.addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && !e.shiftKey && burger.getAttribute('aria-expanded') === 'true') {
    e.preventDefault();
    $<HTMLAnchorElement>('a', menu!)?.focus();
  }
});
window.matchMedia('(min-width: 1081px)').addEventListener('change', (m) => m.matches && setMenu(false));

/* Scroll reveal ---------------------------------------------------------------- */
const revealables = $$('[data-reveal]');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add('is-in'));
}

/* Gentle parallax on banner images ------------------------------------------- */
const parallax = $$('[data-parallax]');
if (parallax.length && !reduceMotion.matches) {
  let ticking = false;
  const update = () => {
    ticking = false;
    for (const el of parallax) {
      const box = el.parentElement!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) continue;
      const p = (box.top + box.height / 2 - innerHeight / 2) / innerHeight; // -1..1
      el.style.transform = `translate3d(0, ${(p * -6).toFixed(2)}%, 0)`;
    }
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

/* Audio player ------------------------------------------------------------------ */
const player = $('[data-player]');
const audio = player ? $<HTMLAudioElement>('[data-audio]', player) : null;
if (player && audio) {
  const toggle = $<HTMLButtonElement>('[data-toggle]', player)!;
  const seek = $<HTMLInputElement>('[data-seek]', player)!;
  const vol = $<HTMLInputElement>('[data-volume]', player);
  const cur = $('[data-current]', player)!;
  const progress = $<SVGRectElement>('[data-progress]', player)!;
  const svgW = Number(progress.ownerSVGElement!.viewBox.baseVal.width);
  const title = toggle.getAttribute('aria-label')!.replace(/^Play /, '');
  let seeking = false;

  const paint = () => {
    const dur = audio.duration || Number(seek.max);
    const t = seeking ? Number(seek.value) : audio.currentTime;
    progress.setAttribute('width', String((t / dur) * svgW));
    cur.textContent = fmt(t);
    if (!seeking) seek.value = String(t);
    seek.setAttribute('aria-valuetext', `${fmt(t)} of ${fmt(dur)}`);
  };
  const setState = (playing: boolean) => {
    player.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${title}`);
  };

  toggle.addEventListener('click', () => {
    if (audio.paused) audio.play().catch(() => setState(false));
    else audio.pause();
  });
  audio.addEventListener('play', () => {
    setState(true);
    document.dispatchEvent(new CustomEvent('media:play', { detail: audio }));
  });
  audio.addEventListener('pause', () => setState(false));
  audio.addEventListener('ended', () => {
    setState(false);
    audio.currentTime = 0;
    paint();
  });
  audio.addEventListener('timeupdate', paint);
  audio.addEventListener('loadedmetadata', () => {
    seek.max = String(audio.duration);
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
  vol?.addEventListener('input', () => (audio.volume = Number(vol.value)));
  if (vol) audio.volume = Number(vol.value);
}
const pauseAudio = () => audio && !audio.paused && audio.pause();

/* Lightbox (video + image) ------------------------------------------------------ */
const lb = $<HTMLDialogElement>('[data-lightbox]');
if (lb) {
  const stage = $('[data-lb-stage]', lb)!;
  const titleEl = $('[data-lb-title]', lb)!;
  const ext = $<HTMLAnchorElement>('[data-lb-ext]', lb)!;
  let opener: HTMLElement | null = null;

  const open = (trigger: HTMLElement) => {
    opener = trigger;
    pauseAudio();
    stage.replaceChildren();
    const vid = trigger.dataset.video;
    if (vid) {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
      f.title = trigger.dataset.videoTitle ?? 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.append(f);
      titleEl.textContent = trigger.dataset.videoTitle ?? '';
      ext.href = `https://www.youtube.com/watch?v=${vid}`;
      ext.parentElement!.hidden = false;
    } else if (trigger.dataset.image) {
      const img = new Image();
      img.src = trigger.dataset.image;
      img.alt = trigger.dataset.imageAlt ?? '';
      stage.append(img);
      titleEl.textContent = trigger.dataset.imageAlt ?? '';
      ext.parentElement!.hidden = true;
    }
    lb.showModal();
    document.documentElement.style.overflow = 'hidden';
  };
  const close = () => lb.open && lb.close();

  lb.addEventListener('close', () => {
    stage.replaceChildren(); // stops playback
    document.documentElement.style.overflow = '';
    opener?.focus();
  });
  $('[data-lb-close]', lb)!.addEventListener('click', close);
  lb.addEventListener('click', (e) => {
    if (e.target === lb) close(); // backdrop
  });
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-video], [data-image]');
    if (!t || t.closest('[data-lightbox]')) return;
    if (t.dataset.dragged === '1') return;
    e.preventDefault();
    open(t);
  });
  // Audio starting elsewhere closes any open video
  document.addEventListener('media:play', close);
}

/* Drag-to-scroll for the stills strip (mouse only; touch scrolls natively) ----- */
$$('[data-strip]').forEach((strip) => {
  let down = false;
  let startX = 0;
  let startScroll = 0;
  let moved = false;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true;
    moved = false;
    startX = e.clientX;
    startScroll = strip.scrollLeft;
  });
  strip.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) {
      moved = true;
      strip.classList.add('is-dragging');
    }
    strip.scrollLeft = startScroll - dx;
  });
  const end = () => {
    if (!down) return;
    down = false;
    strip.classList.remove('is-dragging');
    if (moved) {
      // Swallow the click that ends a drag
      $$<HTMLElement>('[data-image]', strip).forEach((b) => (b.dataset.dragged = '1'));
      setTimeout(() => $$<HTMLElement>('[data-image]', strip).forEach((b) => delete b.dataset.dragged), 50);
    }
  };
  strip.addEventListener('pointerup', end);
  strip.addEventListener('pointerleave', end);
});

/* Composer reel filter ------------------------------------------------------------ */
const reel = $('[data-reel]');
if (reel) {
  const buttons = $$<HTMLButtonElement>('[data-filter]', reel);
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const f = b.dataset.filter;
      $$<HTMLLIElement>('li[data-kind]', reel).forEach((li) => (li.hidden = f !== 'all' && li.dataset.kind !== f));
    }),
  );
}

/* Services: editorial list driving the media frame ------------------------------- */
const svc = $('[data-services]');
if (svc) {
  const items = $$('[data-item]', svc);
  const frames = $$('[data-frame]', svc);
  const count = $('[data-count]', svc);
  const wide = window.matchMedia('(min-width: 901px)');
  const total = String(items.length).padStart(2, '0');

  const activate = (i: number, toggleable = false) => {
    items.forEach((item, k) => {
      const on = k === i ? (toggleable ? !item.classList.contains('is-active') : true) : false;
      item.classList.toggle('is-active', on);
      $('[data-svc]', item)!.setAttribute('aria-expanded', String(on));
    });
    frames.forEach((f, k) => f.classList.toggle('is-active', k === i));
    if (count) count.textContent = `${String(i + 1).padStart(2, '0')} / ${total}`;
  };
  items.forEach((item, i) => {
    const btn = $<HTMLButtonElement>('[data-svc]', item)!;
    btn.addEventListener('click', () => activate(i, !wide.matches));
    btn.addEventListener('mouseenter', () => wide.matches && activate(i));
  });
}

/* Copy helpers ------------------------------------------------------------------- */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers without clipboard permission
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
function flash(label: HTMLElement | null, text: string) {
  if (!label) return;
  const orig = label.dataset.orig ?? label.textContent ?? '';
  label.dataset.orig = orig;
  label.textContent = text;
  setTimeout(() => (label.textContent = orig), 2200);
}
$$<HTMLButtonElement>('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    const ok = await copyText(b.dataset.copy!);
    flash($('[data-copy-label]', b), ok ? 'Copied' : 'Press Ctrl+C to copy');
  }),
);

/* Inquiry form: writes a pre-filled email. Never claims anything was sent. --------- */
const form = $<HTMLFormElement>('[data-inquiry]');
if (form) {
  const err = $('[data-error]', form)!;
  const status = $('[data-status]', form)!;
  const to = 'malachite@onemalachite.com';
  let message = '';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = $$<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea', form);
    let firstBad: HTMLElement | null = null;
    fields.forEach((f) => {
      const bad = !f.checkValidity();
      f.setAttribute('aria-invalid', String(bad));
      if (bad && !firstBad) firstBad = f;
    });
    if (firstBad) {
      err.textContent = 'Please fill in your name, a valid email, the project type and a few details.';
      err.hidden = false;
      (firstBad as HTMLElement).focus();
      return;
    }
    err.hidden = true;
    const d = new FormData(form);
    const v = (k: string) => String(d.get(k) ?? '').trim();
    const subject = `Project inquiry: ${v('type')} (${v('name')})`;
    const lines = [`Name: ${v('name')}`, `Email: ${v('email')}`, `Project type: ${v('type')}`];
    if (v('budget')) lines.push(`Budget: ${v('budget')}`);
    if (v('timeline')) lines.push(`Timeline: ${v('timeline')}`);
    message = [...lines, '', v('details')].join('\n');
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    status.hidden = false;
    status.focus();
    (status as HTMLElement).dataset.subject = subject;
  });
  $('[data-copy-message]', form)?.addEventListener('click', async () => {
    const full = `To: ${to}\nSubject: ${(status as HTMLElement).dataset.subject ?? ''}\n\n${message}`;
    const ok = await copyText(full);
    flash($('[data-copy-message-label]', form), ok ? 'Copied' : 'Press Ctrl+C to copy');
  });
}

/* Footer year ------------------------------------------------------------------- */
$$('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
