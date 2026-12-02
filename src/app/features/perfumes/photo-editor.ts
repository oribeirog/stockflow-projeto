import { Panel } from '../../shared/ui/panel';
import { Component, OnDestroy, inject, input, output, signal } from '@angular/core';
import type { EntradaFoto, PreparacaoFoto, VinculoFoto } from '../../../../shared/fotos';
import { FotosService } from '../../core/cadastros/fotos.service';
import { GravacaoEstado } from '../../core/cadastros/estado';
import { Button } from '../../shared/ui/button';
import { Photo, fotoUrl } from './photo';
@Component({
  selector: 'mnr-photo-editor',
  imports: [Panel, Button, Photo],
  template: `<mnr-panel title="Fotografia do produto" icon="perfumes">
    <p>
      Opcional. JPG, JPEG, JFIF, PNG ou WebP estático, até 10 MiB e 24 milhões de pixels. A cópia
      local é preservada nas atualizações.
    </p>
    <div class="photo-layout">
      <div class="photo-preview">
        @if (preview()) {
          <img [src]="preview()" alt="Prévia da fotografia selecionada" width="160" height="160" />
        } @else if (produtoId() && !removing()) {
          <mnr-photo [produtoId]="produtoId()!" name="produto" [revision]="revision()" />
        } @else {
          <p>Sem fotografia{{ removing() ? ' após salvar' : '' }}.</p>
        }
      </div>
      <div class="photo-actions">
        <mnr-button
          variant="secondary"
          [disabled]="disabled() || busy() || uncertain()"
          (pressed)="select()"
          >Selecionar fotografia</mnr-button
        >
        @if (preparation() || produtoId()) {
          <mnr-button
            variant="secondary"
            [disabled]="disabled() || busy() || uncertain()"
            (pressed)="remove()"
            >Remover fotografia ao salvar</mnr-button
          >
        }
        @if (dirty() && !uncertain()) {
          <mnr-button variant="secondary" [disabled]="disabled() || busy()" (pressed)="undo()"
            >Desfazer alteração da foto</mnr-button
          >
        }
      </div>
    </div>
    @if (busy()) {
      <p role="status">Processando fotografia. Aguarde…</p>
    }
    @if (message()) {
      <p [attr.role]="failed() ? 'alert' : 'status'">{{ message() }}</p>
    }
    @if (failed() && intention) {
      <mnr-button variant="secondary" [disabled]="disabled() || busy()" (pressed)="commit('')"
        >Tentar confirmar fotografia novamente</mnr-button
      >
    }
  </mnr-panel>`,
  styleUrl: '../../../styles/_inline-controls.scss',
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }
      .photo-layout {
        display: grid;
        grid-template-columns: 180px minmax(0, 1fr);
        gap: 22px;
        align-items: center;
      }
      .photo-preview {
        display: grid;
        place-items: center;
        min-height: 180px;
        background: var(--panel-footer);
        border: 1px dashed var(--control-border);
        border-radius: 12px;
        padding: 10px;
      }
      .photo-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
      @media (max-width: 700px) {
        .photo-layout {
          grid-template-columns: 1fr;
        }
      }
      img {
        object-fit: contain;
        max-width: 100%;
        background: var(--background);
        border-radius: 6px;
      }
    `,
  ],
})
export class PhotoEditor implements OnDestroy {
  readonly produtoId = input<number>();
  readonly disabled = input(false);
  readonly changed = output<boolean>();
  readonly pending = output<boolean>();
  readonly saved = output<boolean>();
  private readonly photos = inject(FotosService);
  readonly preparation = signal<PreparacaoFoto | null>(null);
  readonly preview = signal('');
  readonly removing = signal(false);
  readonly dirty = signal(false);
  readonly busy = signal(false);
  readonly uncertain = signal(false);
  readonly failed = signal(false);
  readonly message = signal('');
  readonly revision = signal(0);
  intention?:
    | GravacaoEstado<VinculoFoto, EntradaFoto>
    | GravacaoEstado<VinculoFoto, { produtoId: number }>;
  private destroyed = false;
  private release() {
    if (this.preview()) URL.revokeObjectURL(this.preview());
    this.preview.set('');
  }
  async select() {
    if (this.disabled() || this.busy() || this.uncertain()) return;
    this.busy.set(true);
    this.pending.emit(true);
    const result = await this.photos.selecionar();
    if (this.destroyed) {
      this.busy.set(false);
      if (result.ok && result.data) void this.photos.descartar(result.data.token);
      return;
    }
    if (!result.ok) {
      this.busy.set(false);
      this.pending.emit(false);
      this.failed.set(true);
      this.message.set(result.error.message);
      return;
    }
    if (!result.data) {
      this.busy.set(false);
      this.pending.emit(false);
      if (!this.intention) {
        this.failed.set(false);
        this.message.set(
          'Seleção cancelada. A fotografia e as alterações anteriores foram mantidas.',
        );
      }
      return;
    }
    await this.clearPreparation();
    this.intention = undefined;
    this.preparation.set(result.data);
    this.preview.set(fotoUrl(result.data.previa));
    this.removing.set(false);
    this.mark(true);
    this.failed.set(false);
    this.message.set('Fotografia selecionada. Ela será aplicada após salvar o produto.');
    this.busy.set(false);
    this.pending.emit(false);
  }
  private mark(value: boolean) {
    this.dirty.set(value);
    this.changed.emit(value);
  }
  private async clearPreparation() {
    const staged = this.preparation();
    this.preparation.set(null);
    this.release();
    if (staged) await this.photos.descartar(staged.token);
  }
  async remove() {
    if (this.disabled() || this.busy() || this.uncertain()) return;
    this.busy.set(true);
    this.pending.emit(true);
    await this.clearPreparation();
    this.intention = undefined;
    this.removing.set(true);
    this.mark(true);
    this.message.set(
      'A fotografia será removida ao salvar. O cadastro e o histórico serão preservados.',
    );
    this.busy.set(false);
    this.pending.emit(false);
  }
  async undo() {
    if (this.disabled() || this.busy() || this.uncertain()) return;
    this.busy.set(true);
    this.pending.emit(true);
    await this.clearPreparation();
    this.removing.set(false);
    this.mark(false);
    this.failed.set(false);
    this.intention = undefined;
    this.message.set('Alteração da fotografia desfeita.');
    this.busy.set(false);
    this.pending.emit(false);
  }
  async commit(reason: string, produtoId = this.produtoId()): Promise<boolean> {
    if (!this.dirty()) return true;
    if (this.busy() || !produtoId) return false;
    if (!this.intention) {
      if (!reason.trim()) return false;
      this.intention = this.removing()
        ? this.photos.novaRemocao({ produtoId }, reason)
        : this.photos.novaGravacao({ produtoId, token: this.preparation()!.token }, reason);
    }
    this.busy.set(true);
    this.pending.emit(true);
    const result = await this.intention.executar();
    if (!result.ok) {
      this.busy.set(false);
      const uncertain = ['IPC_UNAVAILABLE', 'DATABASE_BUSY', 'INTERNAL_ERROR'].includes(
        result.error.code,
      );
      this.uncertain.set(uncertain);
      this.pending.emit(uncertain);
      this.failed.set(true);
      this.message.set('Produto salvo. ' + result.error.message);
      // A filesystem failure before publication/association is retryable using
      // the same prepared object and intent; do not leave the retry button absent.
      if (!uncertain && result.error.code !== 'PHOTO_WRITE') this.intention = undefined;
      this.saved.emit(false);
      return false;
    }
    this.uncertain.set(false);
    this.failed.set(false);
    this.intention = undefined;
    await this.clearPreparation();
    this.removing.set(false);
    this.mark(false);
    this.revision.update((v) => v + 1);
    this.message.set('Fotografia atualizada com sucesso.');
    this.busy.set(false);
    this.pending.emit(false);
    this.saved.emit(true);
    return true;
  }
  ngOnDestroy() {
    this.destroyed = true;
    this.release();
    if (!this.uncertain() && !this.busy()) {
      const staged = this.preparation();
      if (staged) void this.photos.descartar(staged.token);
    }
  }
}
