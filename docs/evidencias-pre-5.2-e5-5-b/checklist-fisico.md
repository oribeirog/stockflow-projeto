# Homologação física final E.5 — roteiro oficial F01–F16

**Preparação concluída; execução humana no notebook do cliente PENDENTE.**
O proprietário informou que será usado **outro notebook**. Identificação, Windows,
resolução/escala e conexão dos periféricos ainda não foram observados nesse destino.
Nenhum F01–F16 foi aprovado pelo Codex. Leitor E.3 e impressão E.4/POS-58 têm
homologações históricas; elas não aprovam automaticamente esta nova rodada.

**Consolidado inicial: 0 APROVADO, 0 FALHOU, 15 PENDENTE, 1 BLOQUEADO, 0 NÃO APLICÁVEL.**
F02 está BLOQUEADO pelo artefato disponível. Escritas, confirmações, backup e
restauração **não estão liberados até comprovar o isolamento em F01**. F12 depende
também de F11 aprovado e de reconferência da mesma raiz na hora da restauração.
Distribuição comercial continua bloqueada por SEC-PROD/SEC-BUILD; FS-01 pendente,
PERF-01 mitigada com ressalvas. Este roteiro não autoriza instalador ou 5.2.

## Identificação e registro do ambiente

| Campo                                            | Registro nesta rodada                                                                    |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Destino                                          | Outro notebook do cliente, informado pelo proprietário; apelido/modelo PENDENTES         |
| Data e responsável pela execução                 | PENDENTES — preencher antes de F01                                                       |
| Windows, edição, versão/build, x64 e RAM         | PENDENTES — capturados localmente pelo iniciador, a conferir pelo proprietário           |
| Resolução nativa / escala Windows / zoom MENARSS | PENDENTES — ler nas configurações reais, não inferir de screenshots                      |
| Pasta local do kit no notebook                   | PENDENTE — copiar a pasta inteira antes de preparar a sessão                             |
| Raiz do perfil / ID da sessão                    | PENDENTES — registrar saída e sessao.json do iniciador                                   |
| Impressora / driver / porta / bobina / área útil | PENDENTES — reconfirmar no notebook; histórico POS-58 não preenche esta rodada           |
| Leitor USB e comportamento HID/Enter             | PENDENTES — observação real do proprietário                                              |
| Editor de planilhas e versão                     | PENDENTE; LibreOffice NÃO TESTADO, disponibilidade no destino a confirmar                |
| Build/licença                                    | development/preparation, ASAR confirmado abaixo; não comprova licença comercial legítima |

## Artefato, kit e isolamento obrigatório

Artefato de origem: `release/e56b-development/win-unpacked`, perfil
**development/preparation**. ASAR SHA-256:
`ee2af9841fd85e7e5489f70e261a992d8a5f1d61b2b1e27a173cc29739e048d3`.
Esta referência substitui o caminho E.5.4 usado na versão inicial deste roteiro.

Kit portátil para copiar: `release/homologacao-f01-f16-20261215`.
Não é instalador nem release comercial. Inclui somente aplicativo completo,
iniciador/manifesto, roteiro/instruções e uma fotografia sintética de quadrado azul.
**Não copiar repositório, .cache, cofre, emissor, licenças ou perfis anteriores.**
A pasta Sessao-F01-F16 deve estar ausente antes da primeira cópia/preparação no destino.

Ver [instruções do kit e verificações técnicas](../evidencias-homologacao-f01-f16/README.md).
Usar exclusivamente Iniciar-Homologacao.ps1; não abrir MENARSS.exe pelo duplo clique
ou por atalho habitual. O iniciador tem três modos:

1. **Verificar:** confere manifesto e todos os arquivos do aplicativo, mostra raiz
   prevista; não cria perfil, não abre aplicativo, não imprime.
