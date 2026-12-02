import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const root = '.cache/visual';
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const files = readdirSync(`${root}/before/local`).filter((f) => f.endsWith('.png'));
const entries = files.map((file) => {
  const after = `after/local/${file}`;
  return `<section><h2>${escape(file)}</h2><div class="compare"><figure><figcaption>Antes — HEAD 3799365</figcaption><a href="before/local/${escape(file)}"><img loading="lazy" alt="Antes: ${escape(file)}" src="before/local/${escape(file)}"></a></figure><figure><figcaption>Depois — revisão visual</figcaption>${existsSync(`${root}/${after}`) ? `<a href="${escape(after)}"><img loading="lazy" alt="Depois: ${escape(file)}" src="${escape(after)}"></a>` : 'Captura não disponível nesta dimensão.'}</figure></div></section>`;
});
const audits = ['local', 'http', 'package']
  .filter((mode) => existsSync(`${root}/after/${mode}/index.json`))
  .map((mode) => {
    const audit = JSON.parse(readFileSync(`${root}/after/${mode}/index.json`, 'utf8'));
    return `<li><a href="after/${mode}/index.json">${mode}: ${audit.records.length} combinações de página/resolução/zoom</a></li>`;
  });
writeFileSync(
  `${root}/index.html`,
  `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MNR Gestão — antes e depois</title><style>body{font:14px/1.5 'Segoe UI',sans-serif;background:#0d1420;color:#f2f5fb;margin:24px}h1{font-size:26px}h2{font-size:18px}.compare{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0;min-width:0}img{max-width:100%;height:auto;border:1px solid #71829c}a{color:#8fc1ff}section{margin:32px 0}figcaption{margin:8px 0}@media(max-width:800px){.compare{grid-template-columns:1fr}}</style><h1>Pré-5.2 C — comparação visual</h1><p>Dados fictícios, perfis isolados. O nome de cada captura informa resolução física e zoom; clique para tamanho completo. Não é homologação WCAG ou de Windows 11.</p><ul>${audits.join('')}</ul>${entries.join('')}</html>`,
);
console.log('VISUAL_INDEX_OK', entries.length);
