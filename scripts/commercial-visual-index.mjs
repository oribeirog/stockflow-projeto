import { readdirSync, existsSync, writeFileSync } from 'node:fs';
const root = '.cache/commercial';
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const beforeFiles = readdirSync(`${root}/before/light/after/local`).filter((f) =>
  f.endsWith('.png'),
);
const afterFiles = readdirSync('.cache/themes/light/after/local').filter((f) => f.endsWith('.png'));
const files = [...new Set([...beforeFiles, ...afterFiles])].sort();
function figure(file, theme, before) {
  const path = before
    ? `before/${theme}/after/local/${file}`
    : `../themes/${theme}/after/local/${file}`;
  return `<figure><figcaption>${before ? 'Antes' : 'Depois'}</figcaption>${existsSync(`${root}/${path}`) ? `<a href="${escape(path)}"><img loading="lazy" alt="${before ? 'Antes' : 'Depois'} ${theme} ${escape(file)}" src="${escape(path)}"></a>` : 'Recorte não capturado nesta versão.'}</figure>`;
}
const sections = files.map(
  (file) =>
    `<section><h2>${escape(file)}</h2>${['light', 'dark'].map((theme) => `<h3>${theme === 'light' ? 'Claro — padrão' : 'Escuro — opcional'}</h3><div class="pair">${figure(file, theme, true)}${figure(file, theme, false)}</div>`).join('')}</section>`,
);
writeFileSync(
  `${root}/index.html`,
  `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MNR Gestão — refinamento comercial</title><style>body{font:14px/1.5 'Segoe UI',sans-serif;margin:24px;color:#18253b;background:#f4f7fc}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}figure{margin:0;min-width:0}img{max-width:100%;border:1px solid #77869b}section{margin:40px 0}figcaption{margin:8px 0;font-weight:600}a{color:#175fce}@media(max-width:800px){.pair{grid-template-columns:1fr}}</style><h1>Refinamento comercial — antes e depois</h1><p>Referência estética aprovada pelo proprietário. Dados fictícios e perfis isolados; resolução e zoom no nome. Recortes novos estão identificados sem inventar uma captura anterior.</p><p>Auditorias completas nos diretórios ../themes/{light,dark}/after/{local,http,package}.</p>${sections.join('')}</html>`,
);
console.log(
  'COMMERCIAL_COMPARISON_OK',
  JSON.stringify({ before: beforeFiles.length, after: afterFiles.length, sections: files.length }),
);
