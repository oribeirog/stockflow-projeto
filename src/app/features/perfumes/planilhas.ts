import { Panel } from '../../shared/ui/panel';
import { Icon } from '../../shared/ui/icon';
import { Component, HostListener, inject, output, signal } from '@angular/core';
import { DesktopService } from '../../core/desktop.service';
import { Button } from '../../shared/ui/button';
import { Card } from '../../shared/ui/card';
import type { PreviaCatalogo } from '../../../../shared/planilhas-catalogo';
@Component({
  selector: 'mnr-planilhas-catalogo',
  imports: [Button, Card, Panel, Icon],
  template: `<mnr-card class="tools-card">
    <div class="tools-toolbar">
      <div class="tools-heading">
        <mnr-icon name="reports" />
        <div>
          <h3>Planilhas do catálogo</h3>
          <small>Modelo, importação e exportação</small>
        </div>
      </div>
      <div class="actions">
        <mnr-button [disabled]="locked()" variant="secondary" icon="download" (pressed)="model()"
          >Baixar modelo XLSX</mnr-button
        >
        <mnr-button variant="secondary" [disabled]="locked()" icon="upload" (pressed)="select()"
          >Importar planilha</mnr-button
        >
        <div>
          <label class="sr-only" for="catalogo-formato">Formato de exportação</label
          ><select
            id="catalogo-formato"
            [disabled]="locked()"
            [value]="format()"
            (change)="format.set($any($event.target).value)"
          >
            <option value="xlsx">XLSX</option>
            <option value="csv">CSV UTF-8</option>
          </select>
        </div>
        <mnr-button [disabled]="locked()" variant="secondary" icon="download" (pressed)="export()"
          >Exportar catálogo<span class="sr-only"> completo</span></mnr-button
        >
      </div>
    </div>
    <details class="tools-help">
      <summary>Orientações para usar planilhas</summary>
      <p>
        Baixe o modelo, confira a prévia e confirme o lote. A planilha não altera saldo de estoque,
        custos ou fotografias. Limite: 5000 produtos e 8 MiB.
      </p>
    </details>
    @if (busy()) {
      <p role="status">Processando a planilha. Aguarde a conclusão.</p>
    }
    @if (message()) {
      <p id="catalogo-planilha-mensagem" role="status" tabindex="-1">{{ message() }}</p>
    }
    @if (uncertain()) {
      <p role="alert">
        A resposta da confirmação não chegou. Repita a mesma confirmação para consultar o resultado
        com segurança. Não inicie outro lote.
      </p>
    }
    @if (preview(); as p) {
      <mnr-panel
        [title]="'Prévia — ' + p.nomeArquivo"
        headingId="catalogo-previa-titulo"
        icon="reports"
        ><section aria-label="Prévia de importação" class="preview">
          <p id="catalogo-previa-resumo">
            {{ p.total }} linhas: {{ p.novos }} novos, {{ p.atualizados }} atualizações,
            {{ p.inalterados }} inalterados, {{ p.erros }} com erros.
          </p>
          <p>Nenhuma alteração foi aplicada. Produtos inalterados não serão gravados novamente.</p>
          @if (p.auxiliares.categorias.length || p.auxiliares.marcas.length) {
            <p>
              Novas categorias: {{ p.auxiliares.categorias.join(', ') || 'nenhuma' }}. Novas marcas:
              {{ p.auxiliares.marcas.join(', ') || 'nenhuma' }}.
            </p>
            <label
              ><input
                id="catalogo-confirmar-auxiliares"
                type="checkbox"
                [disabled]="busy() || uncertain()"
                [checked]="allowAux()"
                (change)="allowAux.set($any($event.target).checked)"
              />
              Autorizo criar as categorias e marcas apresentadas.</label
            >
          }
          <label
            ><input
              id="catalogo-apenas-erros"
              type="checkbox"
              [checked]="errorsOnly()"
              (change)="errorsOnly.set($any($event.target).checked); page.set(0)"
            />
            Mostrar somente erros</label
          >
          <div
            class="table-wrap"
            role="region"
            aria-label="Linhas e alterações da planilha"
            tabindex="0"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col" class="col-count">Linha</th>
                  <th scope="col" class="col-text">SKU / Produto</th>
                  <th scope="col" class="col-center">Operação</th>
                  <th scope="col" class="col-text">Alterações e erros</th>
                </tr>
              </thead>
              <tbody>
                @for (row of visible(); track row.linha) {
                  <tr>
                    <td class="col-count">{{ row.linha }}</td>
                    <td class="col-text">{{ row.sku }}<br />{{ row.nome }}</td>
                    <td class="col-center">{{ actionLabel(row.acao) }}</td>
                    <td class="col-text">
                      @for (error of row.erros; track $index) {
                        <p class="error">{{ error }}</p>
                      }
                      @for (change of row.alteracoes; track change.campo) {
                        <p>
                          <strong>{{ change.campo }}</strong
                          >: <span class="diff-before">{{ change.anterior || '(vazio)' }}</span> →
                          <span class="diff-after">{{ change.novo || '(vazio)' }}</span>
                        </p>
                      }
                      @if (row.acao === 'novo') {
                        <span>Novo cadastro conforme os campos validados da planilha.</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="actions">
            <mnr-button
              variant="secondary"
              [disabled]="page() === 0"
              (pressed)="page.set(page() - 1)"
              >Linhas anteriores</mnr-button
            ><span>Página {{ page() + 1 }} · até 50 linhas por página</span
            ><mnr-button
              variant="secondary"
              [disabled]="!hasNext()"
              (pressed)="page.set(page() + 1)"
              >Próximas linhas</mnr-button
            >
          </div>
          @if (p.erros) {
            <p role="alert">
              Corrija todas as linhas com erros no arquivo e selecione a planilha novamente. O lote
              inteiro permanece bloqueado.
            </p>
          }
          <label
            ><input
              id="catalogo-revisado"
              type="checkbox"
              [checked]="reviewed()"
              [disabled]="busy() || uncertain()"
              (change)="reviewed.set($any($event.target).checked)"
            />
            Conferi os produtos e autorizo aplicar este lote ao catálogo.</label
          >
          <div class="actions">
            <mnr-button
              [disabled]="
                busy() ||
                p.erros > 0 ||
                !reviewed() ||
                (!allowAux() &&
                  (p.auxiliares.categorias.length > 0 || p.auxiliares.marcas.length > 0))
              "
              (pressed)="confirm()"
              >{{ uncertain() ? 'Repetir mesma confirmação' : 'Confirmar importação' }}</mnr-button
            >
            <mnr-button variant="secondary" [disabled]="locked()" (pressed)="cancel()"
              >Cancelar importação</mnr-button
            >
          </div>
        </section></mnr-panel
      >
    }
  </mnr-card>`,
  styleUrl: '../../../styles/_inline-controls.scss',
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .tools-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
    }
    .tools-heading {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .tools-heading > mnr-icon {
      width: 32px;
      height: 32px;
      flex-basis: 32px;
      color: var(--focus);
    }
    mnr-card.tools-card {
      padding: 16px 20px;
      gap: 10px;
    }
    .tools-heading small {
      color: var(--text-secondary);
      font-size: 13px;
    }
    .tools-help {
      font-size: 13px;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    .preview {
      display: grid;
      gap: 16px;
    }
    .actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      align-items: end;
      margin: 0;
    }
    #catalogo-previa-resumo {
      padding: var(--space-3);
      background: var(--selection);
      border-radius: var(--radius-control);
      color: var(--text);
      font-weight: var(--font-semibold);
    }
    .diff-before {
      color: var(--text-secondary);
    }
    .diff-after {
      color: var(--success);
      font-weight: var(--font-semibold);
    }
    .preview {
      margin: 0;
    }
    .table-wrap {
      max-width: 100%;
      overflow: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      text-align: left;
      vertical-align: top;
      padding: 8px;
      border-bottom: 1px solid var(--control-border);
      overflow-wrap: anywhere;
    }
    td:last-child {
      min-width: 200px;
    }
    p {
      overflow-wrap: anywhere;
    }
    label {
      display: block;
      margin: 10px 0;
    }
    input[type='checkbox'] {
      margin-right: 8px;
    }
    .error {
      color: var(--danger, #ffb4b4);
    }
    select {
      max-width: 100%;
    }
  `,
})
export class PlanilhasCatalogo {
  readonly changed = output<void>();
  private readonly api = inject(DesktopService).catalogSheetsApi();
  readonly busy = signal(false);
  readonly uncertain = signal(false);
  readonly message = signal('');
  readonly preview = signal<PreviaCatalogo | null>(null);
  readonly allowAux = signal(false);
  readonly reviewed = signal(false);
  readonly format = signal<'xlsx' | 'csv'>('xlsx');
  readonly page = signal(0);
  readonly errorsOnly = signal(false);
  locked() {
    return this.busy() || this.uncertain();
  }
  canLeave() {
    return !this.locked();
  }
  @HostListener('window:beforeunload', ['$event']) unload(e: BeforeUnloadEvent) {
    if (!this.canLeave()) {
      e.preventDefault();
      e.returnValue = '';
    }
  }
  actionLabel(action: string) {
    return (
      { novo: 'Novo', atualizar: 'Atualizar', inalterado: 'Sem alteração', erro: 'Erro' } as Record<
        string,
        string
      >
    )[action];
  }
  rows() {
    return this.preview()?.linhas.filter((l) => !this.errorsOnly() || l.erros.length) || [];
  }
  visible() {
    return this.rows().slice(this.page() * 50, this.page() * 50 + 50);
  }
  hasNext() {
    return this.rows().length > (this.page() + 1) * 50;
  }
  private focus(id: string) {
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }
  private async run<T>(
    work: () => Promise<{ ok: true; data: T } | { ok: false; error: { message: string } }>,
    done: (data: T) => void,
  ) {
    if (this.busy()) return;
    this.busy.set(true);
    this.message.set('');
    try {
      const r = await work();
      if (!r.ok) {
        this.uncertain.set(false);
        this.message.set(r.error.message);
        return;
      }
      done(r.data);
    } catch {
      this.message.set(
        'A resposta do aplicativo não chegou. Tente novamente com a mesma intenção.',
      );
    } finally {
      this.busy.set(false);
      this.focus('catalogo-planilha-mensagem');
    }
  }
  model() {
    if (this.api)
      void this.run(
        () => this.api!.modelo(),
        (r) =>
          this.message.set(
            r.cancelado
              ? 'Seleção cancelada.'
              : `Modelo salvo: ${r.nome}. Preencha somente a aba Produtos.`,
          ),
      );
  }
  export() {
    if (this.api)
      void this.run(
        () => this.api!.exportar({ formato: this.format() }),
        (r) =>
          this.message.set(
            r.cancelado
              ? 'Seleção cancelada.'
              : `Catálogo exportado: ${r.nome}. ${r.registros} produtos, inclusive inativos.`,
          ),
      );
  }
  select() {
    if (this.api) {
      this.preview.set(null);
      void this.run(
        () => this.api!.selecionar(),
        (p) => {
          this.preview.set(p);
          this.page.set(0);
          this.errorsOnly.set(false);
          this.reviewed.set(false);
          this.allowAux.set(false);
          this.message.set(
            p
              ? 'Confira as alterações antes de confirmar.'
              : 'Seleção cancelada. Nenhum dado foi alterado.',
          );
          if (p) this.focus('catalogo-previa-titulo');
        },
      );
    }
  }
  confirm() {
    if (!this.api || !this.preview() || this.busy()) return;
    const token = this.preview()!.token;
    this.uncertain.set(true);
    void this.run(
      () => this.api!.confirmar({ token, confirmarAuxiliares: this.allowAux() }),
      (r) => {
        this.uncertain.set(false);
        this.preview.set(null);
        this.message.set(
          `Importação concluída: ${r.novos} novos, ${r.atualizados} atualizados, ${r.inalterados} sem alterações.`,
        );
        this.changed.emit();
      },
    );
  }
  cancel() {
    if (this.api && this.preview())
      void this.run(
        () => this.api!.descartar({ token: this.preview()!.token }),
        () => {
          this.preview.set(null);
          this.message.set('Importação cancelada. Nenhum dado foi alterado.');
        },
      );
  }
}
