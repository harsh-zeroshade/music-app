/**
 * Extract dominant colors from album artwork for dynamic theming
 */

export interface ColorPalette {
  primary: string;    // Dominant color
  accent: string;     // Secondary accent
  background: string; // Dark bg color
  text: string;       // Readable text color (light/dark based on bg)
}

/**
 * Extract dominant color from an image URL using canvas
 */
export async function extractColors(imageUrl: string): Promise<ColorPalette> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context failed');

        // Use small size for performance
        canvas.width = 100;
        canvas.height = 100;
        ctx.drawImage(img, 0, 0, 100, 100);

        const imageData = ctx.getImageData(0, 0, 100, 100);
        const pixels = imageData.data;

        // Color frequency map
        const colorMap = new Map<string, number>();
        
        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];
          const a = pixels[i + 3];

          // Skip transparent or very dark/light pixels
          if (a < 128 || (r + g + b) < 60 || (r + g + b) > 700) continue;

          // Quantize to reduce color space
          const qr = Math.round(r / 32) * 32;
          const qg = Math.round(g / 32) * 32;
          const qb = Math.round(b / 32) * 32;
          const key = `${qr},${qg},${qb}`;

          colorMap.set(key, (colorMap.get(key) || 0) + 1);
        }

        // Sort by frequency
        const sorted = Array.from(colorMap.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([color]) => color.split(',').map(Number));

        if (sorted.length === 0) {
          // Fallback to hot pink
          resolve({
            primary: '#CF0F47',
            accent: '#FF0B55',
            background: '#1a0a0f',
            text: '#ffffff',
          });
          return;
        }

        const [r1, g1, b1] = sorted[0];
        const primary = rgbToHex(r1, g1, b1);

        // Find accent color (sufficiently different from primary)
        let accent = primary;
        for (const [r, g, b] of sorted.slice(1, 10)) {
          const dist = colorDistance([r1, g1, b1], [r, g, b]);
          if (dist > 100) {
            accent = rgbToHex(r, g, b);
            break;
          }
        }

        // Generate dark background based on primary
        const bgColor = darken([r1, g1, b1], 0.15);
        const background = rgbToHex(...bgColor);

        // Auto text color based on background luminance
        const textColor = getLuminance(bgColor) > 0.5 ? '#000000' : '#ffffff';

        resolve({ primary, accent, background, text: textColor });
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => reject(new Error('Image load failed'));
    img.src = imageUrl;
  });
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function colorDistance(c1: number[], c2: number[]): number {
  return Math.sqrt(
    Math.pow(c1[0] - c2[0], 2) +
    Math.pow(c1[1] - c2[1], 2) +
    Math.pow(c1[2] - c2[2], 2)
  );
}

function darken(rgb: number[], factor: number): [number, number, number] {
  return [
    Math.round(rgb[0] * factor),
    Math.round(rgb[1] * factor),
    Math.round(rgb[2] * factor),
  ];
}

function getLuminance(rgb: number[]): number {
  const [r, g, b] = rgb.map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Preset theme palettes for instant switching
 */
export const PRESET_THEMES = {
  hotPink: {
    primary: '#CF0F47',
    accent: '#FF0B55',
    background: '#1a0a0f',
    text: '#ffffff',
    name: 'Hot Pink',
    emoji: '💗',
  },
  neon: {
    primary: '#39ff14',
    accent: '#00ffff',
    background: '#0a0a14',
    text: '#ffffff',
    name: 'Neon',
    emoji: '⚡',
  },
  sunset: {
    primary: '#ff6b35',
    accent: '#f7931e',
    background: '#1a0f0a',
    text: '#ffffff',
    name: 'Sunset',
    emoji: '🌅',
  },
  ocean: {
    primary: '#1ca3ec',
    accent: '#5fcdff',
    background: '#0a1419',
    text: '#ffffff',
    name: 'Ocean',
    emoji: '🌊',
  },
  forest: {
    primary: '#10b981',
    accent: '#34d399',
    background: '#0a140f',
    text: '#ffffff',
    name: 'Forest',
    emoji: '🌲',
  },
  midnight: {
    primary: '#6366f1',
    accent: '#8b5cf6',
    background: '#0f0a1a',
    text: '#ffffff',
    name: 'Midnight',
    emoji: '🌙',
  },
} as const;

export type ThemePreset = keyof typeof PRESET_THEMES;
