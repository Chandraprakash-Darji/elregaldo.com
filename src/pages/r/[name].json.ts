import { readFileSync } from 'node:fs';
import {
  components,
  registryName,
  type ComponentDoc,
  type Framework,
} from '../../lib/components';
import { siteConfig } from '../../site.config';

export function getStaticPaths() {
  return components.flatMap((c) =>
    (Object.keys(c.frameworks) as Framework[]).map((fw) => ({
      params: { name: registryName(c.slug, fw) },
      props: { c, fw },
    })),
  );
}

export function GET({
  props: { c, fw },
}: {
  props: { c: ComponentDoc; fw: Framework };
}) {
  const item = {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: registryName(c.slug, fw),
    type: 'registry:component',
    title: fw === 'react' ? c.title : `${c.title} (Astro)`,
    description: c.description,
    author: `${siteConfig.author.name} <${siteConfig.url}>`,
    dependencies: c.dependencies,
    files: c.frameworks[fw].files.map((f) => ({
      path: f.path,
      type: 'registry:file',
      target: f.target,
      content: readFileSync(f.path, 'utf8'),
    })),
  };
  return new Response(JSON.stringify(item, null, 2));
}
