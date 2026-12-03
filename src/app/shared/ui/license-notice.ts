import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DesktopService } from '../../core/desktop.service';
@Component({
  selector: 'mnr-license-notice',
  imports: [RouterLink],
  template: `
    @if (kind() === 'development') {
      <aside class="license-notice" aria-label="Versão não comercial">
        Versão de desenvolvimento — não comercial.
      </aside>
    }
    @if (kind() === 'isolated-test') {
      <aside class="license-notice">Ensaio isolado de licenciamento — não comercial.</aside>
    }
    @if (blocked()) {
      <aside class="license-notice required" role="alert">
        É necessário ativar o MENARSS para utilizar esta funcionalidade.
        <a class="nav-action" routerLink="/configuracoes/licenca">Abrir Licença</a
        ><span>Consultas, exportações e proteção dos dados permanecem disponíveis.</span>
      </aside>
    }
  `,
  styles: [
    `
      .license-notice {
        padding: 8px 20px;
        border-bottom: 1px solid var(--border);
        background: var(--info-soft);
        color: var(--text);
        font-size: 13px;
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .required {
        background: var(--warning-soft);
      }
      span {
        font-size: 13px;
      }
    `,
  ],
})
export class LicenseNotice {
  private readonly desktop = inject(DesktopService);
  readonly kind = signal('');
  readonly blocked = signal(false);
  constructor() {
    void this.refresh();
  }
  @HostListener('window:menarss-license-required') denied() {
    this.blocked.set(true);
  }
  @HostListener('window:menarss-license-updated') updated() {
    void this.refresh();
  }
  private async refresh() {
    try {
      const s = await this.desktop.status();
      if (!s.ok) return;
      this.kind.set(s.data.licenseBuild?.kind ?? '');
      if (s.data.licenseBuild?.enforcement === 'enforced') {
        const r = await this.desktop.licensingApi()?.consultar();
        if (r?.ok) this.blocked.set(r.data.state !== 'active');
      }
    } catch {
      /* Operation handlers remain authoritative even if notification fails. */
    }
  }
}
