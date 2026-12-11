import { CANAIS_VENDAS } from '../../shared/vendas-ipc';
import { CANAIS_IMPRESSAO } from '../../shared/impressao';
import { CANAIS_LICENCA } from '../../shared/licensing-ipc';
import { CANAIS_EXPORTACOES } from '../../shared/exportacoes';
import { CANAIS_RELATORIOS } from '../../shared/relatorios-ipc';
import { CANAIS_FINANCEIRO } from '../../shared/financeiro-ipc';
import { CANAIS_CORRECOES } from '../../shared/correcoes-ipc';
import { contextBridge, ipcRenderer } from 'electron';
// Notification only. It cannot authorize operations or provide privileged inputs.
if (typeof ipcRenderer.on === 'function')
  ipcRenderer.on('license:required', () =>
    window.dispatchEvent(new Event('menarss-license-required')),
  );
import { STATUS_CHANNEL, type DesktopApi } from '../../shared/contracts';
import { CANAIS_CADASTROS, type ApiCadastro } from '../../shared/cadastros-ipc';
import { CANAIS_FOTOS } from '../../shared/fotos';
import { CANAIS_ESTOQUE } from '../../shared/estoque-ipc';
import { CANAIS_COMPRAS } from '../../shared/compras-ipc';
import { CANAIS_CORRECOES_COMPRAS } from '../../shared/correcoes-compras-ipc';
import { CANAIS_ESTORNOS_ESTOQUE } from '../../shared/estornos-estoque-ipc';
import { CANAIS_BACKUP } from '../../shared/backup';
import { CANAIS_BACKUP_RECORRENTE } from '../../shared/backup-policy';
import { CANAIS_PLANILHAS_CATALOGO } from '../../shared/planilhas-catalogo';
function cadastro<T, E>(channels: {
  listar: string;
  obter: string;
  salvar: string;
}): ApiCadastro<T, E> {
  return {
    listar: (input) => ipcRenderer.invoke(channels.listar, input),
    obter: (id) => ipcRenderer.invoke(channels.obter, id),
    salvar: (input) => ipcRenderer.invoke(channels.salvar, input),
  };
}
const api: DesktopApi = {
  impressao: {
    estado: () => ipcRenderer.invoke(CANAIS_IMPRESSAO.estado),
    configurar: (i) => ipcRenderer.invoke(CANAIS_IMPRESSAO.configurar, i),
    prever: (i) => ipcRenderer.invoke(CANAIS_IMPRESSAO.prever, i),
    imprimir: (i) => ipcRenderer.invoke(CANAIS_IMPRESSAO.imprimir, i),
    testar: (i) => ipcRenderer.invoke(CANAIS_IMPRESSAO.testar, i),
  },
  licenca: {
    consultar: () => ipcRenderer.invoke(CANAIS_LICENCA.consultar),
    copiarCodigo: () => ipcRenderer.invoke(CANAIS_LICENCA.copiarCodigo),
    importar: () => ipcRenderer.invoke(CANAIS_LICENCA.importar),
  },
  planilhasCatalogo: {
    modelo: () => ipcRenderer.invoke(CANAIS_PLANILHAS_CATALOGO.modelo),
    exportar: (i) => ipcRenderer.invoke(CANAIS_PLANILHAS_CATALOGO.exportar, i),
    selecionar: () => ipcRenderer.invoke(CANAIS_PLANILHAS_CATALOGO.selecionar),
    confirmar: (i) => ipcRenderer.invoke(CANAIS_PLANILHAS_CATALOGO.confirmar, i),
    descartar: (i) => ipcRenderer.invoke(CANAIS_PLANILHAS_CATALOGO.descartar, i),
  },
  backupRecorrente: {
    estado: () => ipcRenderer.invoke(CANAIS_BACKUP_RECORRENTE.estado),
    utilizar: () => ipcRenderer.invoke(CANAIS_BACKUP_RECORRENTE.utilizar),
    selecionarPasta: () => ipcRenderer.invoke(CANAIS_BACKUP_RECORRENTE.selecionarPasta),
    configurar: (i) => ipcRenderer.invoke(CANAIS_BACKUP_RECORRENTE.configurar, i),
    executar: () => ipcRenderer.invoke(CANAIS_BACKUP_RECORRENTE.executar),
    adiar: (i) => ipcRenderer.invoke(CANAIS_BACKUP_RECORRENTE.adiar, i),
  },
  backup: {
    estado: () => ipcRenderer.invoke(CANAIS_BACKUP.estado),
    criar: () => ipcRenderer.invoke(CANAIS_BACKUP.criar),
    selecionar: () => ipcRenderer.invoke(CANAIS_BACKUP.selecionar),
    descartar: (i) => ipcRenderer.invoke(CANAIS_BACKUP.descartar, i),
    restaurar: (i) => ipcRenderer.invoke(CANAIS_BACKUP.restaurar, i),
    abrirProtecoes: () => ipcRenderer.invoke(CANAIS_BACKUP.abrirProtecoes),
  },
  estornosEstoque: {
    obterAjuste: (i) => ipcRenderer.invoke(CANAIS_ESTORNOS_ESTOQUE.obterAjuste, i),
    revisarEstorno: (i) => ipcRenderer.invoke(CANAIS_ESTORNOS_ESTOQUE.revisarEstorno, i),
    estornar: (i) => ipcRenderer.invoke(CANAIS_ESTORNOS_ESTOQUE.estornar, i),
  },
  correcoesCompras: {
    obterContexto: (i) => ipcRenderer.invoke(CANAIS_CORRECOES_COMPRAS.obterContexto, i),
    listarDocumentos: (i) => ipcRenderer.invoke(CANAIS_CORRECOES_COMPRAS.listarDocumentos, i),
    obterDocumento: (i) => ipcRenderer.invoke(CANAIS_CORRECOES_COMPRAS.obterDocumento, i),
    revisarDevolucao: (i) => ipcRenderer.invoke(CANAIS_CORRECOES_COMPRAS.revisarDevolucao, i),
    revisarCancelamento: (i) => ipcRenderer.invoke(CANAIS_CORRECOES_COMPRAS.revisarCancelamento, i),
    devolver: (i) => ipcRenderer.invoke(CANAIS_CORRECOES_COMPRAS.devolver, i),
    cancelar: (i) => ipcRenderer.invoke(CANAIS_CORRECOES_COMPRAS.cancelar, i),
  },
  exportacoes: {
    exportarExcel: (i) => ipcRenderer.invoke(CANAIS_EXPORTACOES.exportarExcel, i),
    exportarPdf: (i) => ipcRenderer.invoke(CANAIS_EXPORTACOES.exportarPdf, i),
  },
  relatorios: {
    listarMovimentacaoProdutos: (i) =>
      ipcRenderer.invoke(CANAIS_RELATORIOS.listarMovimentacaoProdutos, i),
    listarTotaisPorForma: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.listarTotaisPorForma, i),
    obterResumoGerencial: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.obterResumoGerencial, i),
    obterSeriesVendas: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.obterSeriesVendas, i),
    obterSeriesRecebimentos: (i) =>
      ipcRenderer.invoke(CANAIS_RELATORIOS.obterSeriesRecebimentos, i),
    listarVendas: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.listarVendas, i),
    listarProdutos: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.listarProdutos, i),
    listarClientes: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.listarClientes, i),
    listarMovimentos: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.listarMovimentos, i),
    listarContasReceber: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.listarContasReceber, i),
    listarReembolsos: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.listarReembolsos, i),
    obterResumoEstoque: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.obterResumoEstoque, i),
    listarSaldos: (i) => ipcRenderer.invoke(CANAIS_RELATORIOS.listarSaldos, i),
  },
  financeiro: {
    revisarPagamentoReembolso: (input) =>
      ipcRenderer.invoke(CANAIS_FINANCEIRO.revisarPagamentoReembolso, input),
    pagarReembolso: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.pagarReembolso, input),
    revisarEstornoRecebimento: (input) =>
      ipcRenderer.invoke(CANAIS_FINANCEIRO.revisarEstornoRecebimento, input),
    estornarRecebimento: (input) =>
      ipcRenderer.invoke(CANAIS_FINANCEIRO.estornarRecebimento, input),
    revisarEstornoReembolso: (input) =>
      ipcRenderer.invoke(CANAIS_FINANCEIRO.revisarEstornoReembolso, input),
    estornarReembolso: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.estornarReembolso, input),

    revisarRecebimento: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.revisarRecebimento, input),
    registrarRecebimento: (input) =>
      ipcRenderer.invoke(CANAIS_FINANCEIRO.registrarRecebimento, input),
    listarParcelas: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.listarParcelas, input),
    obterParcela: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.obterParcela, input),
    obterVenda: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.obterVenda, input),
    listarMovimentos: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.listarMovimentos, input),
    obterMovimento: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.obterMovimento, input),
    listarReembolsos: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.listarReembolsos, input),
    obterReembolso: (input) => ipcRenderer.invoke(CANAIS_FINANCEIRO.obterReembolso, input),
  },
  correcoes: {
    revisarEstornoDevolucaoVenda: (input) =>
      ipcRenderer.invoke(CANAIS_CORRECOES.revisarEstornoDevolucaoVenda, input),
    estornarDevolucaoVenda: (input) =>
      ipcRenderer.invoke(CANAIS_CORRECOES.estornarDevolucaoVenda, input),

    revisarDevolucaoVenda: (input) =>
      ipcRenderer.invoke(CANAIS_CORRECOES.revisarDevolucaoVenda, input),
    devolverVenda: (input) => ipcRenderer.invoke(CANAIS_CORRECOES.devolverVenda, input),
    revisarCancelamentoVenda: (input) =>
      ipcRenderer.invoke(CANAIS_CORRECOES.revisarCancelamentoVenda, input),
    cancelarVenda: (input) => ipcRenderer.invoke(CANAIS_CORRECOES.cancelarVenda, input),
    obterContextoVenda: (input) => ipcRenderer.invoke(CANAIS_CORRECOES.obterContextoVenda, input),
    listarDocumentos: (input) => ipcRenderer.invoke(CANAIS_CORRECOES.listarDocumentos, input),
    obterDocumento: (input) => ipcRenderer.invoke(CANAIS_CORRECOES.obterDocumento, input),
  },
  vendas: {
    preverRascunho: (input) => ipcRenderer.invoke(CANAIS_VENDAS.preverRascunho, input),
    listar: (input) => ipcRenderer.invoke(CANAIS_VENDAS.listar, input),
    obter: (input) => ipcRenderer.invoke(CANAIS_VENDAS.obter, input),
    revisarPlano: (input) => ipcRenderer.invoke(CANAIS_VENDAS.revisarPlano, input),
    salvarRascunho: (input) => ipcRenderer.invoke(CANAIS_VENDAS.salvarRascunho, input),
    confirmar: (input) => ipcRenderer.invoke(CANAIS_VENDAS.confirmar, input),
    confirmarComEntrada: (input) => ipcRenderer.invoke(CANAIS_VENDAS.confirmarComEntrada, input),
    descartarRascunho: (input) => ipcRenderer.invoke(CANAIS_VENDAS.descartarRascunho, input),
  },
  compras: {
    preverRascunho: (input) => ipcRenderer.invoke(CANAIS_COMPRAS.preverRascunho, input),
    listar: (input) => ipcRenderer.invoke(CANAIS_COMPRAS.listar, input),
    obter: (input) => ipcRenderer.invoke(CANAIS_COMPRAS.obter, input),
    salvarRascunho: (input) => ipcRenderer.invoke(CANAIS_COMPRAS.salvarRascunho, input),
    confirmar: (input) => ipcRenderer.invoke(CANAIS_COMPRAS.confirmar, input),
    descartarRascunho: (input) => ipcRenderer.invoke(CANAIS_COMPRAS.descartarRascunho, input),
  },
  estoque: {
    listar: (input) => ipcRenderer.invoke(CANAIS_ESTOQUE.listar, input),
    obter: (input) => ipcRenderer.invoke(CANAIS_ESTOQUE.obter, input),
    listarMovimentacoes: (input) => ipcRenderer.invoke(CANAIS_ESTOQUE.listarMovimentacoes, input),
    registrarEntrada: (input) => ipcRenderer.invoke(CANAIS_ESTOQUE.registrarEntrada, input),
    registrarSaida: (input) => ipcRenderer.invoke(CANAIS_ESTOQUE.registrarSaida, input),
    registrarPerda: (input) => ipcRenderer.invoke(CANAIS_ESTOQUE.registrarPerda, input),
    registrarContagem: (input) => ipcRenderer.invoke(CANAIS_ESTOQUE.registrarContagem, input),
  },
  fotos: {
    selecionar: () => ipcRenderer.invoke(CANAIS_FOTOS.selecionar),
    descartar: (token) => ipcRenderer.invoke(CANAIS_FOTOS.descartar, token),
    obter: (input) => ipcRenderer.invoke(CANAIS_FOTOS.obter, input),
    salvar: (command) => ipcRenderer.invoke(CANAIS_FOTOS.salvar, command),
    remover: (command) => ipcRenderer.invoke(CANAIS_FOTOS.remover, command),
  },
  system: { getStatus: () => ipcRenderer.invoke(STATUS_CHANNEL) },
  cadastros: {
    formasPagamento: cadastro(CANAIS_CADASTROS.formasPagamento),
    produtos: cadastro(CANAIS_CADASTROS.produtos),
    marcas: cadastro(CANAIS_CADASTROS.marcas),
    categorias: cadastro(CANAIS_CADASTROS.categorias),
    clientes: cadastro(CANAIS_CADASTROS.clientes),
    fornecedores: cadastro(CANAIS_CADASTROS.fornecedores),
  },
};
contextBridge.exposeInMainWorld('mnrApi', api);
