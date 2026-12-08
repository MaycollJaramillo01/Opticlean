// Turns the client's WhatsApp photos into web images in public/img.
// Run: npm run images. Crops are fractions of the source (x, y, w, h), so they survive re-exports.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = "assets/img/WhatsApp Image 2026-12-03 at ";
const OUT = "public/img/";
mkdirSync(OUT, { recursive: true });

// [output name, source suffix, crop fractions or null, max width]
const jobs = [
  ["bucket-pink", "11.17.18 AM.jpeg", null, 1200],
  ["bucket-lavender", "11.17.17 AM.jpeg", null, 1200],
  ["bucket-sky", "11.17.19 AM.jpeg", null, 1200],
  ["bucket-orange", "11.17.19 AM (1).jpeg", null, 1200],
  ["bucket-orange-pump", "11.17.16 AM.jpeg", null, 1200],
  ["bucket-green-bluelid", "11.17.20 AM.jpeg", null, 1200],
  ["bucket-green", "11.17.20 AM (1).jpeg", null, 1200],
  // WhatsApp screenshot: drop the black bars and the viewer UI
  ["pumps-box", "11.17.12 AM.jpeg", [0, 0.272, 1, 0.457], 1200],
  // bucket wall on the sidewalk, person at the far left cropped out
  ["bucket-wall", "11.17.15 AM.jpeg", [0.06, 0.415, 0.92, 0.40], 2000],
  ["pallets-warehouse", "11.17.13 AM (1).jpeg", null, 1600],
  ["pallets-yard", "11.17.12 AM (2).jpeg", null, 1600],
  ["van-load", "11.17.13 AM.jpeg", null, 1200],
];

for (const [name, file, crop, width] of jobs) {
  let img = sharp(SRC + file).rotate();
  if (crop) {
    const { width: w, height: h } = await img.metadata();
    img = img.extract({
      left: Math.round(crop[0] * w), top: Math.round(crop[1] * h),
      width: Math.round(crop[2] * w), height: Math.round(crop[3] * h),
    });
  }
  const info = await img.resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(OUT + name + ".webp");
  console.log(name, info.width + "x" + info.height, Math.round(info.size / 1024) + "KB");
}

// Logo: keep a clean PNG for OG/schema and a WebP for the header
await sharp("logo.jpeg").png().toFile(OUT + "logo.png");
await sharp("logo.jpeg").resize({ width: 640 }).webp({ quality: 90 }).toFile(OUT + "logo.webp");
const { dominant } = await sharp("logo.jpeg").stats();
console.log("logo dominant", dominant);

// Square app icon: the wordmark O (a slanted oval ring) and the magenta dot, on the plum of the pill
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#5a085a"/><g transform="rotate(-18 236 286)"><ellipse cx="236" cy="286" rx="150" ry="170" fill="#fff"/><ellipse cx="236" cy="286" rx="62" ry="86" fill="#5a085a"/></g><circle cx="420" cy="104" r="46" fill="#fa0b8a"/></svg>`;
await sharp(Buffer.from(icon)).png().toFile("app/icon.png");

// Poster for the trailer clip (public/video/opticlean.mp4, 480x864, 7 s). Frame grabbed at 2 s, player bar cropped off.
import { existsSync } from "node:fs";
const FRAME = "assets/video-poster-frame.jpg";
if (existsSync(FRAME)) await sharp(FRAME).extract({ left: 0, top: 0, width: 480, height: 790 }).webp({ quality: 80 }).toFile(OUT + "trailer-poster.webp");
