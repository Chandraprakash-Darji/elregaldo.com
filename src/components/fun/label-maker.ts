import {
  announce,
  bindDrag,
  createFocusRecovery,
  dragThreshold,
  prepareAnnouncements,
} from '@ui-sdk/core';
import { click } from '../../lib/sfx';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&-.';
const STEP = 360 / CHARS.length;
const COLORS = ['red', 'black', 'blue'] as const;
const MAX_TAGS = 12;

export type LabelColor = (typeof COLORS)[number];
export type Tag = { text: string; color?: LabelColor };

const jitter = (s: string, k: number) => {
  let h = 2166136261;
  for (const c of s + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000 - 0.5;
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const shortestTurn = (from: number, to: number) =>
  ((((to - from) % 360) + 540) % 360) - 180;

export function labelMakerHtml({
  name = 'tags',
  tags = [],
}: { name?: string; tags?: Tag[] } = {}) {
  const dial = [...CHARS]
    .map(
      (c, i) =>
        `<span class="lm-ch" style="--a:${(i * STEP).toFixed(3)}deg">${esc(c)}</span>`,
    )
    .join('');
  const swatches = COLORS.map(
    (c) =>
      `<button type="button" class="lm-swatch" data-color="${c}" aria-label="${c} tape" aria-pressed="${c === 'red'}"><span class="lm-tapebg" data-color="${c}"></span></button>`,
  ).join('');
  const labels = tags
    .map((t) => {
      const letters = [...t.text]
        .map((c, i) => {
          const style = `--jy:${(jitter(t.text, i) * 1.4).toFixed(2)}px;--jr:${(jitter(t.text, i + 50) * 2.4).toFixed(2)}deg;--jo:${(0.86 + (jitter(t.text, i + 99) + 0.5) * 0.12).toFixed(2)}`;
          return `<span class="lm-l${c === ' ' ? ' sp' : ''}" style="${style}">${esc(c)}</span>`;
        })
        .join('');
      return `<li class="lm-label" style="--r:${(jitter(t.text, 7) * 7).toFixed(2)}deg"><button type="button" class="lm-tapebg" data-color="${t.color ?? 'red'}" aria-label="Remove tag ${esc(t.text)}">${letters}</button></li>`;
    })
    .join('');
  return `<div class="lm-stage">
  <input class="lm-input" aria-label="Type a tag, Enter to cut it" maxlength="18" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" />
  <div class="lm-tape lm-tapebg" data-color="red" aria-hidden="true"><span class="lm-text"></span><span class="lm-caret"></span></div>
  <div class="lm-machine">
    <div class="lm-nose"><span class="lm-slot"></span></div>
    <div class="lm-well"></div>
    <div class="lm-swatches">${swatches}</div>
    <div class="lm-dial" aria-hidden="true">${dial}<span class="lm-hub"></span></div>
    <span class="lm-pointer" aria-hidden="true"></span>
    <span class="lm-grip" aria-hidden="true"></span>
    <span class="lm-led" aria-hidden="true"></span>
    <button class="lm-cut" type="button" aria-label="Cut label"></button>
  </div>
  <ul class="lm-list" aria-label="Tags">${labels}</ul>
</div>
<input type="hidden" name="${esc(name)}" value="${esc(tags.map((t) => t.text).join(','))}" />`;
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function letter(ch: string, fresh = true) {
  const s = document.createElement('span');
  s.className = `lm-l${ch === ' ' ? ' sp' : ''}${fresh ? ' new' : ''}`;
  s.textContent = ch;
  s.style.cssText = `--jy:${((Math.random() - 0.5) * 1.4).toFixed(2)}px;--jr:${((Math.random() - 0.5) * 2.4).toFixed(2)}deg;--jo:${(0.86 + Math.random() * 0.12).toFixed(2)}`;
  return s;
}

// After the page has loaded, so the font never holds up the first paint.
function loadFont() {
  if (document.querySelector('link[href*="family=Oswald"]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Oswald:wght@600&display=swap';
  document.head.append(link);
}

export function setupLabelMaker(root: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (root.dataset.bound) return;
  root.dataset.bound = '1';
  if (document.readyState === 'complete') loadFont();
  else addEventListener('load', loadFont, { once: true });
  const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const input = $<HTMLInputElement>('.lm-input');
  const tape = $<HTMLElement>('.lm-tape');
  const text = $<HTMLElement>('.lm-text');
  const dial = $<HTMLElement>('.lm-dial');
  const machine = $<HTMLElement>('.lm-machine');
  const cutter = $<HTMLButtonElement>('.lm-cut');
  const list = $<HTMLUListElement>('.lm-list');
  const hidden = $<HTMLInputElement>('input[type=hidden]');
  const stage = $<HTMLElement>('.lm-stage');

  const scale = () => Math.min(1, root.clientWidth / stage.offsetWidth);
  new ResizeObserver(() =>
    root.style.setProperty('--s', String(scale())),
  ).observe(root);

  let angle = 0;
  let punched = '';
  let punching = ''; // set to '' to cancel the letter the wheel is turning to
  let queue: string[] = [];
  let busy = false;
  let color = 'red';

  prepareAnnouncements(document);
  const labels = () => [
    ...list.querySelectorAll<HTMLButtonElement>('.lm-label button'),
  ];
  let stop: HTMLElement | null = null;
  function rove() {
    const all = labels();
    if (!stop || !all.includes(stop as HTMLButtonElement))
      stop = all[0] ?? null;
    all.forEach((b) => (b.tabIndex = b === stop ? 0 : -1));
  }
  let removedAt = 0;
  let removedByKeyboard = false;
  const recovery = createFocusRecovery({
    fallback: () =>
      removedByKeyboard
        ? (labels()[removedAt - 1] ?? labels()[0] ?? input)
        : input,
  });
  const unbinds = new WeakMap<Element, () => void>();
  let uid = 0;
  const adopt = (li: Element) =>
    unbinds.set(
      li,
      recovery.bind(li.querySelector('button')!, {
        key: String(uid++),
        props: {},
      }),
    );

  async function run() {
    if (busy) return;
    busy = true;
    while (queue.length) {
      const ch = queue.shift()!;
      punching = ch;
      const fast = queue.length > 1 || reduce.matches;
      if (ch !== ' ') {
        const target = -CHARS.indexOf(ch) * STEP;
        const delta = shortestTurn(angle, target);
        angle += delta;
        const ms = fast ? 40 : Math.min(170, 60 + Math.abs(delta));
        dial.style.transitionDuration = `${ms}ms`;
        dial.style.transform = `rotate(${angle}deg)`;
        light();
        await sleep(ms + 10);
      } else await sleep(fast ? 20 : 50);
      if (punching !== ch) continue;
      if (ch === ' ') click({ freq: 4200, decay: 0.012, gain: 0.08 });
      else {
        click({ freq: 2300, decay: 0.04, gain: 0.32, thump: 170 });
        machine.classList.remove('punch');
        void machine.offsetWidth;
        machine.classList.add('punch');
      }
      text.append(letter(ch));
      punched += ch;
      punching = '';
      await sleep(fast ? 20 : 55);
    }
    busy = false;
  }

  input.addEventListener('input', () => {
    const v = input.value
      .toUpperCase()
      .replace(/[^A-Z0-9&\-. ]/g, '')
      .replace(/^ +/, '');
    input.value = v;
    const typed = punched + punching + queue.join('');
    let p = 0;
    while (p < v.length && p < typed.length && v[p] === typed[p]) p++;
    if (p < typed.length) {
      if (p < punched.length) {
        for (let i = punched.length; i > p; i--)
          text.lastElementChild?.remove();
        punched = punched.slice(0, p);
        punching = '';
        queue = [];
        click({ freq: 1400, decay: 0.05, gain: 0.1 });
      } else if (p < punched.length + punching.length) {
        punching = '';
        queue = [];
      } else queue = queue.slice(0, p - punched.length - punching.length);
    }
    queue.push(...v.slice(p));
    void run();
  });

  const chars = [...dial.querySelectorAll<HTMLElement>('.lm-ch')];
  const sel = () =>
    ((Math.round(-angle / STEP) % CHARS.length) + CHARS.length) % CHARS.length;
  let lit = -1;
  function light() {
    const i = sel();
    if (i === lit) return;
    if (lit >= 0) click({ freq: 3200, decay: 0.008, gain: 0.05 });
    chars[lit]?.classList.remove('on');
    chars[i].classList.add('on');
    lit = i;
  }
  function turn(to: number) {
    angle = to;
    dial.style.transform = `rotate(${angle}deg)`;
    light();
  }
  const snap = () => {
    dial.style.transitionDuration = '120ms';
    turn(Math.round(angle / STEP) * STEP);
  };
  function punch(ch: string) {
    if (input.value.length >= input.maxLength) return;
    input.value += ch;
    input.dispatchEvent(new Event('input'));
    input.focus({ preventScroll: true });
  }
  const pointerAngle = (x: number, y: number) => {
    const r = dial.getBoundingClientRect();
    return (
      (Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) *
        180) /
      Math.PI
    );
  };
  dial.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || busy) return;
    let last = pointerAngle(e.clientX, e.clientY);
    const from = angle;
    bindDrag(dial, e, {
      threshold: dragThreshold,
      cancelOnEscape: true,
      onStart: () => void dial.classList.add('turning'),
      onMove: ({ x, y }) => {
        const a = pointerAngle(x, y);
        turn(angle + shortestTurn(last, a));
        last = a;
      },
      onEnd: (_e, canceled) => {
        dial.classList.remove('turning');
        if (canceled) turn(from);
        snap();
        input.focus({ preventScroll: true });
      },
    });
  });
  dial.addEventListener('click', (e) => {
    if (busy) return;
    const ch = (e.target as Element).closest<HTMLElement>(
      '.lm-ch',
    )?.textContent;
    punch(ch ?? CHARS[sel()]);
  });
  dial.addEventListener(
    'wheel',
    (e) => {
      if (busy) return;
      e.preventDefault();
      dial.style.transitionDuration = '60ms';
      turn((Math.round(angle / STEP) - Math.sign(e.deltaY || e.deltaX)) * STEP);
    },
    { passive: false },
  );
  light();

  function sync(msg: string) {
    const tags = [...list.querySelectorAll('.lm-label:not(.peeling)')].map(
      (li) => li.textContent!.trim(),
    );
    hidden.value = tags.join(',');
    announce(msg);
    root.dispatchEvent(
      new CustomEvent('tagschange', { bubbles: true, detail: { tags } }),
    );
  }

  function peel(li: HTMLElement, keyboard = false) {
    if (li.classList.contains('peeling')) return;
    li.classList.add('peeling');
    removedByKeyboard = keyboard;
    const r = parseFloat(li.style.getPropertyValue('--r')) || 0;
    click({ freq: 900, decay: 0.12, gain: 0.12 });
    const a = li.animate(
      [
        { transform: `rotate(${r}deg)` },
        {
          transform: `translate(10px,-18px) rotate(${r + 14}deg) scale(1.04)`,
          opacity: 0,
        },
      ],
      {
        duration: reduce.matches ? 0 : 260,
        easing: 'cubic-bezier(.4,0,.8,.4)',
      },
    );
    removedAt = labels().indexOf(li.querySelector('button')!);
    a.onfinish = () => {
      const label = li.textContent!.trim();
      li.remove();
      unbinds.get(li)?.();
      rove();
      sync(`Removed tag ${label}`);
    };
  }

  async function cut() {
    cutter.classList.add('down');
    setTimeout(() => cutter.classList.remove('down'), 140);
    click({ freq: 1700, decay: 0.06, gain: 0.35, thump: 120 });
    click({ freq: 5200, decay: 0.02, gain: 0.2, at: 0.05 });
    while (busy) await sleep(30);
    const label = punched.trim();
    if (!label) return;

    const s = scale();
    const from = tape.getBoundingClientRect();
    const li = document.createElement('li');
    li.className = 'lm-label';
    const r = (Math.random() - 0.5) * 7;
    li.style.setProperty('--r', `${r.toFixed(2)}deg`);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lm-tapebg';
    btn.dataset.color = color;
    btn.setAttribute('aria-label', `Remove tag ${label}`);
    btn.append(
      ...[...text.children].map((c) => (c.classList.remove('new'), c)),
    );
    li.append(btn);
    list.append(li);
    adopt(li);
    rove();
    const to = li.getBoundingClientRect();
    const dx = (from.left + 2 - to.left) / s;
    const dy = (from.top - to.top) / s;
    li.animate(
      [
        { transform: `translate(${dx}px,${dy}px) rotate(0deg)` },
        {
          transform: `translate(0px,-8px) rotate(${r * 1.8}deg)`,
          offset: 0.78,
        },
        { transform: `rotate(${r}deg)` },
      ],
      {
        duration: reduce.matches ? 0 : 620,
        easing: 'cubic-bezier(.45,.05,.55,.95)',
      },
    );
    click({ freq: 800, decay: 0.05, gain: 0.16, at: reduce.matches ? 0 : 0.5 });

    punched = '';
    input.value = '';
    tape.animate([{ transform: 'translateX(16px)' }, { transform: 'none' }], {
      duration: reduce.matches ? 0 : 240,
      easing: 'ease-out',
    });
    const all = list.querySelectorAll<HTMLElement>('.lm-label:not(.peeling)');
    if (all.length > MAX_TAGS) peel(all[0]);
    sync(`Added tag ${label}`);
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void cut();
    }
    if (e.key === 'Escape') input.blur();
    if (e.key === 'ArrowLeft' && !input.value) labels().at(-1)?.focus();
  });
  input.addEventListener('focus', () => root.classList.add('focused'));
  input.addEventListener('blur', () => root.classList.remove('focused'));
  machine.addEventListener('pointerdown', (e) => e.preventDefault());
  machine.addEventListener('click', () => input.focus({ preventScroll: true }));
  cutter.addEventListener('click', () => void cut());
  root.querySelectorAll<HTMLButtonElement>('.lm-swatch').forEach((b) =>
    b.addEventListener('click', () => {
      color = b.dataset.color!;
      tape.dataset.color = color;
      root
        .querySelectorAll('.lm-swatch')
        .forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      click({ freq: 1200, decay: 0.05, gain: 0.2, thump: 90 });
    }),
  );
  list.addEventListener('focusin', (e) => {
    stop = (e.target as Element).closest('button');
    rove();
  });
  list.addEventListener('keydown', (e) => {
    const all = labels();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const to = {
      ArrowLeft: at - 1,
      ArrowUp: at - 1,
      ArrowRight: at + 1,
      ArrowDown: at + 1,
      Home: 0,
      End: all.length - 1,
    }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      all[Math.max(0, Math.min(all.length - 1, to))].focus();
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      peel(all[at].closest<HTMLElement>('.lm-label')!, true);
    } else if (e.key === 'Escape') input.focus({ preventScroll: true });
  });
  list.addEventListener('click', (e) => {
    const li = (e.target as Element).closest<HTMLElement>('.lm-label');
    const activatedByKeyboard = (e as MouseEvent).detail === 0;
    if (li) peel(li, activatedByKeyboard);
  });
  list.querySelectorAll('.lm-label').forEach(adopt);
  rove();
}
