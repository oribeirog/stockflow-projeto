# Pré-5.2 C — Produtos e identidade MENARSS

## Escopo e preservação

Nome comercial: **MENARSS**. Subtítulo: **Gestão Comercial**.
HEAD inicial `3799365`. Trabalho local anterior preservado, sem commit, push,
reset ou descarte. Os componentes aprovados de Estoque e Nova Venda não foram
alterados nesta execução; seus hashes anteriores foram registrados para conferência.

## Produtos

Produto permanece à esquerda, com foto, nome e SKU. Marca e Categoria usam
semibold e centralização em cabeçalhos/células. Unidade, Preço, Situação e o
grupo de Ações também ficam centrais; as ações mantêm centralização vertical.
`colgroup` e padding simétrico coordenam as sete faixas. O preço não utiliza
mais `numeric`/`col-money` nesta tabela. As demais tabelas não mudaram.
Tabelas largas mantêm rolagem local em janelas menores.

## Sidebar e nome público

A sidebar azul-marinho usa a logo horizontal sem repetir MENARSS como texto.
O subtítulo aparece abaixo. O modo recolhido usa o ícone compacto; a navegação
e os dois temas foram preservados. Assets são locais, sem fontes ou serviços remotos.

O novo nome foi aplicado a títulos de rotas/janelas, `app.setName`, metadados
públicos do pacote, diálogos e novas exportações Excel/PDF/modelos de catálogo.
O executável de teste passa a ser `MENARSS.exe`. Arquivos históricos não foram
reescritos. O contrato `MNR-CATALOGO-V1` permanece igual.

## Logo e ícones

O PNG oficial possui alfa real, com valores 0–255; não foi pintado um fundo
preto. A cópia distribuída em `src/assets/brand/menarss-logo.png` mantém o
desenho original. Há resíduos de recorte perceptíveis em ampliação da fonte.
As reconstruções tentadas pelo editor de imagens não preservaram o resultado
com qualidade suficiente e não foram usadas na aplicação. A preferência sobre
limpeza local determinística foi solicitada; essa limpeza permanece pendente.

O ícone compacto foi derivado da identidade: M branco, dois arcos azuis e
quadrado azul-marinho, com transparência fora da silhueta. Não é o logo horizontal
reduzido. Arquivos criados:

- `src/assets/brand/menarss-logo.png` — PNG oficial horizontal.
- `src/assets/brand/menarss-icon-{16,24,32,48,64,128,256}.png`.
- `build/menarss.ico` — ICO multirresolução, PNGs internos de 32 bits com alfa.
- `build/menarss-window.png` — ícone nativo da janela.
- `build/menarss-icon-source.png` — fonte de resolução maior do ícone compacto.

