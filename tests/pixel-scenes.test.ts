import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import {
  lakeColors,
  lakeScene,
  sceneSvg,
  skyColors,
  skyScene,
} from '../src/lib/pixel-scenes';

const scenes = {
  'sky, day': skyScene(skyColors.day),
  'sky, night': skyScene(skyColors.night),
  'lake, day': lakeScene(lakeColors.day),
  'lake, night': lakeScene(lakeColors.night),
};

describe('sceneSvg', () => {
  it.each(Object.entries(scenes))(
    'fills a 1500x500 image with the %s scene',
    async (_, scene) => {
      const image = sharp(Buffer.from(sceneSvg(scene, 1500, 500)));
      const { data, info } = await image
        .raw()
        .toBuffer({ resolveWithObject: true });
      expect(info).toMatchObject({ width: 1500, height: 500, channels: 4 });
      const opaque = data.every((value, i) => i % 4 !== 3 || value === 255);
      expect(opaque).toBe(true);
    },
  );
});
