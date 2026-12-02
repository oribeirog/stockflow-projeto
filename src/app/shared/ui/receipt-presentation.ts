// Presentation only: no balance or persisted financial status is recalculated.
export function receiptPresentation(p: {
  valorOriginalCentavos: number;
  recebimentosCentavos: number;
  abatimentosCentavos: number;
  saldoCentavos: number;
}): { label: string; tone: 'info' | 'success' | 'neutral'; explanation: string } {
  if (p.recebimentosCentavos >= p.valorOriginalCentavos && p.recebimentosCentavos > 0)
    return {
      label: 'Recebido',
      tone: 'success',
      explanation: 'Valor original recebido integralmente.',
    };
  if (p.recebimentosCentavos > 0)
    return {
      label: 'Parcialmente recebido',
      tone: 'info',
      explanation:
        p.saldoCentavos === 0
          ? 'Recebimento parcial; o restante foi liquidado por abatimentos.'
          : 'Parte do valor foi recebida. Consulte o saldo exigível oficial.',
    };
  return {
    label: p.saldoCentavos > 0 ? 'A receber' : 'Sem recebimento',
    tone: 'neutral',
    explanation:
      p.saldoCentavos === 0 && p.abatimentosCentavos > 0
        ? 'Parcela liquidada por abatimentos, sem recebimento de dinheiro.'
        : 'Nenhum recebimento líquido alocado à parcela.',
  };
}
