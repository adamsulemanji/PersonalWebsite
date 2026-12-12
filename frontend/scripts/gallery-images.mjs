import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// The static export has no image server. Generate only the variants used by
// the collage, leaving the original photos intact for other uses.
const gallery = JSON.parse(await readFile('src/assets/gallery.json', 'utf8'));
for (const width of [480, 840]) {
  const output = path.join('build', 'gallery', String(width));
  await mkdir(output, { recursive: true });
  for (const { src } of gallery) {
    await sharp(path.join('public', src))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(output, path.basename(src)));
  }
}
