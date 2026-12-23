import { Modal } from '../../shared/ui/modal';
import { Confirm } from '../../shared/ui/confirm';
import { Panel } from '../../shared/ui/panel';
import { Component, inject, signal, viewChild, HostListener } from '@angular/core';
import { DesktopService } from '../../core/desktop.service';
import { SystemStatus } from '../../../../shared/contracts';
import { Badge } from '../../shared/ui/badge';
import { Button } from '../../shared/ui/button';
import { ContentState } from '../../shared/ui/content-state';
import { ThemeService } from '../../core/theme.service';
import { PrintingSettings } from './printing';

type Diagnostic =
  | { state: 'loading' }
  | { state: 'error'; message: string }
  | { state: 'ready'; data: SystemStatus };
@Component({
  selector: 'mnr-settings',
  imports: [Modal, Confirm, Panel, Badge, Button, ContentState, PrintingSettings],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  private readonly printer = viewChild(PrintingSettings);
  readonly details = signal(false);
  readonly leaving = signal(false);
  private decision?: (discard: boolean) => void;
  canLeave() {
    const p = this.printer();
    if (!p) return true;
    if (p.busy() || this.leaving()) return false;
    if (!p.modified) return true;
    this.leaving.set(true);
    return new Promise<boolean>((resolve) => (this.decision = resolve));
  }
  resolve(discard: boolean) {
    this.leaving.set(false);
    this.decision?.(discard);
    this.decision = undefined;
  }
  @HostListener('window:beforeunload', ['$event']) guard(event: BeforeUnloadEvent) {
    const p = this.printer();
    if (p?.modified || p?.busy()) {
      event.preventDefault();
      event.returnValue = '';
    }
  }
  readonly appearance = inject(ThemeService);
  private readonly desktop = inject(DesktopService);
  readonly diagnostic = signal<Diagnostic>({ state: 'loading' });
  constructor() {
    void this.refresh();
  }
  async refresh() {
    this.diagnostic.set({ state: 'loading' });
    try {
      const result = await this.desktop.status();
      this.diagnostic.set(
        result.ok
          ? { state: 'ready', data: result.data }
          : { state: 'error', message: result.error.message },
      );
    } catch {
      this.diagnostic.set({
        state: 'error',
        message:
          'Não foi possível consultar o ambiente. Abra pelo aplicativo desktop e tente novamente.',
      });
    }
  }
}
