// Product cut-outs (backgrounds removed once from the client's photos, kept in assets/cutouts/)
// → uniform transparent WebP "packshots" + a group composition for the hero + a transparent logo.
// Run: npm run cutouts
import sharp from "sharp";

const OUT = "public/img/";
const W = 1000, H = 1100, FLOOR = 50;
// bucket body height in the packshot; the pump bucket is taller because of the pump
const heights = { "bucket-orange-pump": 1000 };

async function trimmed(name) {
  return sharp(`assets/cutouts/${name}.png`).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
}

async function packshot(name) {
  const { data } = await trimmed(name);
  const target = heights[name] ?? 820;
  const body = await sharp(data).resize({ height: target, width: W - 80, fit: "inside" }).toBuffer({ resolveWithObject: true });
  const left = Math.round((W - body.info.width) / 2), top = H - FLOOR - body.info.height;
  await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: body.data, left, top }]).webp({ quality: 86, alphaQuality: 90 }).toFile(`${OUT}p-${name}.webp`);
}

const names = ["bucket-pink", "bucket-lavender", "bucket-sky", "bucket-orange", "bucket-orange-pump", "bucket-green-bluelid", "bucket-green"];
for (const n of names) await packshot(n);

// Hero group: real products, arranged, nothing altered. Back row smaller and higher.
const GW = 1800, GH = 1420, DY = 170;
const layout = [
  ["bucket-green", 560, 330, 230],
  ["bucket-orange-pump", 690, 640, 40],
  ["bucket-lavender", 560, 1080, 250],
  ["bucket-pink", 640, 140, 560],
  ["bucket-sky", 640, 600, 600],
  ["bucket-green-bluelid", 640, 1080, 560],
];
const layers = [];
for (const [n, h, x, y] of layout) {
  const { data } = await trimmed(n);
  const r = await sharp(data).resize({ height: n === "bucket-orange-pump" ? Math.round(h * 1.2) : h }).toBuffer({ resolveWithObject: true });
  layers.push({ input: r.data, left: x, top: DY + y + (n === "bucket-orange-pump" ? -Math.round(h * 0.2) : 0) });
}
await sharp({ create: { width: GW, height: GH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite(layers).trim({ threshold: 1 }).webp({ quality: 86, alphaQuality: 90 }).toFile(`${OUT}hero-group.webp`);

// Logo: make only the paper around it transparent. Every white part of the logo itself (letters, the ring
// between the two purple outlines) stays white, so the approved logo reads the same on a dark footer.
// The outside is the white that touches the edges once the logo silhouette is grown by a few pixels,
// which closes the thin gaps where the inner white would otherwise leak out.
const { data, info } = await sharp("logo.jpeg").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const ink = Buffer.alloc(w * h);
for (let i = 0; i < w * h; i++) ink[i] = data[i * 4] > 232 && data[i * 4 + 1] > 232 && data[i * 4 + 2] > 232 ? 0 : 255;
// the JPEG has a few stray marks in its corners, nowhere near the logo: ignore a 12px border
for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; if (x < 12 || y < 12 || x >= w - 12 || y >= h - 12) ink[i] = 0; }
const grown = await sharp(ink, { raw: { width: w, height: h, channels: 1 } }).blur(5).threshold(12).extractChannel(0).raw().toBuffer();
const outside = Buffer.alloc(w * h, 255), stack = [];
for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
while (stack.length) {
  const i = stack.pop();
  if (!outside[i] || grown[i]) continue;
  outside[i] = 0;
  const x = i % w, y = (i / w) | 0;
  if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1);
  if (y > 0) stack.push(i - w); if (y < h - 1) stack.push(i + w);
}
// soften the cut edge by a pixel so it does not stair-step
const alpha = await sharp(outside, { raw: { width: w, height: h, channels: 1 } }).blur(1).extractChannel(0).raw().toBuffer();
for (let i = 0; i < w * h; i++) data[i * 4 + 3] = alpha[i];
const logo = sharp(data, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 });
await logo.clone().resize({ width: 800 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}logo-cutout.webp`);
await logo.clone().png().toFile(`${OUT}logo-cutout.png`);
console.log("cutouts done");
