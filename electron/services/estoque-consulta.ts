import { STOCK_HISTORY_COLUMNS } from '../../shared/table-query';
import { barcodeSearch } from './barcode-search';
import { STOCK_COLUMNS, STOCK_CONDITION } from '../../shared/table-query';
import { columnSql, sqlColumns, registerTableFunctions } from './table-query';
import type Database from 'better-sqlite3';
import type { PaginaEstoque, ProdutoEstoque, PaginaMovimentacoes } from '../../shared/estoque-ipc';
import {
  active,
  identifier,
  integer,
  nameKey,
  optionalText,
  record,
  CadastroError,
  text,
} from './catalog-validation';
import { createStockService } from './estoque';

const fields = `p.id AS produtoId,p.nome,p.sku,p.codigo_barras AS codigoBarras,p.unidade_comercial AS unidadeComercial,p.ativo,p.estoque_minimo AS estoqueMinimo,
  s.quantidade,s.valor_total_centavos AS valorTotalCentavos,s.versao`;
type Stored = Omit<ProdutoEstoque, 'ativo' | 'baixo' | 'custoMedioDecimal'> & { ativo: number };
function dto(row: Stored): ProdutoEstoque {
  const q = BigInt(row.quantidade),
    v = BigInt(row.valorTotalCentavos);
  const cents = q === 0n ? null : (2n * v + q) / (2n * q);
  const digits = cents?.toString().padStart(3, '0');
  return {
    ...row,
    ativo: row.ativo === 1,
    baixo: row.quantidade < row.estoqueMinimo,
    custoMedioDecimal: digits ? digits.slice(0, -2) + ',' + digits.slice(-2) : null,
  };
}

