import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/ui/icon';
@Component({
  selector: 'mnr-finance-tabs',
  imports: [RouterLink, Icon],
  template: ` <nav class="section-tabs" aria-label="Consultas do Financeiro">
    <a
      routerLink="/financeiro/parcelas"
      [queryParams]="sale() ? { vendaId: sale() } : {}"
      [attr.aria-current]="active() === 'parcela' ? 'page' : null"
      ><mnr-icon name="finance" />Contas a receber</a
    >
    <a
      routerLink="/financeiro/reembolsos"
      [queryParams]="sale() ? { vendaId: sale() } : {}"
      [attr.aria-current]="active() === 'reembolso' ? 'page' : null"
      ><mnr-icon name="arrow" />Obrigações de reembolso</a
    >
  </nav>`,
})
export class FinanceTabs {
  readonly active = input('');
  readonly sale = input('');
}
