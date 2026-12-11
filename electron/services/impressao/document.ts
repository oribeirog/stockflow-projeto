import type Database from 'better-sqlite3';
import { createSalesService } from '../vendas';
import { createFinancialQueryService } from '../financeiro-consulta';
import { somar } from '../../domain/comercial';
import {
  PADRAO_IMPRESSAO,
  type PreferenciasImpressao,
  type EstrategiaPapel,
} from '../../../shared/impressao';
import { PrintError } from './preferences';
import { thermalBrand } from './brand';
export interface ReceiptLine {
  kind: 'center' | 'heading' | 'store' | 'small' | 'text' | 'pair' | 'rule' | 'warning';
  text: string;
  value?: string;
}
export interface Receipt {
  lines: ReceiptLine[];
  signature: string;
  layout?: PreferenciasImpressao;
}
export const money = (n: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n / 100);
export const civil = (s: string) => s.slice(0, 10).split('-').reverse().join('/');
const instant = (s: string) =>
  new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(s));
export function testReceipt(now: string): Receipt {
  return {
    signature: 'TESTE',
    lines: [
      { kind: 'heading', text: 'MENARSS — TESTE DE IMPRESSÃO' },
      { kind: 'center', text: 'NÃO É DOCUMENTO FISCAL' },
      { kind: 'text', text: instant(now) },
      { kind: 'rule', text: '' },
      { kind: 'text', text: 'Texto normal: á, é, ã, ç.' },
      { kind: 'heading', text: 'Texto em negrito' },
      { kind: 'center', text: 'Texto centralizado' },
      { kind: 'pair', text: 'Valor com vírgula', value: money(12345) },
      { kind: 'text', text: 'Confira os limites laterais e os valores completos.' },
      { kind: 'rule', text: '' },
      { kind: 'center', text: 'Confira o papel e as margens.' },
    ],
  };
}
export function alignmentReceipt(now: string, p: PreferenciasImpressao): Receipt {
  return {
    signature: 'ALINHAMENTO',
    layout: p,
    lines: [
      { kind: 'heading', text: 'MENARSS — ALINHAMENTO' },
      { kind: 'small', text: instant(now) },
      { kind: 'pair', text: 'ESQUERDA |', value: '| DIREITA' },
      { kind: 'rule', text: '' },
      { kind: 'center', text: '| CENTRO |' },
      { kind: 'pair', text: 'Valor de teste', value: money(125090) },
      { kind: 'pair', text: 'Valor máximo de teste', value: money(9000000000000) },
      { kind: 'rule', text: '' },
      {
        kind: 'text',
        text: `Bobina ${p.larguraMm} mm; área útil ${p.larguraUtilMm} mm; margem esquerda ${p.margemEsquerdaMm} mm; deslocamento ${p.deslocamentoMm} mm.`,
      },
      {
        kind: 'text',
        text: 'Confira ambas as bordas. Ajustar não imprime: execute uma tentativa por vez.',
      },
    ],
  };
}
export function saleReceipt(
  db: Database.Database,
  version: string,
  id: number,
  second: boolean,
  p: PreferenciasImpressao,
  now: string,
): Receipt {
  return db.transaction(() => {
    const d = createSalesService(db, version).obter(id);
    if (!['CONFIRMADO', 'ESTORNADO'].includes(d.estado))
      throw new PrintError(
        'INVALID_STATE',
        'Comprovante disponível somente para venda confirmada ou estornada.',
      );
    const financial = createFinancialQueryService(db),
      f = financial.obterVenda(id).resumo;
    const groups = new Map<string, { period: string; name: string; amount: number }>();
    let after = 0,
      seen = 0;
    for (;;) {
      const page = financial.listarMovimentos({ vendaId: id, aposId: after, limite: 200 });
      for (const m of page.itens) {
        after = m.id;
        if (++seen > 20000)
          throw new PrintError(
            'PRINT_LIMIT',
            'Histórico extenso demais para este comprovante. Consulte o Financeiro.',
          );
        if (m.estornadoPorId !== null || m.natureza === 'ESTORNO_FINANCEIRO') continue;
        const period =
          m.natureza === 'REEMBOLSO_CLIENTE'
            ? 'Reembolso'
            : m.operacaoId === d.operacaoConfirmacaoId
              ? 'Na confirmação'
              : 'Posterior';
        const key = JSON.stringify([period, m.formaHistorica]),
          old = groups.get(key);
        groups.set(key, {
          period,
          name: m.formaHistorica,
          amount: somar([old?.amount ?? 0, m.valorCentavos]),
        });
      }
      if (!page.temMais) break;
    }
    if (
      somar([...groups.values()].filter((g) => g.period !== 'Reembolso').map((g) => g.amount)) !==
        f.recebidoLiquidoCentavos ||
      somar([...groups.values()].filter((g) => g.period === 'Reembolso').map((g) => g.amount)) !==
        f.reembolsoPagoLiquidoCentavos
    )
      throw new PrintError(
        'PRINT_DATA',
        'Não foi possível conferir os recebimentos oficiais. Consulte o Financeiro.',
      );
    const lines: ReceiptLine[] = [],
      line = (kind: ReceiptLine['kind'], text: string, value?: string) =>
        lines.push({ kind, text, ...(value === undefined ? {} : { value }) });
    if (second) {
      line('warning', '2ª VIA — REIMPRESSÃO');
      line('small', 'Reimpressão: ' + instant(now));
    }
    if (p.estabelecimento) line('store', p.estabelecimento);
    line('heading', 'COMPROVANTE DE VENDA');
    line('center', 'NÃO É DOCUMENTO FISCAL');
    line('rule', '');
    line('text', 'Venda: ' + d.numero);
    const confirmed = d.confirmadoEm ? new Date(d.confirmadoEm) : null;
    const localDay =
      confirmed &&
      [
        confirmed.getFullYear(),
        String(confirmed.getMonth() + 1).padStart(2, '0'),
        String(confirmed.getDate()).padStart(2, '0'),
      ].join('-');
    if (localDay === d.dataComercial) line('text', 'Data: ' + instant(d.confirmadoEm!));
    else {
      line('text', 'Data comercial: ' + civil(d.dataComercial));
      if (d.confirmadoEm) line('small', 'Confirmada: ' + instant(d.confirmadoEm));
    }
    if (d.contraparteNome) line('text', 'Cliente: ' + d.contraparteNome);
    if (d.estado === 'ESTORNADO') line('warning', 'VENDA CANCELADA / ESTORNADA');
    else if (f.valorComercialLiquidoCentavos === 0 && f.abatimentosDividaCentavos > 0)
      line('warning', 'VENDA INTEGRALMENTE ABATIDA POR CORREÇÕES');
    line('rule', '');
    for (const i of d.itens) {
      line('text', i.descricaoHistorica ?? 'Descrição histórica indisponível');
      line(
        'pair',
        `${i.quantidade} ${i.unidadeHistorica ?? 'UN'} × ${money(i.valorUnitarioCentavos)}`,
        money(i.valorLiquidoCentavos),
      );
      if (i.descontoItemCentavos) line('pair', 'Desconto do item', money(i.descontoItemCentavos));
      if (i.descontoGlobalRateadoCentavos)
        line('pair', 'Desc. global rateado', money(i.descontoGlobalRateadoCentavos));
    }
    line('rule', '');
    if (
      d.descontoItensCentavos ||
      d.descontoGlobalCentavos ||
      d.freteCentavos ||
      d.despesasDiretasCentavos
    )
      line('pair', 'Subtotal', money(d.subtotalCentavos));
    if (d.descontoItensCentavos)
      line('pair', 'Descontos dos itens', money(d.descontoItensCentavos));
    if (d.descontoGlobalCentavos) line('pair', 'Desconto global', money(d.descontoGlobalCentavos));
    if (d.freteCentavos) line('pair', 'Frete', money(d.freteCentavos));
    if (d.despesasDiretasCentavos)
      line('pair', 'Despesas diretas', money(d.despesasDiretasCentavos));
    line('pair', 'TOTAL', money(d.totalCentavos));
    if (d.modalidadeVenda === 'A_PRAZO') line('heading', 'VENDA A PRAZO');
    line('rule', '');
    const updated =
      [...groups.values()].some((g) => g.period !== 'Na confirmação') ||
      f.estornosRecebimentoCentavos ||
      f.abatimentosDividaCentavos ||
      f.reembolsosPendentesCentavos;
    if (updated)
      line('small', second ? 'Financeiro atualizado nesta via.' : 'Financeiro em ' + instant(now));
    const payments = new Map<string, number>();
    for (const g of groups.values()) {
      if (g.period === 'Reembolso') continue;
      const label = updated
        ? `${g.period === 'Posterior' ? 'Recebido depois' : 'Na venda'} · ${g.name}`
        : d.modalidadeVenda === 'A_PRAZO'
          ? `Recebido · ${g.name}`
          : g.name;
      payments.set(label, somar([payments.get(label) ?? 0, g.amount]));
    }
    for (const [label, amount] of payments) line('pair', label, money(amount));
    if (!groups.size) line('text', 'Nenhum pagamento efetivo registrado.');
    if (f.estornosRecebimentoCentavos)
      line('pair', 'Recebimentos estornados', money(f.estornosRecebimentoCentavos));
    if (f.abatimentosDividaCentavos)
      line('pair', 'Abatimentos por correções', money(f.abatimentosDividaCentavos));
    if (f.valorComercialLiquidoCentavos !== d.totalCentavos)
      line('pair', 'Total após correções', money(f.valorComercialLiquidoCentavos));
    if (f.reembolsoPagoLiquidoCentavos)
      line('pair', 'Reembolsos pagos (líquidos)', money(f.reembolsoPagoLiquidoCentavos));
    if (f.reembolsosPendentesCentavos)
      line('pair', 'Reembolso pendente', money(f.reembolsosPendentesCentavos));
    if (f.saldoReceberCentavos) line('pair', 'SALDO PENDENTE', money(f.saldoReceberCentavos));
    const pending = d.parcelasFinanceiras.filter((q) => q.saldoCentavos > 0);
    if (d.modalidadeVenda === 'A_PRAZO' && pending.length) {
      line('heading', 'PARCELAS EM ABERTO');
      for (const q of pending)
        line(
          'pair',
          `${q.numero}/${d.parcelasFinanceiras.length} — ${civil(q.vencimento)}`,
          money(q.saldoCentavos),
        );
    }
    line('rule', '');
    if (p.mensagemFinal) line('center', p.mensagemFinal);
    line('small', 'Emitido por MENARSS');
    // Snapshot signature excludes only presentation timestamps, not financial state.
    return {
      lines,
      layout: p,
      signature: JSON.stringify({ d, f, groups: [...groups.values()], p }),
    };
  })();
}
const escape = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
export function receiptHtml(r: Receipt, strategy: EstrategiaPapel = 'PAPEL_PERSONALIZADO'): string {
  const p = r.layout ?? PADRAO_IMPRESSAO;
  const logo = p.exibirLogo ? thermalBrand() : '';
  const valueHtml = (value: string) =>
    escape(value)
      .replace(/(R\$)[\s\u00a0]+([\d.,]+)/g, '$1 <span class="amount">$2</span>')
      .replace(/\b\d{2}\/\d{2}\/\d{4}\b/g, '<span class="amount">$&</span>');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>MENARSS — Comprovante não fiscal</title><style>
  @page{${strategy === 'PAPEL_PERSONALIZADO' ? `size:${p.larguraMm}mm auto;` : ''}margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;width:${p.larguraMm}mm;color:#000;background:#fff}
  html{scrollbar-width:none}::-webkit-scrollbar{display:none}body{font:9pt/1.3 Arial,sans-serif}article{width:${p.larguraUtilMm}mm;margin-left:${p.margemEsquerdaMm + p.deslocamentoMm}mm;padding:2mm 0 4mm;overflow-wrap:anywhere}p{margin:0 0 1mm;white-space:pre-wrap}
  .store,.heading,.warning{font-weight:700;text-align:center}.store{font-size:12pt}.heading{font-size:9pt}.small{font-size:8pt;text-align:center}.center{text-align:center}.warning{border:1px solid #000;padding:1mm}
  .brand{margin:0 auto 1.5mm;width:90%;max-width:38mm}.brand svg{display:block;width:100%;height:auto}
  .rule{border-top:1px dashed #000;margin:1.5mm 0}.pair{display:flex;flex-wrap:wrap;gap:0 1mm;align-items:baseline}.label{flex:1 1 45%;min-width:24mm;max-width:100%}
  .value{max-width:100%;margin-left:auto;text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:normal;white-space:normal}.amount{white-space:nowrap}p{break-inside:avoid}
  </style></head><body><article>${logo ? `<div class="brand">${logo}</div>` : ''}${r.lines.map((l) => (l.kind === 'rule' ? '<div class="rule"></div>' : l.kind === 'pair' ? `<p class="pair"><span class="label">${valueHtml(l.text)}</span><strong class="value">${valueHtml(l.value ?? '')}</strong></p>` : `<p class="${l.kind}">${escape(l.text)}</p>`)).join('')}</article></body></html>`;
}
export const receiptText = (r: Receipt) =>
  r.lines
    .map((l) =>
      l.kind === 'rule'
        ? '------------------------------'
        : l.text + (l.value ? ' | ' + l.value : ''),
    )
    .join('\n');
