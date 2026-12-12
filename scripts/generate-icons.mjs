/**
 * Generates PNG icons from the SVG favicon for PWA + Capacitor
 * Run: node scripts/generate-icons.mjs
 */
import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// Read the SVG
const svgPath = join(root, 'public', 'favicon.svg');
const svgBuffer = readFileSync(svgPath);

const sizes = [
  // PWA
  { size: 192,  file: 'public/icon-192.png' },
  { size: 512,  file: 'public/icon-512.png' },
  // Apple touch icon
  { size: 180,  file: 'public/apple-touch-icon.png' },
  // Capacitor Android adaptive icon (108dp + 18dp padding each side = 432px safe zone)
  { size: 432,  file: 'public/icon-android.png' },
  // Favicon ICO-compatible
  { size: 64,   file: 'public/favicon-64.png' },
  { size: 32,   file: 'public/favicon-32.png' },
];

for (const { size, file } of sizes) {
  const outPath = join(root, file);
  await sharp(svgBuffer)
    .resize(size, size)
    .png()
    .toFile(outPath);
  console.log(`✓ ${file} (${size}×${size})`);
}

console.log('\nAll icons generated successfully!');
