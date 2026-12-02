import { readdirSync, existsSync, writeFileSync } from 'node:fs';
const root = '.cache/themes';
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const files = readdirSync(`${root}/light/after/local`).filter((f) => f.endsWith('.png'));
const entries = files.map(
  (file) =>
    `<section><h2>${escape(file)}</h2><div class="pair">${['light', 'dark']
      .map((theme) => {
        const path = `${theme}/after/local/${file}`;
        if (!existsSync(`${root}/${path}`)) throw new Error('Missing comparison: ' + path);
        return `<figure><figcaption>${theme === 'light' ? 'Claro — padrão' : 'Escuro — opcional'}</figcaption><a href="${escape(path)}"><img loading="lazy" alt="${theme}: ${escape(file)}" src="${escape(path)}"></a></figure>`;
      })
      .join('')}</div></section>`,
);
writeFileSync(
  `${root}/index.html`,
  `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MNR Gestão — temas</title><style>body{font:14px/1.5 'Segoe UI',sans-serif;margin:24px;color:#18253b;background:#f3f6fb}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}figure{margin:0;min-width:0}img{max-width:100%;border:1px solid #77869b}section{margin:32px 0}figcaption{margin:8px 0;font-weight:600}a{color:#175fce}@media(max-width:800px){.pair{grid-template-columns:1fr}}</style><h1>MNR Gestão — Claro e Escuro</h1><p>Perfis isolados e dados fictícios. Resolução e zoom constam no nome. Clique para ampliar.</p>${entries.join('')}</html>`,
);
console.log('THEME_COMPARISON_OK', entries.length);
