import { siteConfig } from '../site.config';

export type Framework = 'react' | 'astro';

export interface ComponentDoc {
  slug: string;
  title: string;
  description: string;
  dependencies: string[];
  features: string[];
  frameworks: Record<
    Framework,
    { files: { path: string; target: string }[]; usage: string }
  >;
}

const fun = (file: string) => ({
  path: `src/components/fun/${file}`,
  target: `src/components/fun/${file}`,
});
const sfx = { path: 'src/lib/sfx.ts', target: 'src/lib/sfx.ts' };

export const components: ComponentDoc[] = [
  {
    slug: 'label-maker',
    title: 'Label maker',
    description:
      'A tag input built as an embossing label maker. Turn the wheel, punch letters, cut labels.',
    dependencies: ['@ui-sdk/core'],
    features: [
      'Type, or drag and scroll the wheel and click a letter to punch it; Enter or the red lever cuts the label off.',
      'The labels are one Tab stop: arrows move between them, Backspace peels one, and focus lands on its neighbour.',
      'Synthesized clicks and thumps, no audio files. Motion follows prefers-reduced-motion.',
      'A hidden input carries the tags for forms, and every change is reported (onTagsChange, or a tagschange event).',
    ],
    frameworks: {
      react: {
        files: [
          fun('LabelMaker.tsx'),
          fun('label-maker.ts'),
          fun('label-maker.css'),
          sfx,
        ],
        usage: `import { LabelMaker } from '@/components/fun/LabelMaker';

export function TagsField() {
  return (
    <LabelMaker
      name="tags"
      defaultTags={[{ text: 'DESIGN' }, { text: 'BUN', color: 'blue' }]}
      onTagsChange={(tags) => console.log(tags)}
    />
  );
}`,
      },
      astro: {
        files: [
          fun('LabelMaker.astro'),
          fun('label-maker.ts'),
          fun('label-maker.css'),
          sfx,
        ],
        usage: `---
import LabelMaker from '../components/fun/LabelMaker.astro';
---

<form>
  <LabelMaker name="tags" tags={[{ text: 'DESIGN' }, { text: 'BUN', color: 'blue' }]} />
</form>

<script>
  document.querySelector('.lm')?.addEventListener('tagschange', (e) => {
    console.log((e as CustomEvent<{ tags: string[] }>).detail.tags);
  });
</script>`,
      },
    },
  },
  {
    slug: 'otp-lock',
    title: 'Combination lock',
    description:
      'A one-time-code input built as a combination padlock. Type, drag or tap the wheels.',
    dependencies: ['@ui-sdk/core'],
    features: [
      'Type or paste a code and it rolls in wheel by wheel; autocomplete="one-time-code" lets the phone fill it.',
      'Drag, scroll or tap a wheel. Left and Right pick a wheel, Up and Down turn it.',
      'A wrong code shakes the lock and keeps the wheels, so you only fix the wrong digits.',
      'Hands you the code with unlock() and reject(), so your server decides. Click the open shackle to lock it again.',
    ],
    frameworks: {
      react: {
        files: [
          fun('OtpLock.tsx'),
          fun('otp-lock.ts'),
          fun('otp-lock.css'),
          sfx,
        ],
        usage: `import { OtpLock } from '@/components/fun/OtpLock';

export function VerifyCode() {
  return (
    <OtpLock
      onComplete={async (code, { unlock, reject }) => {
        const res = await fetch('/api/verify', { method: 'POST', body: code });
        res.ok ? unlock() : reject();
      }}
    />
  );
}`,
      },
      astro: {
        files: [
          fun('OtpLock.astro'),
          fun('otp-lock.ts'),
          fun('otp-lock.css'),
          sfx,
        ],
        usage: `---
import OtpLock from '../components/fun/OtpLock.astro';
---

<OtpLock />

<script>
  document.querySelector('.ol')?.addEventListener('otpcomplete', async (e) => {
    const { code, unlock, reject } = (e as CustomEvent).detail;
    const res = await fetch('/api/verify', { method: 'POST', body: code });
    res.ok ? unlock() : reject();
  });
</script>`,
      },
    },
  },
];

export const registryName = (slug: string, fw: Framework) =>
  fw === 'react' ? slug : `${slug}-${fw}`;
export const registryUrl = (slug: string, fw: Framework) =>
  `${siteConfig.url}/r/${registryName(slug, fw)}.json`;
