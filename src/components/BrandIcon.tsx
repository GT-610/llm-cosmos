import { useId, useMemo } from 'react';
import type { CSSProperties } from 'react';
import type { Brand } from '../data/nodes';
import openaiRaw from '../assets/brands/openai.svg?raw';
import grokRaw from '../assets/brands/grok.svg?raw';
import claudeRaw from '../assets/brands/claude.svg?raw';
import deepseekRaw from '../assets/brands/deepseek.svg?raw';
import geminiRaw from '../assets/brands/gemini.svg?raw';
import qwenRaw from '../assets/brands/qwen.svg?raw';

const RAW: Record<Brand, string> = {
  openai: openaiRaw,
  grok: grokRaw,
  claude: claudeRaw,
  deepseek: deepseekRaw,
  gemini: geminiRaw,
  qwen: qwenRaw,
};

/** The Lobe icons ship an outer <svg> + <title>. Inline only the artwork. */
function glyphInner(brand: Brand, uid: string): string {
  const raw = RAW[brand];
  const inner = raw
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<title>[\s\S]*?<\/title>/g, '');
  if (brand === 'gemini') {
    // Gradient ids are shared between instances: make every copy unique.
    return inner.replaceAll('lobe-icons-gemini-', `lobe-g-${uid}-`);
  }
  if (brand === 'qwen') {
    // Let the theme brighten the mark on a dark sky (kept royal blue on paper).
    return inner.replaceAll('fill="#082dff"', 'fill="currentColor"');
  }
  return inner;
}

interface BrandIconProps {
  brand: Brand;
  size?: number;
  /** Position (SVG user units) when nested inside an <svg>. */
  x?: number;
  y?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Brand marks from @lobehub/icons-static-svg (MIT, © LobeHub).
 * Rendered as an inline <svg>, so it also nests inside the orbit <svg>.
 */
export function BrandIcon({ brand, size = 24, x, y, className, style }: BrandIconProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const inner = useMemo(() => glyphInner(brand, uid), [brand, uid]);
  return (
    <svg
      className={`brand-svg brand-svg--${brand}${className ? ` ${className}` : ''}`}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      x={x}
      y={y}
      style={style}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}

export const BRAND_LABEL: Record<Brand, string> = {
  openai: 'OpenAI',
  claude: 'Claude',
  gemini: 'Gemini',
  deepseek: 'DeepSeek',
  qwen: 'Qwen',
  grok: 'Grok',
};
