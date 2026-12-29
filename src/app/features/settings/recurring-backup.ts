import { plural } from '../../shared/ui/commercial-presentation';
import { Component, inject } from '@angular/core';
import { BackupPolicyClient } from '../../core/backup-policy-client';
import { Panel } from '../../shared/ui/panel';
import { Button } from '../../shared/ui/button';
@Component({
  selector: 'mnr-recurring-backup',
  imports: [Panel, Button],
  template: ` @if (client.state(); as s) {
    <mnr-panel
      title="Backup a cada 3 dias de uso"
      headingId="recurring-backup-title"
      icon="restore"
    >
      <p>
        O backup continua obrigatório a cada três dias de uso, mesmo com a execução automática
        desligada.
      </p>
      <p id="recurring-backup-state" role="status">
        <strong>{{ label(s.estado) }}</strong> · {{ plural(s.dias, 'dia') }} desde a última cópia
        válida · {{ plural(s.restantes, 'dia') }}
        {{ s.restantes === 1 ? 'restante' : 'restantes' }}.
      </p>
      @if (s.devido) {
        <p class="notice">
          Se o dispositivo de backup estiver indisponível, você pode adiar a cópia temporariamente.
          Ela continuará pendente.
        </p>
      }
      @if (s.erro) {
        <p role="alert">{{ s.erro }}</p>
      }
      @if (s.aviso) {
        <p role="status">{{ s.aviso }}</p>
      }
      @if (s.relogioAlterado) {
        <p role="status">
          O relógio retrocedeu. A obrigação foi mantida. Confira a data do Windows; somente uma
          cópia verificada estabelece um novo ciclo.
        </p>
      }
      <dl class="recurring-facts">
        <div>
          <dt>Destino autorizado</dt>
          <dd id="recurring-backup-destination">{{ s.destino || 'Nenhuma pasta selecionada' }}</dd>
        </div>
        <div>
          <dt>Última cópia concluída</dt>
          <dd>
            {{
              s.ultimoBackup
                ? lastBackup(s.ultimoBackup.criadoEm) +
                  ' · ' +
                  (s.ultimoBackup.tipo === 'manual' ? 'Manual' : 'Automático')
                : 'Ainda não registrada neste dispositivo'
            }}
          </dd>
        </div>
      </dl>
      <fieldset [disabled]="client.busy() || s.estado === 'executando'">
        <div class="row policy">
          <label
            ><input
              id="recurring-backup-enabled"
              type="checkbox"
              [checked]="s.habilitado"
              (change)="configure($event, s.retencao)"
            />
            Execução automática habilitada</label
          >
          <div>
            <label for="recurring-backup-retention">Cópias automáticas a manter</label>
            <select
              id="recurring-backup-retention"
              [disabled]="!s.habilitado"
              [value]="s.retencao"
              (change)="retention($event, s.habilitado)"
            >
              <option value="3">3</option>
              <option value="7">7</option>
              <option value="14">14</option>
              <option value="30">30</option>
            </select>
          </div>
        </div>
        <div class="row">
          <mnr-button id="recurring-backup-folder" variant="outline" (pressed)="choose()"
            >Selecionar pasta</mnr-button
          >
          <mnr-button id="recurring-backup-run" (pressed)="run()">Realizar backup agora</mnr-button>
          @if (s.devido) {
            <mnr-button variant="secondary" (pressed)="client.defer('MIDIA_INDISPONIVEL')"
              >Adiar backup (mídia indisponível)</mnr-button
            >
          }
        </div>
      </fieldset>
      <p>
        Prefira outro disco para se proteger de falhas. A retenção só remove cópias automáticas
        verificadas. Backups manuais e proteções de restauração são preservados.
      </p>
      @if (client.busy() || s.estado === 'executando') {
        <p role="status">Preparando e verificando o backup…</p>
      }
      @if (client.message()) {
        <p role="status" tabindex="-1" id="recurring-backup-message">{{ client.message() }}</p>
      }
      @if (s.historico.length) {
        <details>
          <summary>Histórico recente desta política</summary>
          <ul>
            @for (h of s.historico; track $index) {
              <li>{{ date(h.em) }} · {{ h.mensagem }}</li>
            }
          </ul>
        </details>
      }
    </mnr-panel>
  }`,
  styleUrl: '../../../styles/_inline-controls.scss',
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    p,
    dd,
    li {
      overflow-wrap: anywhere;
    }
    .policy {
      gap: 24px;
    }
    .policy > div {
      display: grid;
      gap: 6px;
    }
    .policy label {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .recurring-facts {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin: 0;
    }
    .recurring-facts > div {
      padding: 16px;
      background: var(--panel-footer);
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
    }
    @media (max-width: 800px) {
      .recurring-facts {
        grid-template-columns: 1fr;
      }
    }
    dd {
      margin: 4px 0 12px;
    }
    dt {
      color: var(--text-secondary);
    }
    fieldset {
      border: 0;
      padding: 0;
      display: grid;
      gap: 12px;
      min-width: 0;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    select {
      width: 7rem;
      min-height: var(--control-height);
      max-width: 100%;
      border: 1px solid var(--control-border);
      border-radius: var(--radius-control);
      background: var(--control-background);
      color: var(--text);
      padding: 8px;
    }
    input[type='checkbox'] {
      width: 20px;
      height: 20px;
      vertical-align: middle;
      margin-right: 8px;
    }
    details {
      margin-top: 16px;
    }
  `,
})
export class RecurringBackupSettings {
  readonly plural = plural;
  lastBackup(value: string) {
    const d = new Date(value);
    return (
      d.toLocaleDateString('pt-BR') +
      ' às ' +
      d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    );
  }
  readonly client = inject(BackupPolicyClient);
  label(value: string) {
    return (
      {
        atualizado: 'Atualizado',
        proximo: 'Próximo da obrigação',
        devido: 'Backup devido',
        executando: 'Executando',
        erro: 'Atenção ao backup',
      } as Record<string, string>
    )[value];
  }
  date(value: string) {
    return new Date(value).toLocaleString('pt-BR');
  }
  configure(event: Event, retencao: 3 | 7 | 14 | 30) {
    const habilitado = (event.target as HTMLInputElement).checked;
    if (this.client.api)
      void this.client.action(() => this.client.api!.configurar({ habilitado, retencao }));
  }
  retention(event: Event, habilitado: boolean) {
    const retencao = Number((event.target as HTMLSelectElement).value) as 3 | 7 | 14 | 30;
    if (this.client.api)
      void this.client.action(() => this.client.api!.configurar({ habilitado, retencao }));
  }
  async choose() {
    if (this.client.api)
      await this.client.action(
        () => this.client.api!.selecionarPasta(),
        'Pasta selecionada. Utilize Realizar backup agora para gerar uma cópia.',
      );
    requestAnimationFrame(() =>
      document.querySelector<HTMLButtonElement>('#recurring-backup-folder button')?.focus(),
    );
  }
  async run() {
    if (this.client.api)
      await this.client.action(
        () => this.client.api!.executar(),
        'Backup concluído e verificado. A contagem foi reiniciada.',
      );
    requestAnimationFrame(() =>
      document.querySelector<HTMLButtonElement>('#recurring-backup-run button')?.focus(),
    );
  }
}
