# Evidências E.5.6-A — Nomes definidos XLSX

Correção defensiva no preflight MENARSS, não no ExcelJS upstream.
SEC-PROD/SEC-BUILD/FS-01 permanecem pendentes; PERF-01 mitigada com ressalvas.
Distribuição comercial bloqueada. Nenhum benchmark 500, prova de exploração,
instalador, commit, push ou acesso ao cofre/base habitual.

- `baseline.json`: 886 arquivos anteriores, Git e quatro ASARs preservados.
- `contrato-nomes.json`: quatro nomes MNR/listas, casos 0/1/350 e referências.
- `compatibilidade.json`: seis arquivos próprios e três saves nativos Excel,
  dados aceitos antes/depois; LibreOffice não instalado/não executado.
- `preload-proof.json`: AST/ordem await verificarZip antes de load; formatter e
  finanças intactos. Testes de spy/atomicidade estão nos logs de validação.
- `native-harness-attempts.json`: dois erros intermediários de interop/coleta e
  rodada final nativa aprovada, sem atribuir erro ao produto ou esconder logs.
- `fontes-consultadas.json`: documentação oficial de nomes/OOXML/CNA.
- `rollback.json`: restauração exclusiva do preflight, arquivando os dois novos
  arquivos de teste; dry-run passou. Reversão remove esta mitigação.
- `validacoes.json`: comandos, horários, códigos, contagens e hashes dos logs.
- `asar-current.json` / `asar-guard.json`: versões e bytes dos módulos que estão
  realmente no pacote novo, sem executar código arquivado durante a inspeção.
- `preservacao.json`: fontes anteriores, dependências/lock, finanças, prefixo do
  relatório e artefatos anteriores preservados; índice vazio e nenhum 500 novo.
- `logs-locais.json`: hashes dos logs locais, inclusive tentativas intermediárias.
- [Complemento de homologação](complemento-homologacao.md): referência do artefato
  atual e verificação de editores pendente, sem alterar o roteiro histórico E.5.5-B.

Testes novos: `tests/xlsx-defined-names.test.cjs`; fixture
`tests/fixtures/xlsx-excel-defined-names.json` contém somente nomes definidos
legítimos capturados de arquivos sintéticos salvos pelo Excel e os valores de
linhas esperados. Não contém XLSX com identificador reservado ou payload ofensivo,
workbook binário, docProps pessoais ou dados de cliente.

Arquivos binários/logs/bancos ficam ignorados em `.local-data/test` e
`.cache/e5-6-a`. Não executar scripts históricos de prova técnica. O Excel foi
usado somente no ensaio nativo; o aplicativo não passa a depender de Office/COM.
Não confundir metadados/variantes XML com execução nativa do LibreOffice.
