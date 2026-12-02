import { existsSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = '.cache/correcoes-operacionais';
const cases = [
  ['01-dashboard.png', '01-dashboard-rankings-1366x768-z1.png', 'Rankings do Dashboard'],
  ['02-produtos.png', 'produtos-resultados-1366x768-z1.png', 'Marca, categoria, preço e ações'],
  ['03-estoque.png', 'estoque-resultados-1366x768-z1.png', 'Quantidade, custo e saldo'],
  ['04-vendas.png', 'vendas-resultados-1366x768-z1.png', 'Listagem de vendas'],
  ['05-financeiro.png', 'financeiro-resultados-1366x768-z1.png', 'Situação e recebimento'],
  ['06-compras.png', 'compras-resultados-1366x768-z1.png', 'Listagem de compras'],
  ['07-detalhe-venda.png', 'venda-documento-1366x768-z1.png', 'Cabeçalho e ações da venda'],
  ['08-reembolsos.png', 'reembolsos-resultados-1366x768-z1.png', 'Obrigações de reembolso'],
  ['09-clientes-fornecedores.png', '09-clientes-acoes.png', 'Ações de clientes e fornecedores'],
  [
    '10-devolucao.png',
    'devolucao-venda-itens-1366x768-z1.png',
    'Seleção e quantidades da devolução',
  ],
  ['11-pagamentos-venda.png', '11-prazo-com-entrada.png', 'Modalidade e entrada inicial'],
  ['12-itens-venda.png', '12-item-venda-fotografia.png', 'Fotografia e remoção do item'],
];
const modes = ['local', 'http', 'package'];
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const image = (file, label) =>
  existsSync(join(root, file))
    ? `<a href="${file}"><img loading="lazy" src="${file}" alt="${esc(label)}"></a>`
    : '<p>Captura ainda indisponível.</p>';
let html =
  '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>MNR Gestão — correções operacionais</title><style>body{font:15px Segoe UI,sans-serif;background:#f4f7fc;color:#14233b;margin:24px}section{padding:20px;background:white;border:1px solid #ccd7e9;border-radius:12px;margin:20px 0}.comparison{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}img{width:100%;border:1px solid #ccd7e9}h1{font-size:28px}summary{cursor:pointer;padding:12px}a{color:#0961db} @media(max-width:900px){.comparison{grid-template-columns:1fr}}</style><h1>Correções finais — comparação das 12 referências</h1><p>Identidade aprovada preservada. Capturas com dados sintéticos em perfis isolados. Abra as imagens para conferir em tamanho real. A justificativa abaixo do custo permanece obrigatória conforme o domínio.</p>';
for (const [before, after, title] of cases) {
  html += `<section id="caso-${before.slice(0, 2)}"><h2>${title}</h2>`;
  for (const mode of modes) {
    const wide = after.replace('1366x768', '1920x1080');
    const shown = existsSync(join(root, 'light', 'after', mode, wide)) ? wide : after;
    const dimensions = shown.includes('1920x1080') ? '1920×1080' : '1366×768';
    html += `<details ${mode === 'local' ? 'open' : ''}><summary>${mode} · ${dimensions} · zoom 100%</summary><div class="comparison"><div><h3>Problema original</h3><a href="../../referencias-visuais/${before}"><img loading="lazy" src="../../referencias-visuais/${before}" alt="Referência marcada ${before}"></a></div><div><h3>Claro</h3>${image('light/after/' + mode + '/' + shown, title)}</div><div><h3>Escuro</h3>${image('dark/after/' + mode + '/' + shown, title)}</div></div></details>`;
  }
  const extras = before.startsWith('09')
    ? ['09-fornecedores-acoes.png']
    : before.startsWith('11')
      ? [
          '11-pagamento-a-vista.png',
          '11-prazo-sem-entrada.png',
          '11-confirmacao-remover-entrada.png',
        ]
      : before.startsWith('12')
        ? ['12-itens-preenchidos-640x480-z2.png']
        : [];
  if (extras.length) {
    html += '<h3>Variações do cenário</h3><ul>';
    for (const mode of modes)
      for (const theme of ['light', 'dark'])
        for (const file of extras) {
          const relative = `${theme}/after/${mode}/${file}`;
          if (existsSync(join(root, relative)))
            html += `<li><a href="${relative}">${theme} · ${mode} · ${file}</a></li>`;
        }
    html += '</ul>';
  }
  html += '</section>';
}
html += '<h2>Arquivos completos e medições</h2><ul>';
for (const theme of ['light', 'dark'])
  for (const mode of modes) {
    const dir = join(root, theme, 'after', mode);
    if (existsSync(dir))
      for (const f of readdirSync(dir).filter((n) => n.endsWith('.json')))
        html += `<li><a href="${theme}/after/${mode}/${f}">${theme} · ${mode} · ${f}</a></li>`;
  }
html += '</ul></html>';
writeFileSync(join(root, 'index.html'), html);
console.log(join(root, 'index.html'));
