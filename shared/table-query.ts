// Read-only query contract. Field names are validated against each table's allowlist.
export interface ColumnFilter {
  text?: string;
  option?: string;
  min?: number | string;
  max?: number | string;
}
export interface TableQuery {
  sort?: { field: string; direction: 'asc' | 'desc' };
  filters?: Record<string, ColumnFilter>;
}
export interface ColumnDefinition {
  key: string;
  label: string;
  type: 'text' | 'option' | 'date' | 'money' | 'quantity';
  signed?: boolean;
  options?: readonly { value: string; label: string }[];
}
export const MOVEMENT_COLUMNS: readonly ColumnDefinition[] = [
  { key: 'id', label: 'Movimento', type: 'quantity' },
  {
    key: 'natureza',
    label: 'Natureza',
    type: 'option',
    options: [
      { value: 'RECEBIMENTO_CLIENTE', label: 'Recebimento de cliente' },
      { value: 'REEMBOLSO_CLIENTE', label: 'Reembolso de cliente' },
      { value: 'ESTORNO_FINANCEIRO', label: 'Estorno financeiro' },
    ],
  },
  { key: 'forma', label: 'Forma histórica', type: 'text' },
  { key: 'data', label: 'Data efetiva', type: 'date' },
  { key: 'valor', label: 'Valor', type: 'money' },
];
export const STOCK_HISTORY_COLUMNS: readonly ColumnDefinition[] = [
  { key: 'id', label: 'Identificação', type: 'quantity' },
  { key: 'quantidadeDelta', label: 'Quantidade / valor', type: 'quantity', signed: true },
  { key: 'quantidadeApos', label: 'Saldo posterior', type: 'quantity' },
  { key: 'data', label: 'Datas e justificativa', type: 'date' },
];
const choices = (values: readonly (readonly [string, string])[]) =>
  values.map(([value, label]) => ({ value, label }));
const states = choices([
  ['RASCUNHO', 'Rascunho'],
  ['CONFIRMADO', 'Confirmado'],
  ['DESCARTADO', 'Descartado'],
  ['ESTORNADO', 'Estornado'],
]);
export const SALE_COLUMNS: readonly ColumnDefinition[] = [
  { key: 'numero', label: 'Venda', type: 'text' },
  { key: 'data', label: 'Data', type: 'date' },
  { key: 'pessoa', label: 'Cliente', type: 'text' },
  { key: 'estado', label: 'Estado', type: 'option', options: states },
  {
    key: 'modalidade',
    label: 'Modalidade',
    type: 'option',
    options: choices([
      ['A_VISTA', 'À vista'],
      ['A_PRAZO', 'A prazo'],
      ['', 'Não definida'],
    ]),
  },
  { key: 'total', label: 'Total', type: 'money' },
];
export const PURCHASE_COLUMNS: readonly ColumnDefinition[] = SALE_COLUMNS.filter(
  (c) => c.key !== 'modalidade',
).map((c) => ({
  ...c,
  label: c.key === 'numero' ? 'Compra' : c.key === 'pessoa' ? 'Fornecedor' : c.label,
}));
export const PRODUCT_COLUMNS: readonly ColumnDefinition[] = [
  { key: 'nome', label: 'Produto', type: 'text' },
  { key: 'marca', label: 'Marca', type: 'option' },
  { key: 'categoria', label: 'Categoria', type: 'option' },
  {
    key: 'unidade',
    label: 'Unidade',
    type: 'option',
    options: choices(['UN', 'CX', 'PCT', 'KIT', 'PAR', 'FR'].map((s) => [s, s])),
  },
  { key: 'preco', label: 'Preço', type: 'money' },
  { key: 'saldoEstoque', label: 'Estoque', type: 'quantity' },
  {
    key: 'ativo',
    label: 'Situação',
    type: 'option',
    options: choices([
      ['1', 'Ativo'],
      ['0', 'Inativo'],
    ]),
  },
];
export const STOCK_COLUMNS: readonly ColumnDefinition[] = [
  { key: 'nome', label: 'Produto', type: 'text' },
  { key: 'quantidade', label: 'Disponível / mínimo', type: 'quantity' },
  { key: 'custo', label: 'Custo médio', type: 'money' },
  { key: 'valor', label: 'Valor do saldo', type: 'money' },
];
export const STOCK_CONDITION: ColumnDefinition = {
  key: 'condicao',
  label: 'Condição do estoque',
  type: 'option',
  options: choices([
    ['zero', 'Sem estoque'],
    ['baixo', 'Abaixo do mínimo'],
    ['regular', 'No mínimo ou acima'],
  ]),
};
export const INSTALLMENT_COLUMNS: readonly ColumnDefinition[] = [
  { key: 'numero', label: 'Parcela / venda', type: 'text' },
  { key: 'pessoa', label: 'Cliente', type: 'text' },
  { key: 'data', label: 'Vencimento', type: 'date' },
  {
    key: 'identificacao',
    label: 'Identificação',
    type: 'option',
    options: choices([
      ['entrada', 'Entrada da confirmação'],
      ['vista', 'Pagamento à vista'],
      ['regular', 'Regular'],
    ]),
  },
  {
    key: 'estado',
    label: 'Situação',
    type: 'option',
    options: choices([
      ['aberto', 'Em aberto'],
      ['vencido', 'Vencida'],
      ['quitado', 'Quitada'],
    ]),
  },
  {
    key: 'recebimento',
    label: 'Recebimento',
    type: 'option',
    options: choices([
      ['nenhum', 'A receber'],
      ['parcial', 'Parcialmente recebido'],
      ['integral', 'Recebido'],
      ['sem', 'Sem recebimento'],
    ]),
  },
  ...[
    ['original', 'Original'],
    ['recebido', 'Valor recebido'],
    ['abatido', 'Descontos / Abat.'],
    ['saldo', 'Em aberto'],
  ].map(([key, label]) => ({ key, label, type: 'money' as const })),
];
export const REFUND_COLUMNS: readonly ColumnDefinition[] = [
  { key: 'numero', label: 'Obrigação / venda', type: 'text' },
  { key: 'pessoa', label: 'Cliente', type: 'text' },
  { key: 'data', label: 'Data efetiva', type: 'date' },
  {
    key: 'estado',
    label: 'Situação',
    type: 'option',
    options: choices([
      ['CONFIRMADO', 'Ativa'],
      ['ESTORNADO', 'Anulada por estorno da correção'],
    ]),
  },
  ...[
    ['original', 'Original'],
    ['pagamentos', 'Pagamentos registrados'],
    ['estornos', 'Estornos'],
    ['pago', 'Pago líquido'],
    ['saldo', 'Pendente exigível'],
  ].map(([key, label]) => ({ key, label, type: 'money' as const })),
];