2. **Preparar:** exige apelido, resolução nativa e escala reais, registra Windows/
   modelo/RAM, cria diretório sintético vazio. Não abre o aplicativo nem cria
   registros comerciais. Não inventar valores para preencher parâmetros.
3. **Iniciar:** exige sessão preparada na mesma pasta/computador, reconfere hashes,
   impede caminhos sobrepostos à raiz habitual e links/junctions, bloqueia se
   houver MENARSS aberto e inicia o EXE sem shell ou portas de debug. LOCALAPPDATA
   é definido **somente para o processo filho**; nenhuma variável permanente é alterada.

A raiz comercial oficial continua `%LOCALAPPDATA%\MNR Software\MNR Perfumes`.
No filho de ensaio, a raiz prevista passa a ser:

```text
KIT\Sessao-F01-F16\LocalAppData\MNR Software\MNR Perfumes
```

Backups, exportações, planilhas e evidências ficam em pastas irmãs próprias
sob Sessao-F01-F16, fora de LocalAppData e de win-unpacked. A restauração oficial
atua na raiz do processo iniciado; suas gerações também devem permanecer sob
essa raiz. Após restaurar, não editar ponteiros, journals, staging ou caminhos.

Antes de qualquer cadastro ou restauração, conferir no notebook:

- Hash/manifesto aprovados; somente este aplicativo aberto, iniciado pelo script.
- Saída do iniciador e log `Sessao-F01-F16\Evidencias\inicio-*.json` com PID,
  criação, LOCALAPPDATA passado e raiz prevista. Isso é evidência técnica de
  lançamento, **não aprovação física automática**.
- Na primeira abertura, cadastros/vendas/compras vazios e SQLite pronto em
  Configurações. No Explorer, conferir a criação do banco dentro da raiz acima.
  Não abrir, ler ou alterar a base habitual para comparar.
- Impressão automática desativada. Não importar licença legítima neste build para
  tentar aprovar F02. Não selecionar diretórios habituais para backup/restauração.

Se aparecerem dados reais, raiz desconhecida ou divergência, **parar sem editar,
confirmar ou restaurar**. Não repetir a inicialização por outro atalho. Não apagar
pastas para tentar passar no guard. Identificar a causa antes de prosseguir.

Após F12/reabertura/F16, usar a **mesma sessão e o mesmo caminho**. Não mover o
kit, trocar letra de unidade ou criar um perfil vazio novo para aparentar persistência.
Copiar o kit para pasta local estável antes de preparar; não usar caminho de rede,
junction ou pasta comercial. Se a política do PowerShell bloquear o script,
registrar o bloqueio e solicitar orientação; não desativar proteções ou política global.

## Dados fictícios oficiais e referências

- P1: SKU **E55B-1**, código **7908227230978**, preço **R$50,00**, custo de compra
  **R$20,00**, inicialmente estoque zero. Nome fictício; marca/categoria próprias.
- P2: SKU **E55B-2**, código **0012345678905**, preço **R$30,00**, custo **R$10,00**.
  Cliente e fornecedor fictícios. Se testar fotos, usar somente o quadrado azul
  sintético do kit em P1, registrando a referência para F11/F12.
- Compra: **10 P1 + 5 P2 = R$250,00**. Venda à vista: **2 P1 = R$100,00**,
  Pix R$100. Venda a prazo: **2 P1 = R$100,00**, duas parcelas de **R$50,00**;
  receber Pix **R$25,00**, saldo **R$75,00**.
- Após F06: **P1=6, P2=5**. Custo médio P1=R$20/P2=R$10; saldo de estoque
  P1=R$120 e P2=R$50, total R$170, se nenhuma outra movimentação foi confirmada.
- Vendas somam R$200; recebido de vendas R$125; saldo a receber R$75. Não confundir
  essas métricas com caixa líquido ou compras pagas. Datas e alocações seguem
  os serviços oficiais; registrar números/IDs reais gerados no perfil sintético.