// Read side only. Existing stock writers and official costing remain unchanged.
export function createStockQueryService(db: Database.Database, version: string) {
  registerTableFunctions(db);
  db.function('mnr_nome_chave', { deterministic: true }, nameKey);
  const stock = createStockService(db, version);
  function obter(input: unknown): ProdutoEstoque {
    const id = identifier(input);
    stock.consultarSaldo(id);
    return dto(
      db
        .prepare(
          `SELECT ${fields} FROM produtos p JOIN saldos_estoque s ON s.produto_id=p.id WHERE p.id=?`,
        )
        .get(id) as Stored,
    );
  }
  return {
    obter: (input: unknown) => db.transaction(() => obter(input))(),
    listar: (input: unknown): PaginaEstoque => {
      const f = record(input, [
        'busca',
        'ativo',
        'somenteBaixo',
        'limite',
        'deslocamento',
        'tabela',
        'codigoBarrasExato',
      ]);
      const texto = optionalText(f['busca'], 'busca', 200) ?? '';
      const exact =
        f['codigoBarrasExato'] === undefined
          ? undefined
          : text(f['codigoBarrasExato'], 'codigoBarrasExato', 128);
      const busca = nameKey(texto);
      const ativo = active(f['ativo']);
      const baixo = active(f['somenteBaixo']) ?? false;
      const limite = f['limite'] === undefined ? 25 : integer(f['limite'], 'limite', 1, 200);
      const offset =
        f['deslocamento'] === undefined
          ? 0
          : integer(f['deslocamento'], 'deslocamento', 0, 1_000_000_000);
      const columns = sqlColumns(STOCK_COLUMNS, [
        'p.nome',
        's.quantidade',
        'mnr_custo_centavos(s.valor_total_centavos,s.quantidade)',
        's.valor_total_centavos',
      ]);
      columns['condicao'] = {
        definition: STOCK_CONDITION,
        optionPredicates: {
          zero: 's.quantidade=0',
          baixo: 's.quantidade<p.estoque_minimo',
          regular: 's.quantidade>=p.estoque_minimo',
        },
        expression:
          "CASE WHEN s.quantidade=0 THEN 'zero' WHEN s.quantidade<p.estoque_minimo THEN 'baixo' ELSE 'regular' END",
      };
      columns['minimo'] = {
        definition: { key: 'minimo', label: 'Estoque mínimo', type: 'quantity' },
        expression: 'p.estoque_minimo',
      };
      const query = columnSql(f['tabela'], columns, 'p.nome,p.id');
      const barcode = barcodeSearch('p.codigo_barras', texto);
      const params = {
        ...query.params,
        ...barcode.params,
        ...(exact === undefined ? {} : { barcodeExact: exact }),
      };
      const from = `FROM produtos p JOIN saldos_estoque s ON s.produto_id=p.id
        WHERE (instr(mnr_nome_chave(p.nome || char(32) || p.sku),?)>0 OR ${barcode.where})
        AND (? IS NULL OR p.ativo=?) AND (?=0 OR s.quantidade<p.estoque_minimo)
        ${exact === undefined ? '' : 'AND p.codigo_barras=@barcodeExact'} ${query.where}`;
      const args = [
        busca,
        ativo === undefined ? null : Number(ativo),
        ativo === undefined ? null : Number(ativo),
        Number(baixo),
      ];
      return db.transaction(() => {
        const rows = db
          .prepare(
            `SELECT ${fields} ${from} ORDER BY ${barcode.order}${query.order} LIMIT ? OFFSET ?`,
          )
          .all(params, ...args, limite + 1, offset) as Stored[];
        let total = 0n;
        // Avoid SQLite SUM overflow and Number precision loss across many products.
        for (const row of db
          .prepare(`SELECT s.valor_total_centavos AS valor ${from}`)
          .iterate(params, ...args) as Iterable<{ valor: number }>)
          total += BigInt(row.valor);
        return {
          itens: rows.slice(0, limite).map(dto),
          temMais: rows.length > limite,
          valorTotalFiltradoCentavos: total.toString(),
        };
      })();
    },
    listarMovimentacoes: (input: unknown): PaginaMovimentacoes => {
      const f = record(input, ['produtoId', 'aposId', 'limite', 'tabela', 'deslocamento']);
      if (f['tabela'] === undefined && f['deslocamento'] !== undefined)
        throw new CadastroError(
          'VALIDATION',
          'Informe a consulta de colunas para paginar por posição.',
        );
      const id = identifier(f['produtoId']);
      const after =
        f['aposId'] === undefined ? 0 : integer(f['aposId'], 'aposId', 0, Number.MAX_SAFE_INTEGER);
      const limit = f['limite'] === undefined ? 25 : integer(f['limite'], 'limite', 1, 200);
      return db.transaction(() => {
        const table = columnSql(
          f['tabela'],
          sqlColumns(STOCK_HISTORY_COLUMNS, [
            'id',
            'quantidade_delta',
            'quantidade_apos',
            'data_efetiva',
          ]),
          'data_efetiva DESC,id',
        );
        const offset =
          f['deslocamento'] === undefined
            ? 0
            : integer(f['deslocamento'], 'deslocamento', 0, 1_000_000_000);
        if (f['tabela'] !== undefined && f['aposId'] !== undefined)
          throw new CadastroError('VALIDATION', 'Consulta incompatível');
        const selected =
          f['tabela'] === undefined
            ? stock.listarMovimentacoes(id, { aposId: after, limite: limit })
            : (db
                .prepare(
                  `SELECT id,produto_id AS produtoId,natureza,quantidade_delta AS quantidadeDelta,valor_delta_centavos AS valorDeltaCentavos,quantidade_apos AS quantidadeApos,valor_apos_centavos AS valorAposCentavos,versao_apos AS versaoApos,motivo,data_efetiva AS dataEfetiva,registrado_em AS registradoEm,operacao_id AS operacaoId,movimentacao_origem_id AS movimentacaoOrigemId FROM movimentacoes_estoque WHERE produto_id=? ${table.where} ORDER BY ${table.order} LIMIT ? OFFSET ?`,
                )
                .all(table.params, id, limit + 1, offset) as ReturnType<
                typeof stock.listarMovimentacoes
              >);
        const rows = selected.slice(0, limit);
        const itens = rows.map((row) => {
          const { tipo } = db
            .prepare('SELECT tipo FROM operacoes WHERE id=?')
            .get(row.operacaoId) as { tipo: string };
          return {
            ajusteManual:
              ['AJUSTE_ENTRADA', 'AJUSTE_SAIDA', 'PERDA'].includes(row.natureza) &&
              ['ESTOQUE_CONTAGEM', `ESTOQUE_${row.natureza}`].includes(tipo),
            ajusteOrigemId: tipo === 'CORRECAO_ESTORNAR_AJUSTE' ? row.movimentacaoOrigemId : null,
            ...row,
            contagem: tipo === 'ESTOQUE_CONTAGEM',
          };
        });
        const last = rows.at(-1)?.id ?? after;
        const temMais = !!db
          .prepare('SELECT 1 FROM movimentacoes_estoque WHERE produto_id=? AND id>? LIMIT 1')
          .get(id, last);
        return {
          itens,
          temMais: f['tabela'] === undefined ? temMais : selected.length > limit,
          proximoId: last,
        };
      })();
    },
  };
}