O processo principal seleciona um arquivo fixo de ícone, inclusive no ASAR.
Electron Builder inclui os recursos externos e grava o ICO no executável.
Não foi criado instalador. Configuração baseada nas interfaces oficiais de
[BrowserWindow](https://www.electronjs.org/docs/latest/api/browser-window) e
[Electron Builder para Windows](https://www.electron.build/win.html).

## Compatibilidade técnica

Preservados: `br.com.mnrsoftware.mnrperfumes`, `mnr://app`, pacote npm interno,
schema 6, migrações 0001–0006, raiz `%LOCALAPPDATA%/MNR Software/MNR Perfumes`,
nome físico do SQLite, imagens, recovery, manifestos e identidade `.mnrbackup`.
`preparePaths` continua fixando `userData`/`sessionData` antes de abrir os dados.
O AppUserModelID é explicitamente o mesmo appId técnico, sem criar outra loja.
A preferência de tema permanece em `mnr-gestao.theme.v1`.

## Verificações e evidências

`npm.cmd run typecheck`, `lint`, `format:check`, `build`, `npm.cmd test`,
`test:exportacoes`, `pack` e `node scripts/verify-package.mjs` concluíram com
código zero. A suíte geral aprovou **266 testes**, sem falhas, cancelamentos
ou testes ignorados; também executou cadastros nas origens HTTP/mnr e smoke desktop.
O recorte de exportações validou **40 arquivos XLSX/PDF com leitores independentes**,
incluindo marca/criador MENARSS, valores, segurança contra fórmulas e persistência.

Os smokes completos com `--menarss --visual-page=produtos`, planilhas, backup
automático e temas passaram no Electron local, HTTP e Windows x64 ASAR. Cada
ambiente auditou Produtos em **32 combinações por tema**, totalizando **192
configurações**: resoluções de 640×480 a 1920×1080 e zoom de 100% a 200%.
Não são 192 páginas diferentes. A inspeção humana do agente inclui capturas
1920×1080 e 1366×768 nos dois temas. A foto usada é sintética; nenhum dado
habitual foi usado. Nomes/marcas/categorias extensos e preços de sete dígitos
foram incluídos no cenário. O cenário de planilhas também cobre inativação,
reimportação e ausência de duplicatas.

Os ciclos reais verificaram publicação/inspeção do backup schema 6, restauração,
primeira reinicialização automática, segunda abertura, estado restaurado e
proteção pré-restauração. `npm.cmd run test:catalogo-generalista` passou após
correção do seletor: **12 grupos específicos**, ciclo comercial completo e backup
legítimo schema 5 restaurado/migrado pelo fluxo oficial. O original permaneceu
imutável e o estado anterior ficou preservado. Nenhum teste interrompido foi
contado como aprovado.

Logs principais: `.cache/backup-auto-checks-2026-12-02T15-39-50-137Z/results.json`.
Evidências organizadas: `.cache/menarss/index.html`; resultados consolidados e
histórico de tentativas: `.cache/menarss/validation-summary.json`.
As imagens estão em `.cache/menarss/evidence/{light,dark}/after/{local,http,package}`.
Em 1366 px, a largura mínima legível de 1420 px exige **rolagem local da tabela**;
as capturas `produtos-acoes-1366x768-z1.png` mostram a extremidade direita.

Foram encontrados e corrigidos dois problemas nos testes: o leitor Python de
exportações ainda exigia o nome anterior; e o teste de catálogo buscava `legend`
no cartão de venda previamente reestruturado. Atualizaram-se a marca esperada e
o seletor do cabeçalho real, preservando as verificações de dados, unidade e
operações comerciais. A tela Nova Venda não foi modificada para acomodar o teste.

Os testes usam somente perfis isolados. A auditoria de Produtos mede centros
reais de textos, badges e grupo de ações, tolerância de 2 px, além de th/td,
larguras, alinhamento vertical e invasão entre colunas.

O teste nativo lê os ícones pequeno/grande da janela por `WM_GETICON`, extrai
o ícone do executável Windows e compara os pixels com a arte MENARSS. Também
confere nome público, metadados do EXE e raiz real de dados. Isso não altera
atalhos fixados ou o cache de ícones do Windows.
No ASAR, `ProductName` e `FileDescription` são MENARSS. O ícone extraído do EXE
coincide exatamente com o PNG de referência; a diferença média RGBA dos ícones
de janela após conversão do Windows foi inferior a 1 unidade por canal.
A observação manual da barra de tarefas/atalhos do proprietário ainda é necessária.

O arquivo `.cache/menarss/preservation-check.json` comprova que os cinco arquivos
protegidos de Estoque/Nova Venda mantiveram seus hashes iniciais e dez arquivos
técnicos de caminhos, formato de backup e migrações continuam iguais ao HEAD.
Há alterações anteriores nesses módulos no Git: foram preservadas, não produzidas
por esta rodada. HEAD continua `3799365`.

## Arquivos modificados

- Produtos: `src/app/features/perfumes/perfumes.html` e `perfumes.scss`.
- Shell: `src/app/core/shell/shell.html`, `shell.scss`, `core/navigation.ts` e
  `src/index.html`; `angular.json` copia os assets locais.
- Nome/ícone: `electron/main/index.ts`, `electron-builder.yml`, `package.json`.
- Marca em novas exportações: `electron/services/exportacoes/{html,pdf,xlsx}.ts`,
  `electron/services/planilhas-catalogo/{formato,controller}.ts`, títulos em
  `electron/ipc/{exportacoes,planilhas-catalogo}.ts` e mensagem em `backup/io.ts`.
- Harnesses de pacote: caminhos de `MENARSS.exe`, verificações do novo nome,
  `scripts/menarss-scenario.mjs`, `menarss-native.ps1`, geometria e temas.
- Leitores/testes: `verify-exportacoes.py`, `tests/menarss-identity.test.cjs`,
  expectativas de marca em exportações e fotografias. As asserções de valores,
  segurança e identidade técnica foram preservadas.
- Assets acima, `README.md` e este relatório. Sem dependências novas.

## Checklist manual e pendências

1. Fechar a instância anterior e reiniciar `npm.cmd run dev` (o main Electron
   mudou; recarregar somente Angular não atualiza nome/ícone). Para os ensaios
   automatizados isolados, executar
   `node scripts/backup-restauracao-smoke.mjs --planilhas-catalogo --backup-automatico --themes --correcoes-operacionais --menarss --visual-page=produtos`;
   adicionar `--development` para HTTP ou `--package` para ASAR. Não realizar
   restaurações experimentais sobre os dados habituais.
2. Conferir logo, subtítulo e títulos MENARSS.
3. Conferir Produtos com fotos/placeholders, preços variados e nomes extensos,
   em Claro/Escuro, 1920×1080 e 1366×768; usar rolagem local quando necessária.
4. Editar/inativar somente registros sintéticos e conferir comandos preservados.
5. Conferir exportação nova MENARSS e histórico anterior intacto.
6. Abrir `release/win-unpacked/MENARSS.exe` no ensaio exclusivo; conferir título,
   ícone da janela/barra de tarefas e dados legados. Não abrir dados habituais
   para testar restauração ou corrupção.
7. Caso exista atalho antigo fixado, conferir seu destino/cache separadamente;
   esta etapa não recria atalhos nem implementa instalador.

Pendências: validação visual do proprietário e decisão sobre a limpeza da arte
horizontal original. Licenciamento e instalador permanecem fora do escopo.
