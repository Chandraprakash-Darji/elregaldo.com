import { OGImageRoute } from 'astro-og-canvas';
import { getCollection } from 'astro:content';

import { lessons } from '../../data/javascript-lessons';
import { siteConfig } from '../../site.config';

const blogPosts = (await getCollection('blog')).filter(
  (p) => import.meta.env.DEV || p.data.published !== false,
);
const projectPosts = (await getCollection('projects')).filter(
  (p) => import.meta.env.DEV || p.data.published !== false,
);

const signature = `— ${siteConfig.author.name}`;

const pages: Record<string, { title: string; description?: string }> = {
  home: {
    title: 'Chandraprakash Darji',
    description: 'Full-stack developer. I build things and write about them.',
  },
  writing: {
    title: 'Writing',
    description:
      'Notes on software, systems, and the craft of building things.',
  },
  projects: {
    title: 'Projects',
    description: 'case studies — what i built and the decisions behind it',
  },
  about: {
    title: 'About',
    description:
      'Software systems designer. Architecture, DevOps & distributed systems.',
  },
  now: {
    title: 'Now',
    description: "what i'm working on right now.",
  },
  uses: {
    title: 'Uses',
    description: 'the terminal, tmux and prompt configs i work in. copy-ready.',
  },
  agents: {
    title: 'Agent setup kit',
    description:
      'AGENTS.md template, finish-pass prompt and pre-push gate. free.',
  },
  sponsor: {
    title: 'Sponsor',
    description: 'support my open source work through github sponsors.',
  },
  frames: {
    title: 'Frames',
    description: 'photos i capture. full quality, no recompression.',
  },
  'wrap-2026': {
    title: '2026 x wrap',
    description: 'my year on x, in ten cards.',
  },
};

for (const post of blogPosts) {
  const slug = ['writing', post.id.replace(/\.mdx$/, '')].join('/');
  pages[slug] = {
    title: post.data.title,
    description: post.data.description || signature,
  };
}

for (const post of projectPosts) {
  const slug = ['projects', post.id.replace(/\.mdx$/, '')].join('/');
  pages[slug] = {
    title: post.data.title,
    description: post.data.description || signature,
  };
}

pages['learn/javascript'] = {
  title: 'Learn JavaScript',
  description:
    'An interactive guide: runnable examples, 7 chapters, one idea at a time.',
};
for (const lesson of lessons) {
  pages[`learn/javascript/${lesson.slug}`] = {
    title: `${lesson.number} ${lesson.title}`,
    description: `JS Recap · Chapter ${lesson.chapterNumber}: ${lesson.chapter.title}`,
  };
}

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getImageOptions: (_path, page) => ({
    format: 'WEBP',
    quality: 90,
    title: page.title,
    description: page.description,
    // Night sky, pixel moon, ridges, rounded frame and footer are baked into the background (same
    // seeded scene as the site's hero); the logo is the pixel moon with the wordmark.
    bgImage: { path: './src/pages/og/_images/background.png', fit: 'cover' },
    padding: 80,
    logo: {
      path: './src/pages/og/_images/logo.png',
      size: [176],
    },
    font: {
      title: {
        color: [250, 250, 250],
        size: 60,
        families: ['Geist'],
        weight: 'Medium',
        lineHeight: 1.1,
      },
      description: {
        color: [176, 184, 206],
        size: 24,
        families: ['Geist Mono'],
        weight: 'Normal',
        lineHeight: 1.4,
      },
    },
    fonts: [
      './src/pages/og/_fonts/geist-400.ttf',
      './src/pages/og/_fonts/geist-500.ttf',
      './src/pages/og/_fonts/geist-mono-400.ttf',
    ],
  }),
});
