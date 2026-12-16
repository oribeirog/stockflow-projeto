# E.5.5-B — Evidências de fechamento técnico

> Atualização de decisão em 16/12/2026: SEC-PROD, SEC-BUILD e FS-01 foram aceitos COM RESTRIÇÕES pelo proprietário, sem declaração de correção. Ver [registro formal](../evidencias-pre-5.2-e5-6-c/decisao.json) e [relatório 5.2](../5.2-instalador-windows.md). Os resultados e estados anteriores deste README são históricos. A entrega final continua condicionada.

**APTO PARA HOMOLOGAÇÃO FÍSICA, COM RESSALVAS. Distribuição comercial bloqueada.**
Nenhum benchmark, implementação, mudança de dependência, restauração ou ensaio
físico foi realizado. Todos os 16 casos manuais estão PENDENTES, com campos para
registro pelo proprietário. Não há aceite de risco feito pelo Codex.

- [Checklist físico preenchível](checklist-fisico.md) e `checklist-fisico.json`:
  perfil isolado, valores conhecidos, ambiente/zoom, licença apropriada, dados,
  periféricos, backup/recuperação e fluidez; sem base habitual ou chaves privadas.
- `matriz-liberacao.json`: nove gates, critérios e responsáveis.
- `matriz-seguranca.json`: 41 entradas/faixas (40 identificadores distintos),
  versões, presença no ASAR, uso conhecido, mitigação/evidência/incerteza e decisão.
- `audit-production.json` / `audit-all.json`: audit atual, sem fix; códigos 1 por alertas.
- `advisories-current.json`: metadados oficiais revisados; a consulta global de
  GHSA-hp5p-9wvv-f553 devolveu 404, preservada sem tratá-la como revisão global.
- `glob-additional.json`: metadados 200 do advisory de repositório, sem PoC.
- `cve-current.json`: 12 registros CNA/CVE e espelhos unreviewed. Inclui a lacuna
  CVE-2026-128336 não listada na E.5.2; nenhum arquivo ofensivo foi preparado.
- `registry-current.json` / `installed-current.json`: tags upstream e manifests
  realmente instalados, sem instalação/atualização. Não confundir tag latest com
  maior versão numérica, fix por versão ou compatibilidade comprovada.
- `comparacao-auditoria.json`: mesmos 26 IDs revisados do npm da E.5.2;
  produção 5 moderados, total 15 pacotes (14 moderados/1 alto), sem inferir segurança.
- `asar-current.json` / `validacoes-somente-leitura.json`: pacote E.5.4 existente,
  perfil development, 98 manifests, 119 canais e ausência de material privado
  segundo os verificadores. Não é pacote comercial provisionado.
- `inventario-commit.json`: todos os candidatos Git, sem stage. O próprio manifesto
  é listado sem seu hash/tamanho para evitar autorreferência; demais fontes e
  evidências possuem SHA-256. Inventário não equivale a autorização de commit.
- `baseline.json` / `preservacao.json`: arquivos anteriores e quatro ASARs intactos,
  prefixo do relatório preservado e nenhuma alteração de produto nesta etapa.
- `validacoes.json`: resultados atuais e distinção de testes anteriores não repetidos.

Logs brutos de coleta ficam em `.cache/e5-5-b`, ignorados. Bancos/perfis/backup,
licenças, chaves e pacotes não entram nestas evidências. Não executar o script
histórico de prova técnica, nem repetir 500 por causa deste fechamento.
