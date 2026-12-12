// The lesson experiments: one render function for the build and the browser, and a tiny DOM patch for updates.
export type PlaygroundState = {
  step: number;
  count: number;
  second: number;
  copied: boolean;
};
export const initialState: PlaygroundState = {
  step: 0,
  count: 0,
  second: 0,
  copied: false,
};

const code = [
  "console.log('A');",
  "setTimeout(() => console.log('timer'), 0);",
  "Promise.resolve().then(() => console.log('promise'));",
  "console.log('B');",
];
// Each step: highlighted line (-1 = none), what sits where, console so far, and why.
const steps = [
  {
    line: -1,
    stack: [],
    micro: [],
    tasks: [],
    out: [],
    note: 'Guess the order the four logs will print, then press Next step.',
  },
  {
    line: 0,
    stack: ['main script'],
    micro: [],
    tasks: [],
    out: ['A'],
    note: "console.log('A') is ordinary code, so it runs immediately.",
  },
  {
    line: 1,
    stack: ['main script'],
    micro: [],
    tasks: ['timer callback'],
    out: ['A'],
    note: 'setTimeout does not run its callback. It parks it in the task queue, even with a 0 ms delay.',
  },
  {
    line: 2,
    stack: ['main script'],
    micro: ['promise callback'],
    tasks: ['timer callback'],
    out: ['A'],
    note: '.then() parks its callback too, but in the microtask queue, which has priority.',
  },
  {
    line: 3,
    stack: ['main script'],
    micro: ['promise callback'],
    tasks: ['timer callback'],
    out: ['A', 'B'],
    note: "console.log('B') runs immediately. The script is now finished.",
  },
  {
    line: 2,
    stack: ['promise callback'],
    micro: [],
    tasks: ['timer callback'],
    out: ['A', 'B', 'promise'],
    note: 'The call stack is empty, so JavaScript first empties the microtask queue: "promise" prints.',
  },
  {
    line: 1,
    stack: ['timer callback'],
    micro: [],
    tasks: [],
    out: ['A', 'B', 'promise', 'timer'],
    note: 'Only now does the event loop take the next task: "timer" prints last, even though it was scheduled first.',
  },
] as {
  line: number;
  stack: string[];
  micro: string[];
  tasks: string[];
  out: string[];
  note: string;
}[];

// lucide ArrowRight at 14px, inlined so the client bundle does not carry the whole icon set.
const arrow =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>';

const esc = (s: string | number) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!,
  );

export function renderPlayground(kind: string, s: PlaygroundState): string {
  const { step, count, second, copied } = s;
  let body: string;
  if (kind === 'async') {
    const current = steps[step];
    const boxes = (
      [
        ['Call stack', 'running now', current.stack],
        ['Microtask queue', 'promises, runs first', current.micro],
        ['Task queue', 'timers, runs after', current.tasks],
      ] as const
    )
      .map(
        ([title, hint, items]) =>
          `<div><strong>${title}</strong><small>${hint}</small>${items.length ? items.map((i) => `<span>${esc(i)}</span>`).join('') : '<em>empty</em>'}</div>`,
      )
      .join('');
    body =
      `<pre class="js-loop-code">${code.map((line, i) => `<code${i === current.line ? ' class="js-loop-active"' : ''}>${esc(line)}</code>`).join('')}</pre>` +
      `<p class="js-loop-note" aria-live="polite">Step ${step} of ${steps.length - 1}: ${esc(current.note)}</p>` +
      `<div class="js-loop-boxes">${boxes}</div>` +
      `<div class="js-loop-console"><strong>Console</strong><ol>${current.out.map((l) => `<li>${esc(l)}</li>`).join('')}</ol></div>` +
      `<button data-action="next"${step === steps.length - 1 ? ' disabled=""' : ''}>Next step ${arrow}</button>` +
      `<button data-action="reset">Reset</button>`;
  } else if (kind === 'closures') {
    body =
      '<p>Two calls to makeCounter(). Two independent environments.</p>' +
      `<div class="js-queues" aria-live="polite"><span>Counter A: ${count}</span><span>Counter B: ${second}</span></div>` +
      '<button data-action="a">Call A</button><button data-action="b">Call B</button><button data-action="reset">Reset</button>';
  } else if (kind === 'references') {
    body =
      `<p>${copied ? 'The outer object was copied. Its score can change independently.' : 'Both names point to the same object.'}</p>` +
      `<div class="js-queues" aria-live="polite"><span>original.score = ${copied ? 10 : 10 + count}</span><span>${copied ? 'copy' : 'alias'}.score = ${10 + count}</span></div>` +
      `<button data-action="a">Increment score</button><button data-action="copy">${copied ? 'Use an alias' : 'Use a spread copy'}</button>`;
  } else if (kind === 'events') {
    body =
      '<p>Click the inner button. Its event bubbles to the surrounding panel.</p>' +
      '<div class="js-queues" data-action="b"><button data-action="a">Inner button</button></div>' +
      `<output aria-live="polite">Button listener: ${count} · Panel listener: ${second}</output>`;
  } else if (kind === 'prototypes') {
    body =
      '<p>Property lookup checks the instance before the prototype.</p>' +
      `<div class="js-queues" aria-live="polite"><span>instance.label: ${copied ? '&quot;own&quot;' : 'missing'}</span><span>prototype.label: &quot;shared&quot;</span><span>Result: ${copied ? '&quot;own&quot;' : '&quot;shared&quot;'}</span></div>` +
      `<button data-action="toggle">${copied ? 'Delete own property' : 'Add own property'}</button>`;
  } else {
    body =
      '<p>previous was assigned score’s primitive value before the reassignment.</p>' +
      `<label>Reassign score: <input type="range" min="0" max="100" value="${count + 10}" data-action="slide"/></label>` +
      `<div class="js-queues" aria-live="polite"><span>score = ${count + 10}</span><span>previous = 10</span></div>`;
  }
  return `${body}<small>Illustrative model. The controls step through the behavior described above.</small>`;
}

