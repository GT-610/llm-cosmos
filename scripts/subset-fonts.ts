/**
 * Builds the four tiny WOFF2 subsets committed in src/assets/fonts.
 *
 *   bun run fonts
 *
 * Instead of shipping all of Fontsource's 119 Noto Sans SC chunks (about
 * 900 kB of fonts for this page), we collect every character that actually
 * appears in src/** + index.html, then subset the original variable fonts
 * with HarfBuzz (subset-font). The result is 4 files instead of ~300 and a
 * much smaller CSS bundle (no @font-face wall).
 *
 * Sources are the canonical Google Fonts TTFs (downloaded once into
 * .cache/fonts). Re-run this script whenever UI copy changes noticeably.
 */
import fs from 'node:fs';
import path from 'node:path';
import subsetFont from 'subset-font';

const ROOT = path.resolve(import.meta.dir, '..');
const CACHE = path.join(ROOT, '.cache/fonts');
const OUT = path.join(ROOT, 'src/assets/fonts');

interface FontJob {
  name: string;
  source: string;
  url: string;
  output: string;
}

const JOBS: FontJob[] = [
  {
    name: 'Noto Sans SC (variable, 100–900)',
    source: 'NotoSansSC-VF.ttf',
    url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf',
    output: 'noto-sans-sc-subset.woff2',
  },
  {
    name: 'ZCOOL KuaiLe (400)',
    source: 'ZCOOLKuaiLe-Regular.ttf',
    url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolkuaile/ZCOOLKuaiLe-Regular.ttf',
    output: 'zcool-kuaile-subset.woff2',
  },
  {
    name: 'Space Grotesk (variable, 300–700)',
    source: 'SpaceGrotesk-VF.ttf',
    url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf',
    output: 'space-grotesk-subset.woff2',
  },
  {
    name: 'JetBrains Mono (variable, 100–800)',
    source: 'JetBrainsMono-VF.ttf',
    url: 'https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf',
    output: 'jetbrains-mono-subset.woff2',
  },
];

function collectText(): string {
  const files: string[] = [path.join(ROOT, 'index.html')];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (/\.(tsx?|css|html)$/.test(entry.name)) files.push(p);
    }
  };
  walk(path.join(ROOT, 'src'));

  const chars = new Set<string>();
  for (const f of files) for (const ch of fs.readFileSync(f, 'utf8')) chars.add(ch);
  // Characters that the runtime formats itself (numbers / units / punctuation)
  // and common ASCII are always kept so counters and live readouts never miss.
  for (let c = 0x20; c <= 0x7e; c++) chars.add(String.fromCharCode(c));
  for (const ch of '×·…—–“”‘’「」『』°±⊙') chars.add(ch);
  // Drop control characters; keep the rest.
  return [...chars].filter((c) => c >= ' ').sort().join('');
}

async function ensureSource(job: FontJob): Promise<Buffer> {
  const file = path.join(CACHE, job.source);
  if (!fs.existsSync(file)) {
    console.log(`↓ ${job.source}`);
    const res = await fetch(job.url);
    if (!res.ok) throw new Error(`Failed to download ${job.url}: ${res.status}`);
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return fs.readFileSync(file);
}

const text = collectText();
const cjk = [...text].filter((c) => c.codePointAt(0)! > 0x7f).length;
console.log(`Subsetting ${text.length} characters (${cjk} non-ASCII) into src/assets/fonts/`);
fs.mkdirSync(OUT, { recursive: true });

for (const job of JOBS) {
  const source = await ensureSource(job);
  const started = performance.now();
  const subset = await subsetFont(source, text, { targetFormat: 'woff2' });
  const outFile = path.join(OUT, job.output);
  fs.writeFileSync(outFile, subset);
  const kb = (subset.length / 1024).toFixed(1);
  console.log(`✓ ${job.name}: ${(source.length / 1024 / 1024).toFixed(1)} MB → ${kb} kB (${Math.round(performance.now() - started)} ms)`);
}
