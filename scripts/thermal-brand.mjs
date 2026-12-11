// Deterministic monochrome derivative. No font substitution or hand-drawn arcs.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { format } from 'prettier';
const source = 'src/assets/brand/menarss-logo.png';
const original = readFileSync(source);
const { data, info } = await sharp(original)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const { width, height } = info;
function contours(test) {
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) mask[i] = Number(test(data.subarray(i * 4, i * 4 + 4)));
  const kept = new Uint8Array(mask.length),
    components = [];
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    const pixels = [i];
    mask[i] = 0;
    for (let k = 0; k < pixels.length; k++) {
      const n = pixels[k],
        x = n % width;
      for (const next of [x ? n - 1 : -1, x < width - 1 ? n + 1 : -1, n - width, n + width]) {
        if (next >= 0 && next < mask.length && mask[next]) {
          mask[next] = 0;
          pixels.push(next);
        }
      }
    }
    // Remove isolated raster fringe, keeping the original connected glyphs/arcs.
    if (pixels.length >= 300) {
      components.push(pixels.length);
      for (const n of pixels) kept[n] = 1;
    }
  }
  const box = [width, height, 0, 0],
    runs = [];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (!kept[y * width + x]) continue;
      const start = x;
      while (x + 1 < width && kept[y * width + x + 1]) x++;
      box[0] = Math.min(box[0], start);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x + 1);
      box[3] = Math.max(box[3], y + 1);
      runs.push(`M${start},${y}h${x - start + 1}v1h-${x - start + 1}z`);
    }
  return { box, components, path: runs.join('') };
}
const arcs = contours(([r, , b, a]) => a > 192 && b > r + 40 && b > 80);
const word = contours(([r, g, b, a]) => a > 192 && Math.min(r, g, b) > 230);
const arcScale = 200 / (arcs.box[3] - arcs.box[1]);
const wordScale = 125 / (word.box[3] - word.box[1]);
const arcWidth = (arcs.box[2] - arcs.box[0]) * arcScale;
const wordWidth = (word.box[2] - word.box[0]) * wordScale;
const total = arcWidth + 30 + wordWidth;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total.toFixed(3)} 200" role="img" aria-label="MENARSS"><g fill="#000"><g transform="scale(${arcScale}) translate(-${arcs.box[0]} -${arcs.box[1]})"><path d="${arcs.path}"/></g><g transform="translate(${arcWidth + 30} 37.5) scale(${wordScale}) translate(-${word.box[0]} -${word.box[1]})"><path d="${word.path}"/></g></g></svg>\n`;
writeFileSync('src/assets/brand/menarss-thermal.svg', svg);
writeFileSync(
  'src/assets/brand/menarss-thermal-source.json',
  await format(
    JSON.stringify(
      {
        source,
        sha256: createHash('sha256').update(original).digest('hex'),
        method:
          'RGBA threshold; connected components >=300 pixels; exact horizontal pixel runs; uniform transforms; original word contours',
        arcs: { box: arcs.box, components: arcs.components },
        word: { box: word.box, components: word.components },
      },
      null,
      2,
    ),
    { parser: 'json', printWidth: 100 },
  ),
);
console.log({ arcs: arcs.components, word: word.components, bytes: svg.length });
