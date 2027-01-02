/**
 * Behind the name, on the About page. The scene opens deep in the bands of the stone, and scrolling draws back until they
 * are the stone in the studio's mark. Plain scrolling, never held. Without scripts or with reduced motion the section is
 * the still picture it always was, and every word is there either way.
 */
const scene = document.querySelector<HTMLElement>('[data-stone].is-scene');
if (scene) {
  const stage = scene.querySelector<HTMLElement>('.nm__stage')!;
  const START = 4.4; // how close the camera begins
  const EASE = 0.14; // seconds: rounds off the steps of a mouse wheel
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const soft = (x: number) => ((t) => t * t * (3 - 2 * t))(clamp(x));
  let now = -1;
  let last = 0;
  let near = false;
  let running = 0;

  const goal = () => {
    const top = scene.getBoundingClientRect().top;
    const held = scene.offsetHeight - stage.offsetHeight;
    // Held in place on large screens. Elsewhere it plays while the picture crosses the window.
    return held > 40 ? clamp((innerHeight * 0.3 - top) / (held * 0.9 + innerHeight * 0.3)) : clamp((innerHeight * 0.8 - top) / (innerHeight * 0.72));
  };
  const draw = (p: number) => {
    const s = START ** (1 - soft(p / 0.86));
    scene.style.setProperty('--s', s.toFixed(4));
    scene.style.setProperty('--face', soft((2.3 - s) / 0.9).toFixed(3));
    scene.style.setProperty('--line-in', soft((1.1 - s) / 0.09).toFixed(3)); // once the stone has cleared its place
    scene.style.setProperty('--then', soft((p - 0.42) / 0.26).toFixed(3));
  };
  const frame = (time: number) => {
    const to = goal();
    const dt = Math.min(0.1, (time - last) / 1000);
    last = time;
    const next = now < 0 || Math.abs(to - now) < 0.0005 ? to : now + (to - now) * (1 - Math.exp(-dt / EASE));
    if (next !== now) draw((now = next));
    running = near ? requestAnimationFrame(frame) : 0;
  };
  new IntersectionObserver((e) => {
    near = e.at(-1)!.isIntersecting;
    if (!near || running) return;
    last = performance.now();
    running = requestAnimationFrame(frame);
  }, { rootMargin: '10% 0px' }).observe(scene);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  calm.addEventListener('change', () => calm.matches && scene.classList.remove('is-scene'));
}

export {};