- Leituras HID posteriores ficam em rascunhos **descartados**, sem confirmar novas
  movimentações. Não reutilizar VENDA-19/VENDA-20 históricos como se pertencessem
  ao perfil novo. Não fixar IDs artificiais.
- Variantes opcionais (desconto, correção, quitação de R$75) precisam ser anotadas,
  com novos valores esperados. Não mudar silenciosamente o cenário de referência.

## Registro oficial dos casos

Status permitidos: APROVADO, FALHOU, PENDENTE, BLOQUEADO, NÃO APLICÁVEL com justificativa.
Somente confirmação explícita do proprietário e evidência efetiva aprovam um caso.
Ausência de execução permanece PENDENTE. Não usar resultado automatizado, preview,
aceite do spooler ou aprovação histórica como nova aprovação física.

| ID  | Caso                          | Status atual | Resultado observado / evidência                                                 | Data / equipamento / responsável                  |
| --- | ----------------------------- | ------------ | ------------------------------------------------------------------------------- | ------------------------------------------------- |
| F01 | Ambiente/offline/isolamento   | PENDENTE     | Não executado no notebook; ambiente e raiz a confirmar                          | PENDENTE                                          |
| F02 | Licença legítima              | BLOQUEADO    | Artefato disponível development/preparation; nenhuma ativação legítima ensaiada | Preparação técnica; execução humana não realizada |
| F03 | Cadastros/E.1/E.2             | PENDENTE     | Não executado; escrita bloqueada até F01                                        | PENDENTE                                          |
| F04 | Compra/estoque                | PENDENTE     | Não executado; depende F01/F03                                                  | PENDENTE                                          |
| F05 | Venda à vista                 | PENDENTE     | Não executado; depende F04                                                      | PENDENTE                                          |
| F06 | Prazo/recebimento             | PENDENTE     | Não executado; depende F05                                                      | PENDENTE                                          |
| F07 | Dashboard/relatórios          | PENDENTE     | Não executado; depende dos documentos acima                                     | PENDENTE                                          |
| F08 | XLSX/CSV                      | PENDENTE     | Não executado; editor do destino a identificar; LibreOffice NÃO TESTADO         | PENDENTE                                          |
| F09 | Leitor HID, quatro telas      | PENDENTE     | Nenhuma leitura física nesta rodada                                             | PENDENTE                                          |
| F10 | Impressão/segunda via         | PENDENTE     | Nenhum trabalho enviado ou papel observado nesta rodada                         | PENDENTE                                          |
| F11 | Backup isolado                | PENDENTE     | Não executado; raiz e estado de referência a conferir                           | PENDENTE                                          |
| F12 | Restauração/recuperação       | PENDENTE     | Execução bloqueada até F01/F11 e reconferência da raiz                          | PENDENTE                                          |
| F13 | Sem periféricos               | PENDENTE     | Não executado                                                                   | PENDENTE                                          |
| F14 | Interface/resolução/zoom      | PENDENTE     | Resolução/escala nativas ainda não observadas                                   | PENDENTE                                          |
| F15 | Fluidez/recursos              | PENDENTE     | Nenhuma medição de uso normal no destino nesta rodada                           | PENDENTE                                          |
| F16 | Encerramento/reinício Windows | PENDENTE     | Nenhum reinício físico confirmado                                               | PENDENTE                                          |

### F01 — Ambiente, offline e prova de isolamento

- **Pré-condições:** kit copiado sem perfis; notebook identificado, resolução/escala
  lidas no Windows; nenhum MENARSS aberto. Executar Verificar e Preparar primeiro.
- **Passos:** anotar caminhos/ID da sessão; desligar internet manualmente sem perder
  arquivos pendentes; executar Iniciar; verificar cadastros vazios, Configurações
  com SQLite pronto e banco criado no diretório previsto. Manter automática de impressão desativada.
- **Esperado:** abre offline no perfil sintético vazio, sem dados habituais; raiz
  e PID correspondem à evidência. A partir daí podem ser liberados os casos com escrita.
