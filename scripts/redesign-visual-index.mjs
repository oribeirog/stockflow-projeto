import { readdirSync, existsSync, writeFileSync } from 'node:fs';

const root = '.cache/redesign';
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png')) : []);
const before = list(`${root}/before/light/local`);
const after = list('.cache/themes/light/after/local');
const files = [...new Set([...before, ...after])].sort();
function figure(file, theme, original) {
  const relative = original
    ? `before/${theme}/local/${file}`
    : `../themes/${theme}/after/local/${file}`;
  return `<figure><figcaption>${original ? 'Antes' : 'Depois'}</figcaption>${existsSync(`${root}/${relative}`) ? `<a href="${escape(relative)}"><img loading="lazy" alt="${original ? 'Antes' : 'Depois'} ${theme} ${escape(file)}" src="${escape(relative)}"></a>` : '<p>Este recorte não existia na captura anterior; nenhuma imagem anterior foi inventada.</p>'}</figure>`;
}
const sections = files.map(
  (file) =>
    `<section><h2>${escape(file)}</h2>${['light', 'dark'].map((theme) => `<h3>${theme === 'light' ? 'Claro — padrão' : 'Escuro — opcional'}</h3><div class="pair">${figure(file, theme, true)}${figure(file, theme, false)}</div>`).join('')}</section>`,
);
sections.unshift(
  `<section><h2>Referência e composição implementada</h2><p>Referência 1672×941 e aplicativo 1600×900/100%. Conteúdo comercial real de teste; os KPIs e comandos fictícios da referência não foram inventados.</p><div class="pair"><figure><figcaption>Direção aprovada</figcaption><img alt="Referência fornecida pelo proprietário" src="reference.png"></figure><figure><figcaption>MNR Gestão — Financeiro, Claro</figcaption><a href="../themes/light/after/local/financeiro-1600x900-z1.png"><img alt="Financeiro implementado no aplicativo real" src="../themes/light/after/local/financeiro-1600x900-z1.png"></a></figure></div></section>`,
);
writeFileSync(
  `${root}/index.html`,
  `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MNR Gestão — redesign completo</title><style>body{font:15px/1.5 'Segoe UI',sans-serif;margin:24px;color:#18253b;background:#f4f7fc}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}figure{margin:0;min-width:0}img{max-width:100%;border:1px solid #b6c5dd;border-radius:8px}section{margin:40px 0}figcaption{margin:8px 0;font-weight:600}a{color:#0961db}nav{display:flex;gap:20px;flex-wrap:wrap}@media(max-width:800px){.pair{grid-template-columns:1fr}}</style><h1>Redesign completo — comparação visual</h1><p>Perfis isolados, dados fictícios. Resolução e zoom constam nos nomes dos arquivos. A referência orienta a composição; seus números e funcionalidades fictícios não foram implementados.</p><details><summary>Referência aprovada pelo proprietário</summary><img alt="Referência Financeiro fornecida pelo proprietário" src="reference.png"></details><nav>${['light', 'dark'].flatMap((theme) => ['local', 'http', 'package'].map((env) => `<a href="../themes/${theme}/after/${env}/index.json">Auditoria ${theme} / ${env}</a>`)).join('')}</nav>${sections.join('')}</html>`,
);
console.log(
  'REDESIGN_COMPARISON_OK',
  JSON.stringify({ before: before.length, after: after.length, sections: files.length }),
);
