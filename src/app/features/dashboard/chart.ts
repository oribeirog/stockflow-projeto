import { Modal } from '../../shared/ui/modal';
import { Button } from '../../shared/ui/button';
import { Component, signal, computed, input } from '@angular/core';
import { reais } from '../estoque/format';
import { dateLabel } from './presentation';
@Component({
  imports: [Modal, Button],
  selector: 'mnr-dashboard-chart',
  template: `
    <h3>{{ title() }}</h3>
    <p>{{ description() }}</p>
    @if (empty()) {
      <p class="empty-state">Sem movimentação no período</p>
    } @else {
      <figure
        tabindex="0"
        aria-label="Gráfico; role horizontalmente se necessário. Use Ver tabela para consultar os dados."
      >
        <svg
          viewBox="0 0 600 240"
          role="img"
          [attr.aria-label]="
            title() +
            '. Eixo vertical: reais. Eixo horizontal: competência. Dados completos na tabela abaixo.'
          "
        >
          @for (tick of chart().ticks; track tick.y) {
            <line x1="112" x2="580" [attr.y1]="tick.y" [attr.y2]="tick.y" class="grid" />
            <text x="104" [attr.y]="tick.y + 4" text-anchor="end">{{ money(tick.value) }}</text>
          }
          <line x1="112" x2="580" [attr.y1]="chart().zero" [attr.y2]="chart().zero" class="zero" />
          <polyline [attr.points]="chart().line" />
          @if (points().length === 1) {
            <circle cx="346" [attr.cy]="chart().zeroValue" r="4" />
          }
          <text x="112" y="224">{{ date(points()[0]?.label ?? '') }}</text>
          <text x="580" y="224" text-anchor="end">
            {{ date(points()[points().length - 1]?.label ?? '') }}
          </text>
        </svg>
        <figcaption>
          Reais (R$) por {{ grouping() === 'DIARIO' ? 'dia' : 'mês' }} ·
          {{
            chart().allZero
              ? 'Movimentações com saldo líquido zero.'
              : 'Valores negativos representam reversões líquidas.'
          }}
        </figcaption>
      </figure>
    }
    <mnr-button variant="outline" (pressed)="table.set(true)">Ver tabela</mnr-button>
    @if (table()) {
      <mnr-modal
        [title]="title() + (grouping() === 'MENSAL' ? ' por mês' : ' por dia')"
        (dismissed)="table.set(false)"
      >
        <div
          class="table-scroll"
          tabindex="0"
          role="region"
          [attr.aria-label]="'Tabela de ' + title()"
        >
          <table>
            <thead>
              <tr>
                <th scope="col" class="col-text">Data</th>
                <th scope="col" class="col-money">Valor (R$)</th>
              </tr>
            </thead>
            <tbody>
              @for (p of points(); track p.label) {
                <tr>
                  <th scope="row" class="col-text">{{ date(p.label) }}</th>
                  <td class="col-money">{{ money(p.value) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </mnr-modal>
    }
  `,
  styleUrl: './chart.scss',
})
export class DashboardChart {
  readonly table = signal(false);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly points = input.required<{ label: string; value: number; movement: boolean }[]>();
  readonly grouping = input.required<string>();
  readonly empty = computed(() => !this.points().some((p) => p.movement || p.value !== 0));
  readonly money = reais;
  readonly date = dateLabel;

  // Geometry only. No aggregation, KPI calculation or rounding of the source DTOs.
  readonly chart = computed(() => {
    const points = this.points(),
      values = points.map((p) => p.value);
    const min = Math.min(0, ...values),
      max = Math.max(0, ...values);
    const span = max - min || 1;
    const y = (n: number) => 190 - ((n - min) / span) * 170;
    return {
      ticks: [...new Set([max, 0, min])].map((value) => ({ value, y: y(value) })),
      zero: y(0),
      zeroValue: y(values[0] ?? 0),
      line: points
        .map(
          (p, i) =>
            `${points.length === 1 ? 346 : 112 + (i * 468) / (points.length - 1)},${y(p.value)}`,
        )
        .join(' '),
      allZero: values.every((v) => v === 0),
    };
  });
}
