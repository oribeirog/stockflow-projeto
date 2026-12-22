import { Component, inject, signal } from '@angular/core';

import { DesktopService } from '../../core/desktop.service';
import { Panel } from '../../shared/ui/panel';
import { Badge } from '../../shared/ui/badge';
import { Button } from '../../shared/ui/button';
import { ContentState } from '../../shared/ui/content-state';
import type { LicenseState, LicenseStateName } from '../../../../shared/licensing-ipc';

const labels: Record<
  LicenseStateName,
  { title: string; description: string; tone: 'success' | 'warning' | 'error' | 'info' | 'neutral' }
> = {
  active: {
    title: 'Ativado',
    description: 'Licença permanente verificada para este computador.',
    tone: 'success',
  },
  absent: {
    title: 'Não ativado',
    description: 'Ainda não há uma licença salva neste computador.',
    tone: 'neutral',
  },
  invalid: {
    title: 'Licença inválida',
    description: 'Solicite ao fornecedor o arquivo original da licença.',
    tone: 'error',
  },
  'different-device': {
    title: 'Licença de outro computador',
    description: 'Envie o código desta instalação ao fornecedor para solicitar reativação.',
    tone: 'warning',
  },
  'device-error': {
    title: 'Erro de identificação do computador',
    description:
      'Tente atualizar a situação. Se o problema continuar, contate o suporte. Seus dados estão preservados.',
    tone: 'error',
  },
  'storage-error': {
    title: 'Erro de armazenamento',
    description:
      'Não foi possível acessar a licença neste perfil. Contate o suporte; seus dados comerciais estão preservados.',
    tone: 'error',
  },
  'issuer-unknown': {
    title: 'Emissor ainda não autorizado',
    description: 'A licença não é reconhecida por esta versão. Entre em contato com o fornecedor.',
    tone: 'warning',
  },
};
@Component({
  selector: 'mnr-license',
  imports: [Panel, Badge, Button, ContentState],
  templateUrl: './license.html',
  styleUrl: './license.scss',
})
export class LicensePage {
  private readonly desktop = inject(DesktopService);
  readonly state = signal<LicenseState | null>(null);
  readonly busy = signal<'refresh' | 'copy' | 'import' | null>(null);
  readonly message = signal('');
  readonly error = signal(false);
  readonly labels = labels;
  constructor() {
    void this.refresh();
  }
  canLeave() {
    return this.busy() !== 'import';
  }
  issuedAt(value: string) {
    const date = new Date(value);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  }
  async refresh() {
    if (this.busy()) return;
    this.busy.set('refresh');
    this.message.set('');
    this.error.set(false);
    try {
      const api = this.desktop.licensingApi();
      if (!api) throw Error();
      const result = await api.consultar();
      if (result.ok) this.state.set(result.data);
      else {
        this.message.set(result.error.message);
        this.error.set(true);
      }
    } catch {
      this.message.set(
        'Não foi possível consultar a licença. Abra pelo aplicativo desktop e tente novamente.',
      );
      this.error.set(true);
    } finally {
      this.busy.set(null);
    }
  }
  async copy() {
    if (this.busy()) return;
    this.busy.set('copy');
    this.error.set(false);
    try {
      const api = this.desktop.licensingApi();
      if (!api) throw Error();
      const result = await api.copiarCodigo();
      if (result.ok) {
        this.state.update((s) => (s ? { ...s, deviceCode: result.data.codigo } : s));
        this.message.set('Código copiado. Envie-o ao fornecedor do MENARSS.');
      } else {
        this.message.set(result.error.message);
        this.error.set(true);
      }
    } catch {
      this.message.set(
        'Não foi possível copiar o código. Tente novamente ou selecione o código para copiá-lo.',
      );
      this.error.set(true);
    } finally {
      this.busy.set(null);
    }
  }
  async import() {
    if (this.busy()) return;
    this.busy.set('import');
    this.error.set(false);
    this.message.set('');
    try {
      const api = this.desktop.licensingApi();
      if (!api) throw Error();
      const result = await api.importar();
      if (result.ok) {
        this.state.set(result.data.state);
        this.message.set(result.data.message);
        this.error.set(['failed', 'rejected'].includes(result.data.outcome));
        if (result.data.outcome === 'imported')
          window.dispatchEvent(new Event('menarss-license-updated'));
      } else {
        this.message.set(result.error.message);
        this.error.set(true);
      }
    } catch {
      this.message.set(
        'Não foi possível confirmar o resultado da importação. Atualize a situação antes de tentar novamente.',
      );
      this.error.set(true);
    } finally {
      this.busy.set(null);
    }
  }
}
