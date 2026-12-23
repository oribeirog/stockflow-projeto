import { documentKind } from '../../shared/ui/input-masks';
import type { EntradaPessoa, Pessoa } from '../../../../shared/catalogos';
import { dataNascimentoCivil, documentoCanonico } from '../../../../shared/pessoa-values';

export const camposPessoa = [
  { key: 'nome', label: 'Nome', max: 200, required: true },
  { key: 'documento', label: 'CPF ou CNPJ', max: 40 },
  { key: 'telefone', label: 'Telefone', max: 40 },
  { key: 'email', label: 'E-mail', max: 254 },
  { key: 'endereco', label: 'Endereço', max: 4000, multiline: true },
  { key: 'observacoes', label: 'Observações', max: 4000, multiline: true },
] as const;
export type CampoPessoa = (typeof camposPessoa)[number]['key'];
export type FormularioPessoa = Record<
  CampoPessoa | 'tipoPessoa' | 'motivo' | 'dataNascimento',
  string
>;
export const textoInvalido = (value: string, max: number, required = false) => {
  const normalized = value.trim().normalize('NFC');
  return (
    (required && !normalized) ||
    normalized.length > max ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(normalized)
  );
};

export function formularioPessoa(p?: Pessoa): FormularioPessoa {
  return {
    nome: p?.nome ?? '',
    dataNascimento: p?.dataNascimento ?? '',
    tipoPessoa: (p?.documento ? documentKind(p.documento) : p?.tipoPessoa) ?? '',
    documento: p?.documento ?? '',
    telefone: p?.telefone ?? '',
    email: p?.email ?? '',
    endereco: p?.endereco ?? '',
    observacoes: p?.observacoes ?? '',
    motivo: '',
  };
}

// Updates are full replacements: every optional field is deliberately included.
export function entradaPessoa(p: Pessoa): EntradaPessoa {
  return {
    id: p.id,
    nome: p.nome,
    dataNascimento: p.dataNascimento,
    ativo: p.ativo,
    tipoPessoa: p.tipoPessoa,
    documento: p.documento,
    telefone: p.telefone,
    email: p.email,
    endereco: p.endereco,
    observacoes: p.observacoes,
  };
}

export function validarPessoa(f: FormularioPessoa, pessoa: Pessoa | null) {
  const errors: Record<string, string> = {};
  for (const field of camposPessoa) {
    if (textoInvalido(f[field.key], field.max, field.key === 'nome'))
      errors[field.key] =
        `Confira este campo (até ${field.max.toLocaleString('pt-BR')} caracteres).`;
  }
  if (!f.nome.normalize('NFD').replace(/\p{M}/gu, '').trim()) errors['nome'] = 'Informe um nome.';
  const optional = (key: CampoPessoa) => f[key].trim().normalize('NFC') || null;
  let documento = optional('documento');
  const tipoPessoa = documento
    ? documentKind(documento)
    : pessoa && !pessoa.documento
      ? pessoa.tipoPessoa
      : null;
  if (!errors['documento']) {
    try {
      documento = documentoCanonico(documento, tipoPessoa);
    } catch {
      errors['documento'] = 'Informe um CPF ou CNPJ válido ou deixe vazio.';
    }
  }
  const email = optional('email');
  let dataNascimento: string | null = null;
  try {
    dataNascimento = dataNascimentoCivil(f.dataNascimento);
  } catch {
    errors['dataNascimento'] =
      'Informe uma data válida, até hoje, no formato DD/MM/AAAA ou deixe vazio.';
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors['email'] = 'Informe um e-mail válido ou deixe vazio.';
  if (pessoa && textoInvalido(f.motivo, 4000, true))
    errors['motivo'] = 'Informe a justificativa da alteração (até 4.000 caracteres).';
  const dados: EntradaPessoa = {
    id: pessoa?.id,
    nome: f.nome.trim().normalize('NFC'),
    dataNascimento,
    tipoPessoa,
    documento,
    telefone: optional('telefone'),
    email,
    endereco: optional('endereco'),
    observacoes: optional('observacoes'),
    ativo: pessoa?.ativo ?? true,
  };
  return { errors, dados };
}
