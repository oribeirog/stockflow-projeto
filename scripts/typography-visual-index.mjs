import fs from 'node:fs';
const root = '.cache/typography';
const pages = [
  'financeiro-resultados',
  'produtos',
  'produtos-resultados',
  'estoque',
  'estoque-resultados',
  'vendas',
  'compras',
  'clientes',
  'fornecedores',
  'produto-editor',
  'dashboard-indicadores',
  'configuracoes',
  'restauracao-dialog',
];
function figure(file, theme, before) {
  const relative = before ? `before/${theme}/${file}` : `after/${theme}/local/${file}`;
  return `<figure><figcaption>${before ? 'Antes deste complemento' : 'Depois'}</figcaption>${fs.existsSync(`${root}/${relative}`) ? `<a href="${relative}"><img loading="lazy" alt="${theme} ${file}" src="${relative}"></a>` : '<p>Este recorte não foi capturado antes; nenhuma captura foi fabricada.</p>'}</figure>`;
}
const content = pages
  .map(
    (page) =>
      `<section><h2>${page}</h2>${['light', 'dark'].map((theme) => `<h3>${theme === 'light' ? 'Claro' : 'Escuro'} — 1366×768 / 100%</h3><div class="pair">${figure(`${page}-1366x768-z1.png`, theme, true)}${figure(`${page}-1366x768-z1.png`, theme, false)}</div><h3>125% — resultado</h3>${figure(`${page}-1366x768-z1.25.png`, theme, false)}`).join('')}</section>`,
  )
  .join('');
fs.writeFileSync(
  `${root}/index.html`,
  `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>MNR Gestão — tipografia</title><style>body{font:15px/1.5 'Segoe UI',sans-serif;margin:24px;background:#f4f7fc;color:#14233b}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}figure{margin:0}img{max-width:100%;border:1px solid #b7c6da}section{margin:40px 0}figcaption{font-weight:600;margin:8px 0}@media(max-width:800px){.pair{grid-template-columns:1fr}}</style><h1>Tipografia e legibilidade — comparação</h1><p>Imagens reais em perfis isolados. Os recortes novos estão identificados. A referência aprovada está disponível abaixo; dados e ações fictícios não foram reproduzidos.</p><details><summary>Referência visual</summary><img src="../redesign/reference.png" alt="Referência fornecida pelo proprietário"></details>${content}</html>`,
);
console.log('TYPOGRAPHY_COMPARISON_OK', pages.length);