- **Evidência mínima:** confirmação explícita do proprietário, ambiente preenchido,
  log de início, imagem da raiz no Explorer e tela vazia/SQLite pronto, com dados pessoais redigidos ao compartilhar.
- **Falha:** não cadastrar/restaurar. Preservar perfil/log e informar divergência.

### F02 — Licença legítima

**Atualização posterior, em artefato commercial/enforced autorizado:** o
proprietário confirmou pessoalmente a emissão pelo emissor original
`menarss-2026-a`, importação, ativação e funcionamento no **Windows Sandbox**.
Registro: **APROVADO NO SANDBOX, no escopo relatado — relato do proprietário**.
Não foram fornecidos novos logs/capturas ou detalhes adicionais dos subcasos;
não houve repetição pelo Codex. **Ativação definitiva no notebook do cliente
permanece PENDENTE.** Não se extrapola a licença do Sandbox para outro MEN1.
SEC-PROD, SEC-BUILD e FS-01 não foram aceitos por essa confirmação. Ver o
[registro atual da 5.2](../5.2-instalador-windows.md#f02--confirmação-manual-no-windows-sandbox).

As condições abaixo e o BLOQUEADO na matriz original são o **histórico do kit
development/preparation**; esse kit continua inadequado para ativação legítima:

- **Pré-condições:** outro artefato com confiança pública legítima e enforcement
  apropriados, em execução especificamente autorizada. Este kit não satisfaz isso.
- **Passos/esperado quando autorizado:** conferir licença legítima desta máquina,
  proteção comercial obrigatória e persistência após reabertura, pelo fluxo oficial.
- **Evidência mínima:** relato do proprietário, perfil do artefato e tela de situação
  redigida; jamais chave privada ou arquivo de licença. Licença efêmera de harness não vale.
- **Agora:** manter BLOQUEADO. Não alterar política, provisionar ou importar licença
  real neste build para facilitar o teste. Os outros testes permitidos não aprovam F02.

### F03 — Cadastros, filtros e nascimento

- **Pré-condições:** F01 aprovado; somente perfil sintético.
- **Passos:** criar marca/categoria, P1/P2, cliente/fornecedor fictícios; consultar,
  editar, filtrar/ordenar e reabrir. Nascimento vazio, digitação `01012000`, edição
  e limpeza; testar data impossível comum e data futura sem salvar dados inválidos.
- **Esperado:** apenas nome obrigatório nos cadastros de pessoas; data mostra
  01/01/2000 com máscara, aceita vazio/limpeza, rejeita datas inválidas/futuras;
  dados/referências persistem. Foto sintética opcional de P1 disponível para F11/F12.
- **Evidência:** IDs de P1/P2/pessoas, tela dos campos/filtros e confirmação de reabertura.
- **Falha:** não inventar dados para contornar validação; registrar campo/erro e parar esse caso.

### F04 — Compra e estoque

- **Pré-condições:** P1/P2 ativos, estoque inicial zero, fornecedor fictício.
- **Passos:** comprar 10 P1×R$20 e 5 P2×R$10; revisar R$250; confirmar **uma vez**.
- **Esperado:** estoque 10/5, custos médios R$20/R$10, valores R$200/R$50 e histórico único.
- **Evidência:** número da compra, revisão/confirmada e saldos/histórico oficiais.
- **Falha/resposta perdida:** consultar histórico antes de repetir. Não confirmar novamente por dúvida.

### F05 — Venda à vista

- **Pré-condições:** F04 correto, P1=10.
- **Passos:** 2 P1×R$50, sem desconto; Pix R$100; revisar e confirmar uma vez;
  dispensar impressão por enquanto. Fechar/reabrir o detalhe.
- **Esperado:** R$100 confirmado, Pix R$100, saldo zero; P1=8, sem duplicação.
- **Evidência:** ID, pagamento, saldo e estoque após reabertura.
- **Falha:** não repetir confirmação; conferir o documento persistido e relatar o estado.

### F06 — Prazo e recebimento parcial

- **Pré-condições:** F05 correto, P1=8.
- **Passos:** 2 P1×R$50 a prazo, duas parcelas de R$50; confirmar uma vez.
  Pelo Financeiro, receber Pix R$25 uma vez e consultar saldo/alocação.
- **Esperado:** venda R$100, recebido R$25, saldo R$75, P1=6; recebimento não muda estoque.
  Parcelas/vencimentos e alocação são oficiais. Quitação opcional posterior de R$75
  exige registrar a variante e novo saldo zero.
- **Evidência:** IDs da venda/recebimento, parcelas e saldo antes/depois.
- **Falha:** consultar histórico de recebimentos antes de nova tentativa. Não criar pagamento duplicado.

### F07 — Dashboard e relatórios

- **Pré-condições:** F04–F06 confirmados; período inclui as datas comerciais reais.
- **Passos:** consultar indicadores/relatórios, filtrar datas, exportar XLSX/PDF e
  abrir no leitor instalado. Separar venda bruta, recebido, saldo e estoque.
- **Esperado:** sem variante, vendas R$200, recebido R$125, pendente R$75 e estoque
  R$170 nos campos pertinentes. Não tratar caixa líquido como essas somas.
- **Evidência:** período/filtros, indicadores, nomes dos arquivos e leitura efetiva dos valores.
- **Falha:** preservar exportação sintética e filtros; não alterar documentos para fazer o relatório bater.

### F08 — Modelos XLSX/CSV

- **Pré-condições:** apenas modelos/exportações gerados neste perfil; editor identificado.
- **Passos:** baixar modelo, conferir listas marca/categoria/status/unidade;
  exportar catálogo, abrir/salvar cópia no Excel disponível e reimportar sem mudanças;
  conferir CSV/zeros/acentos/valores. Cópia com erro comum de preço deve bloquear o lote.
- **Esperado:** MNR-CATALOGO-V1, listas/centavos/zeros (P2=0012345678905) preservados,
  sem duplicação ou escrita parcial. O apóstrofo protetor do CSV pode ser exibido
  pelo editor; o roundtrip oficial deve preservá-lo de modo reversível.
- **Evidência:** editor/versão, nomes dos arquivos próprios, prévias sem mudanças/rejeição e contagens.
- **Falha:** não importar arquivo desconhecido nem tentar fórmulas/payloads. Preservar a cópia sintética.
  LibreOffice ausente/não suportado fica NÃO TESTADO; registrar justificativa sem instalar.

### F09 — Leitor USB HID

- **Pré-condições:** leitor físico conectado e foco no campo adequado; P1 tem saldo 6.
- **Passos:** ler P1 em Produtos/Estoque. Nova Venda/Nova Compra: três leituras
  completas consecutivas (1→2→3), testar inexistente, teclado/colagem; na compra
  editar custo e conferir que novas leituras o preservam. Descartar ambos os rascunhos.
- **Esperado:** Enter somente consulta/adiciona; FIFO/foco corretos; nenhuma
  confirmação, estoque ou financeiro automático. P1=6/P2=5 ao final.
- **Evidência:** confirmação de leituras físicas e quantidades nas quatro telas;
  digitação/colagem devem ser identificadas separadamente e não homologam HID.
- **Falha:** parar leituras desse caso; não confirmar rascunhos para contornar erro.

### F10 — Comprovantes e segunda via

- **Pré-condições:** fila/driver/porta/bobina reais identificados; automática desativada;
  vendas F05/F06 persistidas. Uma tentativa controlada por cenário.
- **Passos:** primeiro diálogo nativo, depois ação direta explícita; conferir venda
  à vista, prazo/parcial e 2ª via. Observar papel antes da próxima impressão.
- **Esperado:** logo/textos/valores completos, sem corte; R$100 nas vendas;
  prazo recebido R$25/saldo R$75 se não houve quitação opcional, parcelas oficiais;
  2ª VIA e data identificadas; avanço final aceitável e nenhuma alteração comercial.
- **Evidência:** observação efetiva/foto de cada comprovante sintético, margens/largura/
  avanço e modo usado. Preview e aceite do Windows não comprovam saída física.
- **Falha/branco/corte/avanço excessivo:** interromper esse cenário, guardar diagnóstico;
  não reenviar automaticamente nem confirmar a venda novamente.

### F11 — Backup isolado

- **Pré-condições:** mesma raiz comprovada, estado final conhecido e somente dados fictícios.
- **Passos:** anotar IDs/saldos/foto; criar .mnrbackup pelo mecanismo oficial na
  pasta Backups da sessão ou mídia exclusiva de teste, fora de dados/instalação.
- **Esperado:** arquivo validado/concluído/localizável; não é criptografado.
- **Evidência:** caminho, horário, identificação/hash do arquivo e estado de referência
  (P1=6/P2=5, pendente R$75 sem variantes, foto se utilizada).
- **Falha:** preservar arquivo/proteção e mensagem, sem considerar parcial como concluído.

### F12 — Restauração e recuperação

- **Pré-condições:** F01/F11 aprovados, mesma sessão/raiz/PID conferidos novamente,
  backup sintético F11 identificado. Se houver qualquer dúvida de raiz, BLOQUEAR.
- **Passos:** fazer pequena alteração fictícia identificável após o backup; restaurar
  o F11 pelo fluxo oficial, aguardar reinício e reabrir mais uma vez pelo iniciador.
- **Esperado:** alteração posterior desaparece, IDs/documentos/saldos/fotos anteriores
  voltam sem duplicação; proteção pré-restauração existe; preferências e licença
  locais deste perfil são preservadas. Perfil sem licença não valida licença legítima.
- **Evidência:** arquivo F11, estado antes/depois, raiz e duas reaberturas, proteção e gates seguros.
- **Falha/EPERM:** parar; preservar DB/WAL/SHM/fotos/staging/journals/backups. Não
  apagar parciais, forçar migração, renomear staging ou desligar proteções do Windows.

### F13 — Uso sem periféricos

- **Pré-condições:** nenhuma transação pendente; estado conhecido.
- **Passos:** desconectar leitor/impressora manualmente; consultar por teclado,
  solicitar impressão controlada para observar erro/cancelamento e reconectar.
- **Esperado:** app utilizável, sem troca silenciosa de fila, perda ou confirmação
  duplicada; nova tentativa de impressão só explícita, sem reconfirmar venda.
- **Evidência:** dispositivos desconectados, mensagem observada e uso por teclado.
- **Falha:** parar o cenário afetado; não modificar drivers ou configurações reais silenciosamente.

### F14 — Interface, escala e zoom

- **Pré-condições:** resolução nativa/escala reais registradas; sessão maximizada.
- **Passos:** temas Claro/Escuro, zoom 100% e depois 125%; Tab/Enter/Esc,
  filtros, máscara, scroll e diálogos. Registrar o zoom realmente observado.
- **Esperado:** controles essenciais acessíveis, foco visível, valores sem corte/
  sobreposição. Evidências anteriores em 1366×768/1920×1080 e zoom 100/125%
  usam ensaios de software e não simulam integralmente DPI nativo do Windows.
- **Evidência:** capturas nos temas/zooms e escala real; documentar somente combinações testadas.
- **Falha:** registrar a combinação; avaliar 100% sem aprovar 125% por inferência.
  **640×480/200% não está corrigido/aprovado.** Não alterar escala/registro para esconder falha.

### F15 — Uso normal e recursos

- **Pré-condições:** cenários anteriores sem erro impeditivo; sem benchmark pesado.
- **Passos:** uso normal por 30–60 min com pausas; registrar horário/PIDs/CPU/working
  set/memória privada em 0/15/30/60 min (60 somente se executado), inclusive repouso.
- **Esperado:** sem travamentos/perda de resposta/duplicidade; registrar latências e
  tendência sem chamar todo pico de vazamento ou usar limite Node como SLA Electron.
- **Evidência:** tabela abaixo, nomes exatos das colunas/unidades e processos do
  aplicativo incluídos. Campo não medido fica NÃO MEDIDO; não inventar memória privada.
- **Falha:** preservar horário/atividade/PID e evidências, parar apenas o caso;
  não encerrar outros programas para melhorar números ou executar 500 vendas.

### F16 — Encerramento e reinício real

- **Pré-condições:** IDs/saldos finais anotados, sem operação pendente; salvar trabalho alheio.
- **Passos:** encerrar MENARSS normalmente, reiniciar Windows de verdade por ação
  do proprietário, abrir offline o mesmo kit/sessão pelo iniciador.
- **Esperado:** fechamento/reabertura normais e estado persistido, sem perfil novo.
  A licença apropriada só pode ser conferida no artefato autorizado de F02.
- **Evidência:** confirmação explícita do reinício Windows, horários antes/depois,
  mesma sessão e IDs/saldos/telas. Reiniciar só o aplicativo não substitui este caso.
- **Falha:** preservar dados/erro; não refazer compras/vendas para reconstruir o estado.

## Recursos e ocorrências a preencher

| Momento              | Horário / PIDs | CPU / working set / bytes privados (rótulo/unidade) | UI / atividade / observação |
| -------------------- | -------------- | --------------------------------------------------- | --------------------------- |
| Início               | PENDENTE       | PENDENTE                                            | PENDENTE                    |
| 15 min               | PENDENTE       | PENDENTE                                            | PENDENTE                    |
| 30 min               | PENDENTE       | PENDENTE                                            | PENDENTE                    |
| 60 min, se executado | PENDENTE       | PENDENTE                                            | PENDENTE                    |

| Ocorrência                     | Caso / ambiente / horário | Mensagem e comportamento                    | Classificação / evidência / próxima ação |
| ------------------------------ | ------------------------- | ------------------------------------------- | ---------------------------------------- |
| Nenhuma informada nesta rodada | Não executado             | Não significa ausência comprovada de falhas | A preencher pelo proprietário            |

Em EPERM, preservar fase/código, horário/fuso, PID/criação e caminho redigido;
não atribuir causa a OneDrive/antivírus sem evidência. Após diagnóstico e liberação
do impedimento, uma nova abertura explícita pode ser avaliada; se repetir, parar.
Nunca enviar DB/fotos/licenças reais a suporte. Não apagar/recriar banco ou staging.

## Fechamento do proprietário — ainda pendente

- Aprovados / falharam / pendentes / bloqueados / não aplicáveis: **0 / 0 / 15 / 1 / 0**.
- Perfil de suporte efetivamente comprovado (Windows/build, resolução, escala, zoom,
  editor, leitor, impressora/driver/porta): **PENDENTE**.
- Recorrência de FS-01: **NÃO OBSERVADA POR FALTA DE EXECUÇÃO**, não resolvida.
- Fluidez/estabilidade no notebook e reinicialização real: **PENDENTES**.
- Evidência de licença legítima nesta rodada: **NENHUMA; F02 BLOQUEADO**.
- SEC-PROD/SEC-BUILD: **PENDENTES, SEM ACEITE AUTOMÁTICO**.
- Responsável/data, limitações, falhas de aplicação vs ambiente e plano de ação:
  **PENDENTES**. NÃO APLICÁVEL exige justificativa; não substitui cenário que falhou.

Mesmo após aprovação funcional de todos os casos possíveis, revisar os riscos
residuais e gates da E.5. Não declarar E.5 encerrada, iniciar 5.2, criar instalador
ou distribuir comercialmente sem decisão fundamentada do proprietário.
