// Saves a pixel scene from the site as a PNG, for a social header or a cover.
// Run: bun run scripts/scene.ts <sky|lake> <day|night> <width>x<height> <file.png>
import sharp from 'sharp';
import {
  lakeColors,
  lakeScene,
  sceneSvg,
  skyColors,
  skyScene,
} from '../src/lib/pixel-scenes';

const scenes = {
  'sky day': skyScene(skyColors.day),
  'sky night': skyScene(skyColors.night),
  'lake day': lakeScene(lakeColors.day),
  'lake night': lakeScene(lakeColors.night),
};

const [name, theme, size, file] = process.argv.slice(2);
const scene = scenes[`${name} ${theme}` as keyof typeof scenes];
const [, width, height] = /^(\d+)x(\d+)$/.exec(size ?? '') ?? [];
if (!scene || !width || !file) {
  console.error(
    'usage: scene.ts <sky|lake> <day|night> <width>x<height> <file.png>',
  );
  process.exit(1);
}

await sharp(Buffer.from(sceneSvg(scene, Number(width), Number(height))))
  .png()
  .toFile(file);
