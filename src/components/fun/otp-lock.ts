import {
  announce,
  bindDrag,
  dragThreshold,
  prepareAnnouncements,
} from '@ui-sdk/core';
import { click } from '../../lib/sfx';

const WHEELS = 6;
const DEG = 36;
const LONG_LEG = 250;
const SHORT_LEG = 190;
const SHACKLE = `M40 ${LONG_LEG}V110A110 110 0 0 1 260 110V${SHORT_LEG}`;

export function otpLockHtml() {
  const strokes = [
    ['rgb(40 30 20 / 0.16)', 30, 'translate(8 12)'],
    ['#4c525a', 32, ''],
    ['#8d949d', 27, ''],
    ['#c4cad1', 19, ''],
    ['#f2f4f6', 7, 'translate(-4 -2)'],
  ]
    .map(
      ([color, width, move]) =>
        `<path d="${SHACKLE}" stroke="${color}" stroke-width="${width}" fill="none"${move ? ` transform="${move}"` : ''} />`,
    )
    .join('');
  const faces = Array.from(
    { length: 10 },
    (_, d) => `<span class="ol-face" style="--i:${d}">${d}</span>`,
  ).join('');
  const wheels = Array.from(
    { length: WHEELS },
    (_, w) =>
      `<div class="ol-wheel unset" data-i="${w}"><div class="ol-drum">${faces}</div><span class="ol-shade"></span></div>`,
  ).join('');
  return `<div class="ol-stage">
  <input class="ol-input" aria-label="One-time code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" />
  <svg class="ol-shackle" width="300" height="${LONG_LEG}" viewBox="0 0 300 ${LONG_LEG}" aria-hidden="true">${strokes}</svg>
  <div class="ol-body">
    <span class="ol-arrow l"></span><span class="ol-arrow r"></span>
    <div class="ol-window">${wheels}</div>
    <div class="ol-marks">${'<span></span>'.repeat(WHEELS)}</div>
    <span class="ol-engrave">enter code</span>
  </div>
</div>`;
}
const FACE = 34;
const tick = (at = 0) => click({ freq: 6000, decay: 0.012, gain: 0.12, at });
const digitOf = (a: number) => ((Math.round(a / DEG) % 10) + 10) % 10;

