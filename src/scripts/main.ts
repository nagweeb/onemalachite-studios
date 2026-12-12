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

/* Mobile menu ------------------------------------------------------------------------- */
const burger = $<HTMLButtonElement>('[data-burger]');
const menu = $('[data-menu]');
const burgerLabel = $('[data-burger-label]');
function setMenu(open: boolean) {
  if (!burger || !menu) return;
  burger.setAttribute('aria-expanded', String(open));
  if (burgerLabel) burgerLabel.textContent = open ? 'Close' : 'Menu';
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (open) {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    header?.classList.add('is-solid');
    $<HTMLAnchorElement>('a', menu)?.focus();
  } else {
    menu.classList.remove('is-open');
    window.setTimeout(() => (menu.hidden = true), reduceMotion.matches ? 0 : 240);
    onScroll();
  }
}
burger?.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu?.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a')) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && burger?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    burger.focus();
  }
});
// Keep Tab inside the open menu; the menu button counts as part of it
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab' || !burger || !menu || burger.getAttribute('aria-expanded') !== 'true') return;
  const items = [burger, ...$$<HTMLElement>('a, button', menu)];
  const i = items.indexOf(document.activeElement as HTMLElement);
  const nextIndex = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1;
  e.preventDefault();
  items[nextIndex].focus();
});
window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => m.matches && setMenu(false));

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
    audio.muted = audio.volume === 0;
  });
  mute?.addEventListener('click', () => {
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
    loading.hidden = false;
    titleEl.textContent = trigger.dataset.title ?? '';
    metaEl.textContent = trigger.dataset.meta ?? '';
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
        window.clearTimeout(failTimer);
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
      img.addEventListener('load', () => (loading.hidden = true));
      img.addEventListener('error', () => {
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
    loading.textContent = 'Loading';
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
  viewer.addEventListener('close', () => opener && teardown());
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

/* Filters --------------------------------------------------------------------------- */
$$('[data-filterable]').forEach((box) => {
  const status = $('[data-filter-status]', box);
  const items = $$<HTMLLIElement>('li[data-kind]', box);
  $$<HTMLInputElement>('[data-filter]', box).forEach((r) =>
    r.addEventListener('change', () => {
      const kinds = r.dataset.kinds ? r.dataset.kinds.split(',') : [];
      let n = 0;
      items.forEach((li) => {
        li.hidden = kinds.length > 0 && !kinds.includes(li.dataset.kind!);
        if (!li.hidden) n++;
      });
      if (status) status.textContent = `Showing ${n} ${n === 1 ? 'score' : 'scores'}`;
    }),
  );
});

const work = $('[data-work]');
if (work) {
  const status = $('[data-work-status]', work);
  const cards = $$<HTMLElement>('[data-cats]', work);
  $$<HTMLInputElement>('[data-work-filter]', work).forEach((r) =>
    r.addEventListener('change', () => {
      let n = 0;
      cards.forEach((c) => {
        c.hidden = r.value !== 'all' && !c.dataset.cats!.split(' ').includes(r.value);
        if (!c.hidden) n++;
      });
      if (status) status.textContent = `Showing ${n} ${n === 1 ? 'project' : 'projects'}`;
    }),
  );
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
 * With an endpoint: sends with fetch and shows success only when the service accepts it.
 * Without one: opens an email draft and says plainly that nothing has been sent. */
const formEl = $<HTMLFormElement>('[data-inquiry]');
if (formEl) {
  const form = formEl;
  const to = form.dataset.to!;
  const endpoint = form.dataset.endpoint;
  const submit = $<HTMLButtonElement>('[data-submit]', form)!;
  const submitLabel = $('[data-submit-label]', form)!;
  const summary = $('[data-error]', form)!;
  const statusBox = $('[data-status]', form)!;
  const statusTitle = $('[data-status-title]', form)!;
  const statusBody = $('[data-status-body]', form)!;
  const statusActions = $('[data-status-actions]', form)!;
  const sent = $('[data-sent]');
  const fields = $$<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input:not([name="_gotcha"]), select, textarea', form);
  const typeSelect = $<HTMLSelectElement>('#f-type', form);
  let busy = false;

  // A service page can preselect the project type: /contact/?type=Film%20score
  const wanted = new URLSearchParams(location.search).get('type');
  if (wanted && typeSelect && [...typeSelect.options].some((o) => o.value === wanted)) typeSelect.value = wanted;

  const errFor = (f: Element) => document.getElementById(`e-${f.id.replace(/^f-/, '')}`);
  const check = (f: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
    if (f instanceof HTMLInputElement || f instanceof HTMLTextAreaElement) f.value = f.value.replace(/^\s+$/, '');
    const ok = f.checkValidity();
    f.setAttribute('aria-invalid', String(!ok));
    const err = errFor(f);
    if (err) err.hidden = ok;
    return ok;
  };
  fields.forEach((f) =>
    f.addEventListener('blur', () => {
      if (f.getAttribute('aria-invalid') === 'true' || f.value) check(f);
    }),
  );

  const values = () => {
    const d = new FormData(form);
    const v = (k: string) => String(d.get(k) ?? '').trim();
    return { name: v('name'), email: v('email'), type: v('type'), details: v('details'), budget: v('budget'), timeline: v('timeline'), trap: v('_gotcha') };
  };
  const compose = () => {
    const v = values();
    const subject = `Project inquiry: ${v.type} (${v.name})`;
    const lines = [`Name: ${v.name}`, `Email: ${v.email}`, `Project type: ${v.type}`];
    if (v.budget) lines.push(`Budget: ${v.budget}`);
    if (v.timeline) lines.push(`Timeline: ${v.timeline}`);
    return { subject, body: [...lines, '', v.details].join('\n') };
  };
  const mailto = () => {
    const { subject, body } = compose();
    return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const showStatus = (tone: 'info' | 'error', title: string, body: string, actions: HTMLElement[]) => {
    statusBox.dataset.tone = tone;
    statusTitle.textContent = title;
    statusBody.textContent = body;
    statusActions.replaceChildren(...actions);
    statusBox.hidden = false;
    statusBox.focus();
  };
  const actionButton = (label: string, fn: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--ghost btn--sm';
    b.textContent = label;
    b.addEventListener('click', fn);
    return b;
  };
  const actionLink = (label: string, href: string) => {
    const a = document.createElement('a');
    a.className = 'btn btn--ghost btn--sm';
    a.href = href;
    a.textContent = label;
    return a;
  };
  const copyMessage = () => {
    const b = actionButton('Copy message', async () => {
      const { subject, body } = compose();
      const ok = await copyText(`To: ${to}\nSubject: ${subject}\n\n${body}`);
      b.textContent = ok ? 'Copied' : 'Copy failed, select the text in the form';
    });
    return b;
  };
  const setBusy = (on: boolean) => {
    busy = on;
    submit.disabled = on;
    form.setAttribute('aria-busy', String(on));
    submitLabel.textContent = on ? 'Sending' : endpoint ? 'Send inquiry' : 'Open email draft';
  };

  async function send() {
    const v = values();
    if (v.trap) {
      // A bot filled the hidden field. Pretend nothing happened.
      return;
    }
    setBusy(true);
    statusBox.hidden = true;
    try {
      const { subject } = compose();
      const body = new FormData(form);
      body.set('_subject', subject);
      body.set('_replyto', v.email);
      const res = await fetch(endpoint!, { method: 'POST', body, headers: { Accept: 'application/json' } });
      if (res.ok) {
        form.hidden = true;
        form.reset();
        if (sent) {
          sent.hidden = false;
          sent.focus();
        }
        return;
      }
      let detail = 'The form service turned the message away.';
      try {
        const j = await res.json();
        if (Array.isArray(j?.errors) && j.errors.length) detail = j.errors.map((x: { message?: string }) => x.message).filter(Boolean).join(' ');
      } catch {
        /* not JSON */
      }
      throw new Error(res.status === 429 ? 'Too many messages were sent from here in a short time. Wait a minute and try again.' : detail);
    } catch (err) {
      const msg = err instanceof Error && err.message && err.message !== 'Failed to fetch' ? err.message : 'It looks like the connection dropped.';
      showStatus('error', 'Your inquiry wasn’t sent', `${msg} Your text is still in the form.`, [
        actionButton('Try again', () => form.requestSubmit()),
        actionLink('Send by email instead', mailto()),
        copyMessage(),
      ]);
    } finally {
      setBusy(false);
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    const bad = fields.filter((f) => !check(f));
    if (bad.length) {
      summary.textContent =
        bad.length === 1 ? 'One field needs attention before you continue.' : `${bad.length} fields need attention before you continue.`;
      summary.hidden = false;
      bad[0].focus();
      return;
    }
    summary.hidden = true;
    if (endpoint) {
      void send();
      return;
    }
    window.location.href = mailto();
    showStatus(
      'info',
      'Your email app should open with this message',
      `Nothing has been sent yet: press send in your email app. If no draft opened, copy the message and email it to ${to}.`,
      [copyMessage(), actionLink(`Email ${to}`, `mailto:${to}`)],
    );
  });

  $('[data-again]')?.addEventListener('click', () => {
    if (sent) sent.hidden = true;
    form.hidden = false;
    statusBox.hidden = true;
    fields[0]?.focus();
  });
}

/* Footer year ---------------------------------------------------------------------- */
$$('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));