function reduce(
  kind: string,
  s: PlaygroundState,
  action: string,
  el: HTMLElement,
): PlaygroundState {
  switch (action) {
    case 'next':
      return { ...s, step: s.step + 1 };
    case 'reset':
      return kind === 'async'
        ? { ...s, step: 0 }
        : { ...s, count: 0, second: 0 };
    case 'a':
      return { ...s, count: s.count + 1 };
    case 'b':
      return { ...s, second: s.second + 1 };
    case 'copy':
      return { ...s, copied: !s.copied, count: 0 };
    case 'toggle':
      return { ...s, copied: !s.copied };
    case 'slide':
      return { ...s, count: Number((el as HTMLInputElement).value) - 10 };
  }
  return s;
}

// Update text and attributes in place, so live regions announce and the slider keeps its drag.
function patch(from: Node, to: Node) {
  if (from.nodeType !== Node.ELEMENT_NODE) {
    if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue;
    return;
  }
  const a = from as Element;
  const b = to as Element;
  for (const name of b.getAttributeNames())
    if (a.getAttribute(name) !== b.getAttribute(name))
      a.setAttribute(name, b.getAttribute(name)!);
  for (const name of a.getAttributeNames())
    if (!b.hasAttribute(name)) a.removeAttribute(name);
  patchChildren(a, b);
}

function patchChildren(a: Element, b: Element) {
  const ac = [...a.childNodes];
  const bc = [...b.childNodes];
  if (
    ac.length !== bc.length ||
    ac.some((n, i) => n.nodeName !== bc[i].nodeName)
  )
    a.replaceChildren(...bc);
  else ac.forEach((n, i) => patch(n, bc[i]));
}

export function mountPlayground(root: HTMLElement) {
  if (root.dataset.mounted) return;
  root.dataset.mounted = '1';
  const kind = root.dataset.playground ?? 'async';
  let state = initialState;
  const update = (target: EventTarget | null, type: string) => {
    let next = state;
    // Walk up to the root so a click runs every listener it bubbles through, like the events demo says.
    for (
      let el = target as HTMLElement | null;
      el && root.contains(el);
      el = el.parentElement
    ) {
      const action = el.dataset.action;
      if (action && (type === 'click') === (action !== 'slide'))
        next = reduce(kind, next, action, el);
    }
    if (next === state) return;
    state = next;
    const fresh = document.createElement('div');
    fresh.innerHTML = renderPlayground(kind, state);
    patchChildren(root, fresh);
  };
  root.addEventListener('click', (e) => update(e.target, 'click'));
  root.addEventListener('input', (e) => update(e.target, 'input'));
}
