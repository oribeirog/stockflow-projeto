// Civil dates are nullable; existing rows remain NULL and all IDs/links are retained.
export const nascimentoV7 = {
  version: 7,
  name: '0007-data-nascimento',
  sql: `
ALTER TABLE clientes ADD COLUMN data_nascimento TEXT CHECK (
  data_nascimento IS NULL OR (
    length(data_nascimento) = 10 AND
    data_nascimento GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND
    substr(data_nascimento, 1, 4) BETWEEN '0001' AND '9999' AND
    date(data_nascimento, '+0 days') IS NOT NULL AND
    date(data_nascimento, '+0 days') = data_nascimento
  )
);
ALTER TABLE fornecedores ADD COLUMN data_nascimento TEXT CHECK (
  data_nascimento IS NULL OR (
    length(data_nascimento) = 10 AND
    data_nascimento GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND
    substr(data_nascimento, 1, 4) BETWEEN '0001' AND '9999' AND
    date(data_nascimento, '+0 days') IS NOT NULL AND
    date(data_nascimento, '+0 days') = data_nascimento
  )
);
`,
} as const;
