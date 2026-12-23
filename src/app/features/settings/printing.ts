import { Component, OnInit, inject, signal } from '@angular/core';
import { PrintingService } from '../../core/printing.service';
import { Panel } from '../../shared/ui/panel';
import { Button } from '../../shared/ui/button';
import {
  PADRAO_IMPRESSAO,
  type EstadoImpressao,
  type PreferenciasImpressao,
  type RetornoImpressao,
  type ModoTesteImpressao,
  type TentativaImpressao,
} from '../../../../shared/impressao';
@Component({
  selector: 'mnr-print-settings',
  imports: [Panel, Button],
  templateUrl: './printing.html',
  styleUrl: './printing.scss',
})
export class PrintingSettings implements OnInit {
  private readonly service = inject(PrintingService);
  readonly state = signal<EstadoImpressao | null>(null);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly result = signal<RetornoImpressao | null>(null);
  readonly attempts = signal<TentativaImpressao[]>([]);
  mode: ModoTesteImpressao = 'A';
  comparedDefaults = false;
  get diagnosticText() {
    return JSON.stringify(this.attempts(), null, 2);
  }
  private recordResult(r: RetornoImpressao) {
    this.result.set(r);
    const trace = r.diagnostico.tentativa;
    if (trace)
      this.attempts.update((rows) => [...rows.filter((x) => x.id !== trace.id), trace].slice(-12));
  }
  draft: PreferenciasImpressao = { ...PADRAO_IMPRESSAO };
  readonly number = Number;
  get effectiveLeft() {
    return Math.round((this.draft.margemEsquerdaMm + this.draft.deslocamentoMm) * 10) / 10;
  }
  get rightMargin() {
    return (
      Math.round((this.draft.larguraMm - this.effectiveLeft - this.draft.larguraUtilMm) * 10) / 10
    );
  }
  changeWidth(value: number) {
    if (value !== 58 && value !== 80) return;
    this.draft = {
      ...this.draft,
      larguraMm: value,
      larguraUtilMm: value === 80 ? 68 : 42,
      margemEsquerdaMm: value === 80 ? 2 : 1,
      deslocamentoMm: 0,
    };
    this.message.set(
      'Bobina alterada: medidas conservadoras propostas. Confira a calibração; nada foi salvo ou impresso.',
    );
  }
  async testAlignment() {
    if (this.busy()) return;
    this.busy.set(true);
    const r = await this.service.run((a) =>
      a.testar({
        requisicaoId: crypto.randomUUID(),
        modo: 'ALINHAMENTO',
        preferencias: { ...this.draft },
      }),
    );
    this.busy.set(false);
    if (r.ok) {
      this.recordResult(r.data);
      this.message.set(r.data.mensagem);
    } else this.message.set(r.error.message);
  }
  ngOnInit() {
    void this.refresh();
  }
  get modified() {
    const saved = this.state()?.preferencias ?? PADRAO_IMPRESSAO;
    return (Object.keys(this.draft) as (keyof PreferenciasImpressao)[]).some(
      (k) => this.draft[k] !== saved[k],
    );
  }
  async refresh() {
    const preserve = this.modified;
    if (this.busy()) return;
    this.busy.set(true);
    const r = await this.service.run((a) => a.estado());
    this.busy.set(false);
    if (r.ok) {
      this.state.set(r.data);
      this.attempts.set(r.data.tentativas);
      if (!preserve) this.draft = { ...r.data.preferencias };
      this.message.set(r.data.aviso);
    } else this.message.set(r.error.message);
  }
  async save() {
    if (this.busy()) return;
    this.busy.set(true);
    const r = await this.service.run((a) => a.configurar({ ...this.draft }));
    this.busy.set(false);
    if (r.ok) {
      this.draft = { ...r.data };
      this.state.update((s) => (s ? { ...s, preferencias: r.data, avisoEstrategia: '' } : s));
      this.message.set('Preferências de impressão salvas neste perfil local.');
    } else this.message.set(r.error.message);
  }
  async test() {
    if (this.busy()) return;
    this.busy.set(true);
    this.result.set(null);
    const saved = await this.service.run((a) => a.configurar({ ...this.draft }));
    if (!saved.ok) {
      this.busy.set(false);
      this.message.set(saved.error.message);
      return;
    }
    this.draft = { ...saved.data };
    const r = await this.service.run((a) => a.testar({ requisicaoId: crypto.randomUUID() }));
    this.state.update((s) => (s ? { ...s, preferencias: saved.data, avisoEstrategia: '' } : s));
    this.busy.set(false);
    if (r.ok) {
      this.recordResult(r.data);
      this.message.set(r.data.mensagem);
    } else this.message.set(r.error.message);
  }
  async testMinimal() {
    if (
      this.busy() ||
      (this.mode !== 'A' && (!this.draft.dispositivo || this.unavailable)) ||
      (this.mode === 'D' && !this.comparedDefaults)
    )
      return;
    this.busy.set(true);
    this.message.set(
      'Ensaio individual em andamento. Aguarde o diálogo ou retorno da API; nenhuma repetição automática será feita.',
    );
    const r = await this.service.run((a) =>
      a.testar({
        requisicaoId: crypto.randomUUID(),
        modo: this.mode,
        larguraMm: this.draft.larguraMm,
        ...(this.mode !== 'A' ? { dispositivo: this.draft.dispositivo! } : {}),
        ...(this.mode === 'D' ? { comparouPadrao: true } : {}),
      }),
    );
    this.busy.set(false);
    if (r.ok) {
      this.recordResult(r.data);
      this.message.set(r.data.mensagem);
    } else this.message.set(r.error.message);
  }
  get unavailable() {
    return (
      !!this.draft.dispositivo &&
      !this.state()?.impressoras.some((p) => p.nome === this.draft.dispositivo)
    );
  }
  get selectedPrinter() {
    return this.state()?.impressoras.find((p) => p.nome === this.draft.dispositivo);
  }
}
