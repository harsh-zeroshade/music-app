/**
 * Generates and copies all required Android icon sizes
 * from the master favicon SVG into the Android res folders.
 * Run: node scripts/copy-android-icons.mjs
 */
import sharp from 'sharp';
import { readFileSync, copyFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root      = join(__dirname, '..');
const svgBuffer = readFileSync(join(root, 'public', 'favicon.svg'));
const resDir    = join(root, 'android', 'app', 'src', 'main', 'res');

// Android mipmap sizes for launcher icons
const MIPMAP_SIZES = [
  { dir: 'mipmap-mdpi',    size: 48  },
  { dir: 'mipmap-hdpi',    size: 72  },
  { dir: 'mipmap-xhdpi',   size: 96  },
  { dir: 'mipmap-xxhdpi',  size: 144 },
  { dir: 'mipmap-xxxhdpi', size: 192 },
];

for (const { dir, size } of MIPMAP_SIZES) {
  const outDir = join(resDir, dir);
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

  // ic_launcher.png
  await sharp(svgBuffer).resize(size, size).png().toFile(join(outDir, 'ic_launcher.png'));
  // ic_launcher_round.png
  await sharp(svgBuffer).resize(size, size).png().toFile(join(outDir, 'ic_launcher_round.png'));
  // ic_launcher_foreground.png (adaptive icon foreground — padded)
  const paddedSize = Math.round(size * 1.5);
  await sharp(svgBuffer)
    .resize(size, size)
    .extend({ top: Math.round(size*0.25), bottom: Math.round(size*0.25), left: Math.round(size*0.25), right: Math.round(size*0.25), background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .resize(paddedSize, paddedSize)
    .png()
    .toFile(join(outDir, 'ic_launcher_foreground.png'));

  console.log(`✓ ${dir} (${size}px)`);
}

// Adaptive icon background colour XML (anydpi-v26)
const adaptiveBg = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/ic_launcher_background"/>
  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>`;

const adaptiveDir = join(resDir, 'mipmap-anydpi-v26');
if (!existsSync(adaptiveDir)) mkdirSync(adaptiveDir, { recursive: true });

import { writeFileSync } from 'fs';
writeFileSync(join(adaptiveDir, 'ic_launcher.xml'), adaptiveBg);
writeFileSync(join(adaptiveDir, 'ic_launcher_round.xml'), adaptiveBg);

// Background colour in values/colors.xml
const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#CF0F47</color>
    <color name="colorPrimary">#CF0F47</color>
    <color name="colorPrimaryDark">#0a0a0a</color>
    <color name="colorAccent">#FF0B55</color>
</resources>`;

writeFileSync(join(resDir, 'values', 'colors.xml'), colorsXml);

console.log('\n✓ Adaptive icon XMLs written');
console.log('✓ colors.xml updated');
console.log('\nAll Android icons generated!');
