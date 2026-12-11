// Reviewed channel inventory, enforced by the main registrar in non-development builds.
// New channels fail closed until explicitly classified and tested.
import { LICENSE_BUILD_PROFILE } from './build-profile';
export const LICENSE_ACCESS_MODE =
  LICENSE_BUILD_PROFILE.kind === 'development' ? 'preparation' : 'enforced';
export type LicenseOperationClass =
  | 'commercial-write'
  | 'query'
  | 'recovery'
  | 'export-recovery'
  | 'activation'
  | 'support';
export const LICENSE_OPERATION_CLASSES: Readonly<Record<string, LicenseOperationClass>> =
  Object.freeze({
    'impressao:estado': 'support',
    'impressao:configurar': 'support',
    'impressao:prever': 'query',
    'impressao:imprimir': 'export-recovery',
    'impressao:testar': 'support',
    'backup-recorrente:estado': 'recovery',
    'backup-recorrente:utilizar': 'recovery',
    'backup-recorrente:selecionar-pasta': 'recovery',
    'backup-recorrente:configurar': 'recovery',
    'backup-recorrente:executar': 'recovery',
    'backup-recorrente:adiar': 'recovery',
    'backup:estado': 'recovery',
    'backup:criar': 'recovery',
    'backup:selecionar': 'recovery',
    'backup:descartar': 'recovery',
    'backup:restaurar': 'recovery',
    'backup:abrir-protecoes': 'recovery',
    'cadastros:formas-pagamento:listar': 'query',
    'cadastros:formas-pagamento:obter': 'query',
    'cadastros:formas-pagamento:salvar': 'commercial-write',
    'cadastros:produtos:listar': 'query',
    'cadastros:produtos:obter': 'query',
    'cadastros:produtos:salvar': 'commercial-write',
    'cadastros:marcas:listar': 'query',
    'cadastros:marcas:obter': 'query',
    'cadastros:marcas:salvar': 'commercial-write',
    'cadastros:categorias:listar': 'query',
    'cadastros:categorias:obter': 'query',
    'cadastros:categorias:salvar': 'commercial-write',
    'cadastros:clientes:listar': 'query',
    'cadastros:clientes:obter': 'query',
    'cadastros:clientes:salvar': 'commercial-write',
    'cadastros:fornecedores:listar': 'query',
    'cadastros:fornecedores:obter': 'query',
    'cadastros:fornecedores:salvar': 'commercial-write',
    'compras:listar': 'query',
    'compras:obter': 'query',
    'compras:salvar-rascunho': 'commercial-write',
    'compras:prever-rascunho': 'query',
    'compras:confirmar': 'commercial-write',
    'compras:descartar-rascunho': 'commercial-write',
    'system:get-status': 'support',
    'correcoes-compras:obter-contexto': 'query',
    'correcoes-compras:listar-documentos': 'query',
    'correcoes-compras:obter-documento': 'query',
    'correcoes-compras:revisar-devolucao': 'query',
    'correcoes-compras:revisar-cancelamento': 'query',
    'correcoes-compras:devolver': 'commercial-write',
    'correcoes-compras:cancelar': 'commercial-write',
    'correcoes:revisar-estorno-devolucao-venda': 'query',
    'correcoes:estornar-devolucao-venda': 'commercial-write',
    'correcoes:revisar-devolucao-venda': 'query',
    'correcoes:devolver-venda': 'commercial-write',
    'correcoes:revisar-cancelamento-venda': 'query',
    'correcoes:cancelar-venda': 'commercial-write',
    'correcoes:obter-contexto-venda': 'query',
    'correcoes:listar-documentos': 'query',
    'correcoes:obter-documento': 'query',
    'estoque:listar': 'query',
    'estoque:obter': 'query',
    'estoque:listar-movimentacoes': 'query',
    'estoque:registrar-entrada': 'commercial-write',
    'estoque:registrar-saida': 'commercial-write',
    'estoque:registrar-perda': 'commercial-write',
    'estoque:registrar-contagem': 'commercial-write',
    'estornos-estoque:obter-ajuste': 'query',
    'estornos-estoque:revisar': 'query',
    'estornos-estoque:estornar': 'commercial-write',
    'exportacoes:excel': 'export-recovery',
    'exportacoes:pdf': 'export-recovery',
    'financeiro:revisar-pagamento-reembolso': 'query',
    'financeiro:pagar-reembolso': 'commercial-write',
    'financeiro:revisar-estorno-recebimento': 'query',
    'financeiro:estornar-recebimento': 'commercial-write',
    'financeiro:revisar-estorno-reembolso': 'query',
    'financeiro:estornar-reembolso': 'commercial-write',
    'financeiro:revisar-recebimento': 'query',
    'financeiro:registrar-recebimento': 'commercial-write',
    'financeiro:listar-parcelas': 'query',
    'financeiro:obter-parcela': 'query',
    'financeiro:obter-venda': 'query',
    'financeiro:listar-movimentos': 'query',
    'financeiro:obter-movimento': 'query',
    'financeiro:listar-reembolsos': 'query',
    'financeiro:obter-reembolso': 'query',
    'fotos:selecionar': 'commercial-write',
    'fotos:descartar': 'support',
    'fotos:obter': 'query',
    'fotos:salvar': 'commercial-write',
    'fotos:remover': 'commercial-write',
    'catalogo-planilha:modelo': 'export-recovery',
    'catalogo-planilha:exportar': 'export-recovery',
    'catalogo-planilha:selecionar': 'query',
    'catalogo-planilha:confirmar': 'commercial-write',
    'catalogo-planilha:descartar': 'support',
    'relatorios:listar-movimentacao-produtos': 'query',
    'relatorios:listar-totais-por-forma': 'query',
    'relatorios:obter-resumo-gerencial': 'query',
    'relatorios:obter-series-vendas': 'query',
    'relatorios:obter-series-recebimentos': 'query',
    'relatorios:listar-vendas': 'query',
    'relatorios:listar-produtos': 'query',
    'relatorios:listar-clientes': 'query',
    'relatorios:listar-movimentos': 'query',
    'relatorios:listar-contas-receber': 'query',
    'relatorios:listar-reembolsos': 'query',
    'relatorios:obter-resumo-estoque': 'query',
    'relatorios:listar-saldos': 'query',
    'vendas:listar': 'query',
    'vendas:prever-rascunho': 'query',
    'vendas:obter': 'query',
    'vendas:salvar-rascunho': 'commercial-write',
    'vendas:revisar-plano': 'query',
    'vendas:confirmar': 'commercial-write',
    'vendas:confirmar-com-entrada': 'commercial-write',
    'vendas:descartar-rascunho': 'commercial-write',
    'licenca:consultar': 'activation',
    'licenca:copiar-codigo': 'activation',
    'licenca:importar': 'activation',
  });
export function licenseAccessDecision(
  channel: string,
  licensed: boolean,
  mode: 'preparation' | 'enforced' = LICENSE_ACCESS_MODE,
): {
  allowed: boolean;
  reason: 'preparation' | 'licensed' | 'recovery-or-query' | 'license-required' | 'unclassified';
} {
  if (mode === 'preparation') return { allowed: true, reason: 'preparation' };
  const category = Object.hasOwn(LICENSE_OPERATION_CLASSES, channel)
    ? LICENSE_OPERATION_CLASSES[channel]
    : undefined;
  if (!category) return { allowed: false, reason: 'unclassified' };
  if (category !== 'commercial-write') return { allowed: true, reason: 'recovery-or-query' };
  return licensed
    ? { allowed: true, reason: 'licensed' }
    : { allowed: false, reason: 'license-required' };
}
