// The compact player at the bottom of the window. It shows whatever is playing once its own player has scrolled
// out of view, and there is only ever one of it.
export interface MiniSource {
  owner: object;
  title: string;
  time: string;
  /** Stops or pauses the sound */
  pause: () => void;
  /** Brings the full player back */
  show: () => void;
}
let el: HTMLElement | null = null;
let current: MiniSource | null = null;

function build() {
  el = document.createElement('div');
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
  el.querySelector('[data-mini-pause]')!.addEventListener('click', () => {
    current?.pause();
    if (current) hideMini(current.owner);
  });
  el.querySelector('[data-mini-go]')!.addEventListener('click', () => current?.show());
}
export function showMini(source: MiniSource) {
  if (!el) build();
  current = source;
  el!.querySelector('[data-mini-title]')!.textContent = source.title;
  el!.querySelector('[data-mini-time]')!.textContent = source.time;
  el!.hidden = false;
}
export function hideMini(owner: object) {
  if (!el || current?.owner !== owner) return;
  el.hidden = true;
  current = null;
}
