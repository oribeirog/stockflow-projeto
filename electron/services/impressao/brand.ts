import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Owned, bundled geometry only. Inline SVG needs no image URL or CSP exception.
// Missing/corrupt artwork must never prevent reading/printing commercial text.
export function thermalBrand(): string {
  try {
    const svg = readFileSync(
      join(__dirname, '../../../renderer/browser/assets/brand/menarss-thermal.svg'),
      'utf8',
    );
    if (
      svg.length > 131072 ||
      !svg.startsWith('<svg ') ||
      !svg.trimEnd().endsWith('</svg>') ||
      /<(?!\/?(?:svg|g|path)\b)/i.test(svg) ||
      /(?:\bon\w+\s*=|href|url\(|<script|<style|<!|<\?)/i.test(svg) ||
      !svg.includes('fill="#000"')
    )
      return '';
    return svg.trim();
  } catch {
    return '';
  }
}