// After the page has loaded, so the font never holds up the first paint.
function loadFont() {
  if (document.querySelector('link[href*="family=Oswald"]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Oswald:wght@600&display=swap';
  document.head.append(link);
}

export function setupOtpLock(root: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (root.dataset.bound) return;
  root.dataset.bound = '1';
  if (document.readyState === 'complete') loadFont();
  else addEventListener('load', loadFont, { once: true });
  const input = root.querySelector<HTMLInputElement>('.ol-input')!;
  const body = root.querySelector<HTMLElement>('.ol-body')!;
  const shackle = root.querySelector<SVGElement>('.ol-shackle')!;
  const engrave = root.querySelector<HTMLElement>('.ol-engrave')!;
  const wheels = [...root.querySelectorAll<HTMLElement>('.ol-wheel')];
  const drums = wheels.map((w) => w.querySelector<HTMLElement>('.ol-drum')!);
  const marks = [...root.querySelectorAll<HTMLElement>('.ol-marks span')];
  const stage = root.querySelector<HTMLElement>('.ol-stage')!;
  const scale = () => Math.min(1, root.clientWidth / stage.offsetWidth);
  const angles = wheels.map(() => 0);
  let digits: (number | null)[] = wheels.map(() => null);
  let timer = 0;
  let pickedWheel: number | null = null; // null: the arrows follow the typing
  prepareAnnouncements(document);

  new ResizeObserver(() =>
    root.style.setProperty('--s', String(scale())),
  ).observe(root);

  function setAngle(i: number, a: number, ms = 300) {
    angles[i] = a;
    drums[i].style.transitionDuration = reduce.matches ? '0ms' : `${ms}ms`;
    drums[i].style.transform = `rotateX(${a}deg)`;
  }

  function roll(i: number, d: number, delay = 0) {
    setTimeout(() => {
      const steps = (d - digitOf(angles[i]) + 10) % 10;
      const ms = 160 + steps * 55;
      setAngle(i, Math.round(angles[i] / DEG + steps) * DEG, ms);
      for (let k = 0; k < Math.max(1, steps); k++)
        tick((k * ms) / Math.max(1, steps) / 1000);
    }, delay);
  }

  function paint() {
    const focused =
      document.activeElement === input && !root.classList.contains('open');
    const at =
      pickedWheel ??
      (digits.includes(null) ? digits.indexOf(null) : WHEELS - 1);
    wheels.forEach((w, i) => w.classList.toggle('unset', digits[i] === null));
    marks.forEach((m, i) => m.classList.toggle('on', focused && i === at));
  }

  function writeInput() {
    let s = '';
    for (const d of digits) {
      if (d === null) break;
      s += d;
    }
    input.value = s;
  }

  function maybeComplete() {
    clearTimeout(timer);
    if (digits.some((d) => d === null) || root.classList.contains('open'))
      return;
    timer = window.setTimeout(() => {
      const code = digits.join('');
      const ev = new CustomEvent('otpcomplete', {
        bubbles: true,
        detail: { code, unlock, reject },
      });
      root.dispatchEvent(ev);
      if (root.dataset.code) (code === root.dataset.code ? unlock : reject)();
    }, 420);
  }

  function unlock() {
    click({ freq: 1500, decay: 0.08, gain: 0.4, thump: 110, ring: 2100 });
    root.classList.add('open');
    engrave.textContent = 'open';
    announce('Unlocked');
    input.blur();
    paint();
  }

  function reject() {
    click({ freq: 900, decay: 0.05, gain: 0.3, thump: 90 });
    click({ freq: 1100, decay: 0.04, gain: 0.22, thump: 80, at: 0.1 });
    const ms = reduce.matches ? 0 : 380;
    body.animate(
      [
        { transform: 'none' },
        { transform: 'translateX(-7px) rotate(-0.6deg)' },
        { transform: 'translateX(6px) rotate(0.5deg)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(2px)' },
        { transform: 'none' },
      ],
      { duration: ms },
    );
    shackle.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-5px)' },
        { transform: 'none' },
        { transform: 'translateY(-3px)' },
        { transform: 'none' },
      ],
      { duration: ms },
    );
    announce('Wrong code', { priority: 'assertive' });
    setTimeout(() => {
      pickedWheel = 0;
      input.value = '';
      paint();
    }, ms + 120);
  }

  function reset() {
    clearTimeout(timer);
    root.classList.remove('open');
    engrave.textContent = 'enter code';
    digits = digits.map(() => null);
    pickedWheel = null;
    input.value = '';
    wheels.forEach((_, i) => roll(i, 0, i * 70));
    paint();
  }

  input.addEventListener('input', () => {
    if (root.classList.contains('open')) {
      input.value = '';
      return;
    }
    const v = input.value.replace(/\D/g, '').slice(0, WHEELS);
    input.value = v;
    pickedWheel = null;
    let rolled = 0;
    digits = digits.map((old, i) => {
      if (i >= v.length) return null;
      const d = Number(v[i]);
      if (old !== d || digitOf(angles[i]) !== d) roll(i, d, rolled++ * 70);
      return d;
    });
    paint();
    maybeComplete();
  });

  function step(i: number, by: number, ms = 160) {
    if (root.classList.contains('open')) return;
    setAngle(i, Math.round(angles[i] / DEG + by) * DEG, ms);
    tick();
    settle(i);
  }
  function settle(i: number) {
    digits[i] = digitOf(angles[i]);
    writeInput();
    paint();
    maybeComplete();
  }

  input.addEventListener('keydown', (e) => {
    const i = pickedWheel ?? Math.min(input.value.length, WHEELS - 1);
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
      step(i, e.key === 'ArrowUp' ? 1 : -1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      pickedWheel = Math.max(
        0,
        Math.min(WHEELS - 1, i + (e.key === 'ArrowRight' ? 1 : -1)),
      );
      tick();
      paint();
    } else return;
    e.preventDefault();
  });
  input.addEventListener('focus', paint);
  input.addEventListener('blur', paint);
  body.addEventListener('pointerdown', (e) => e.preventDefault());
  body.addEventListener('click', () => input.focus({ preventScroll: true }));

  wheels.forEach((w, i) => {
    w.addEventListener('pointerdown', (e) => {
      if (root.classList.contains('open') || e.button !== 0) return;
      const from = angles[i];
      let notch = Math.round(from / DEG);
      let dy = 0;
      bindDrag(w, e, {
        threshold: dragThreshold,
        cancelOnEscape: true,
        onMove: ({ movementY }) => {
          dy += movementY / scale();
          setAngle(i, from - (dy * DEG) / FACE, 0);
          const n = Math.round(angles[i] / DEG);
          if (n !== notch) {
            notch = n;
            tick();
          }
        },
        onEnd: (_e, canceled) => {
          if (canceled) return setAngle(i, from, 260);
          setAngle(i, Math.round(angles[i] / DEG) * DEG, 260);
          pickedWheel = i;
          settle(i);
        },
      });
    });
    w.addEventListener('click', (e) => {
      const r = w.getBoundingClientRect();
      pickedWheel = i;
      step(i, e.clientY < r.top + r.height / 2 ? 1 : -1);
    });
    let last = 0;
    w.addEventListener(
      'wheel',
      (e) => {
        if (!e.deltaY) return;
        e.preventDefault();
        if (root.classList.contains('open') || e.timeStamp - last < 70) return;
        last = e.timeStamp;
        pickedWheel = i;
        step(i, Math.sign(e.deltaY));
      },
      { passive: false },
    );
  });

  shackle.addEventListener('click', () => {
    if (root.classList.contains('open')) {
      click({ freq: 1300, decay: 0.06, gain: 0.35, thump: 100 });
      reset();
      announce('Locked');
      return;
    }
    click({ freq: 1000, decay: 0.04, gain: 0.25, thump: 80 });
    shackle.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-6px)' },
        { transform: 'none' },
      ],
      {
        duration: reduce.matches ? 0 : 200,
        easing: 'cubic-bezier(.3,1.6,.5,1)',
      },
    );
  });

  root.addEventListener('otpreset', reset);
}
