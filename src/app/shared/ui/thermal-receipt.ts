import { Component, ElementRef, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { PrintingService } from '../../core/printing.service';
import { Button } from './button';
import type { PreviaComprovante } from '../../../../shared/impressao';
@Component({
  selector: 'mnr-thermal-receipt',
  imports: [Button],
  templateUrl: './thermal-receipt.html',
  styleUrl: './thermal-receipt.scss',
})
export class ThermalReceipt implements OnDestroy {
  private readonly service = inject(PrintingService);
  readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  readonly busy = signal(false);
  readonly message = signal('');
  readonly preview = signal<PreviaComprovante | null>(null);
  readonly images = signal<string[]>([]);
  readonly missing = signal(false);
  readonly sent = signal(false);
  readonly notice = signal('');
  readonly offeredId = signal<number | null>(null);
  private disposed = false;
  private id = 0;
  private second = true;
  private focus?: HTMLElement;
  private readonly offered = new Set<number>();
  private revoke() {
    for (const u of this.images()) URL.revokeObjectURL(u);
    this.images.set([]);
  }
  ngOnDestroy() {
    this.disposed = true;
    this.revoke();
    this.dialog()?.nativeElement.close();
  }
  async afterConfirmation(id: number) {
    if (this.offered.has(id)) return;
    this.offered.add(id);
    const state = await this.service.run((a) => a.estado());
    if (this.disposed) return;
    if (!state.ok) {
      this.notice.set(
        'Venda confirmada. Impressão indisponível no momento; use a reimpressão pelo histórico quando estiver disponível.',
      );
      return;
    }
    if (state.ok && state.data.preferencias.aposConfirmacao === 'NAO') return;
    if (state.data.preferencias.aposConfirmacao === 'OFERECER') {
      this.offeredId.set(id);
      this.notice.set('Venda confirmada. Deseja imprimir o comprovante não fiscal?');
      return;
    }
    await this.open(id, false);
    if (
      state.ok &&
      state.data.preferencias.aposConfirmacao === 'AUTOMATICA' &&
      !this.disposed &&
      this.preview() &&
      !this.missing()
    )
      await this.print();
  }
  dismissOffer() {
    this.offeredId.set(null);
    this.notice.set('');
  }
  async open(id: number, second = true) {
    if (this.busy() || this.disposed) return;
    this.id = id;
    this.second = second;
    this.focus = document.activeElement as HTMLElement;
    this.sent.set(false);
    this.message.set(
      'A venda permanece confirmada. Impressão não cria nem confirma novamente a venda.',
    );
    const dialog = this.dialog()?.nativeElement;
    if (dialog && !dialog.open) dialog.showModal();
    setTimeout(() => dialog?.querySelector<HTMLElement>('h2')?.focus(), 0);
    await this.refresh();
  }
  async refresh() {
    if (this.busy() || this.disposed) return;
    this.busy.set(true);
    this.revoke();
    this.preview.set(null);
    this.sent.set(false);
    const state = await this.service.run((a) => a.estado());
    if (this.disposed) return;
    this.missing.set(
      !state.ok ||
        !state.data.preferencias.dispositivo ||
        !state.data.impressoras.some((p) => p.nome === state.data.preferencias.dispositivo),
    );
    const r = await this.service.run((a) =>
      a.prever({ vendaId: this.id, segundaVia: this.second }),
    );
    if (this.disposed) return;
    this.busy.set(false);
    if (!r.ok) {
      this.message.set(r.error.message);
      return;
    }
    this.preview.set(r.data);
    this.images.set(
      r.data.imagens.map((bytes) =>
        URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'image/png' })),
      ),
    );
    if (r.data.estrategiaPapel === 'PAPEL_PADRAO_DRIVER' && !r.data.papelDriver) {
      this.missing.set(true);
      this.message.set(
        'Confira no Windows o papel padrão correspondente à bobina selecionada. A prévia está disponível, mas o envio foi bloqueado para evitar formato não verificado.',
      );
      return;
    }
    if (this.missing())
      this.message.set(
        'Configure ou reconecte a impressora em Configurações → Impressão. A venda não foi alterada.',
      );
  }
  async print() {
    const p = this.preview();
    if (this.busy() || this.sent() || !p || this.missing()) return;
    this.busy.set(true);
    const r = await this.service.run((a) =>
      a.imprimir({ token: p.token, requisicaoId: crypto.randomUUID() }),
    );
    if (this.disposed) return;
    this.busy.set(false);
    this.sent.set(true);
    this.message.set(r.ok ? r.data.mensagem : r.error.message);
    this.second = true;
  }
  close() {
    if (this.busy()) return;
    this.dialog()?.nativeElement.close();
    this.revoke();
    this.preview.set(null);
    this.dismissOffer();
    if (this.focus?.isConnected) this.focus.focus();
    else document.querySelector<HTMLButtonElement>('#sale-reprint button')?.focus();
  }
}
