import type { IconName } from './icon';
export type StatusTone = 'neutral' | 'success' | 'warning' | 'error' | 'info';
const statuses: Record<string, { label: string; tone: StatusTone; icon: IconName }> = {
  RASCUNHO: { label: 'Rascunho', tone: 'neutral', icon: 'info' },
  CONFIRMADO: { label: 'Confirmado', tone: 'success', icon: 'check' },
  DESCARTADO: { label: 'Descartado', tone: 'neutral', icon: 'info' },
  ESTORNADO: { label: 'Estornado', tone: 'warning', icon: 'info' },
  PENDENTE: { label: 'Pendente', tone: 'warning', icon: 'clock' },
  PARCIALMENTE_PAGO: { label: 'Parcialmente paga', tone: 'info', icon: 'clock' },
  QUITADO: { label: 'Quitada', tone: 'success', icon: 'check' },
  VENCIDO: { label: 'Vencida', tone: 'error', icon: 'warning' },
};
export function statusPresentation(status: string) {
  return Object.hasOwn(statuses, status)
    ? statuses[status]
    : { label: status, tone: 'neutral' as StatusTone, icon: 'info' as IconName };
}
// Display only: never parses filter input or changes an internal commercial date.
export function commercialDate(value: string): string {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return parts ? `${parts[3]}/${parts[2]}/${parts[1]}` : value;
}

const operations: Record<string, string> = {
  RECEBIMENTO_CLIENTE: 'Recebimento de cliente',
  REEMBOLSO_CLIENTE: 'Reembolso ao cliente',
  ESTORNO_FINANCEIRO: 'Estorno financeiro',
  DEVOLUCAO: 'Devolução',
  ESTORNO_DEVOLUCAO: 'Estorno de devolução',
  CANCELAMENTO: 'Cancelamento',
  DEVOLUCAO_VENDA: 'Devolução de venda',
  CANCELAMENTO_VENDA: 'Cancelamento de venda',
  DEVOLUCAO_COMPRA: 'Devolução de compra',
  CANCELAMENTO_COMPRA: 'Cancelamento de compra',
  APLICACAO: 'Aplicação',
  SAIDA: 'Saída',
  PERDA_DEVOLUCAO: 'Perda na devolução',
  REVERSAO_ENTRADA: 'Reversão de entrada',
  REVERSAO_SAIDA: 'Reversão de saída',
};
export function operationLabel(code: string) {
  return (
    operations[code] ??
    statuses[code]?.label ??
    code.charAt(0) + code.slice(1).toLowerCase().replaceAll('_', ' ')
  );
}
export function plural(n: number, one: string, many = one + 's') {
  return n + ' ' + (n === 1 ? one : many);
}
