# Complemento de homologação — E.5.6-A

O roteiro E.5.5-B continua histórico. Para ensaiar a proteção nova, usar o **novo
artefato de desenvolvimento** em `release/e56a-development/win-unpacked`, ASAR:

`b9155d0b15c613bd900196a2d8d400146cf547d827defa9f99eec9a5034e11d8`.

Não usar o SHA/caminho E.5.4 do roteiro anterior como se já contivesse esta defesa.
Copiar somente a pasta win-unpacked completa, conforme autorização do proprietário,
e usar perfil sintético isolado. Reiniciar o backend/aplicativo de ensaio para
carregar o novo módulo; HMR Angular não atualiza o processo principal.
O artefato é development/preparation, não aprova enforcement/licença legítima.
Nenhum instalador ou provisionamento comercial foi feito.

A E.5.6-A testou o Excel 16.0/build 20326 neste host com três arquivos sintéticos.
Isso não homologa todo editor/versão/Windows. LibreOffice foi confirmado ausente
pelo proprietário; não foi instalado. A nova rodada manual abaixo permanece
**PENDENTE**, inclusive em versão diferente de Excel.

| Caso    | Passos controlados                                                                                                                                                                        | Esperado                                                                                            | Status / observado / evidência / data / responsável |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| EDIT-01 | Gerar modelo no perfil de ensaio, preencher valores fictícios, salvar como XLSX no Excel usado no notebook; reimportar com prévia.                                                        | Listas/categorias/marcas, zeros, acentos e centavos preservados; nada gravado antes da confirmação. | PENDENTE — preencher                                |
| EDIT-02 | Em ambiente com LibreOffice autorizado pelo proprietário, registrar versão; repetir modelo/exportação do próprio sistema, editar e salvar XLSX. Não instalar automaticamente nesta etapa. | Mesmo contrato, listas válidas e valores preservados; revisar qualquer erro sem relaxar o guard.    | PENDENTE — preencher                                |
| EDIT-03 | Exportar catálogo fictício e reimportar sem alterações em XLSX e CSV; usar cópia com erro comum de preço para conferir rejeição.                                                          | Sem produtos/histórico/operações duplicados; lote inválido não grava parcialmente.                  | PENDENTE — preencher                                |

Somente arquivos próprios/sintéticos de procedência controlada. Não criar arquivo
para exercitar a vulnerabilidade, renomear metadados para palavras perigosas ou
executar payloads. Se uma planilha legítima apresentar erro, preservar a cópia
sintética e registrar editor/versão/erro para diagnóstico, sem reprocessamento cego.
Arquivos com recursos já não aceitos pela E.5.2 (fórmulas, macros, desenhos,
intervalos inteiros etc.) não passam a ser suportados por esta correção.

Outros riscos de dependências permanecem; este complemento não libera importação
irrestrita, distribuição comercial, instalador ou etapa 5.2. O checklist físico
geral e os gates de SEC/FS/PERF/licenciamento continuam pendentes conforme o
relatório, com os resultados anteriores claramente datados.
