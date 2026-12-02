import {
  Directive,
  Injectable,
  TemplateRef,
  afterNextRender,
  inject,
  signal,
  OnDestroy,
} from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PageActionSlot {
  readonly template = signal<TemplateRef<unknown> | null>(null);
}

/** Projects existing route actions into the shell header without changing them. */
@Directive({ selector: 'ng-template[mnrPageActions]' })
export class PageActions implements OnDestroy {
  private readonly slot = inject(PageActionSlot);
  private readonly template = inject(TemplateRef<unknown>);
  constructor() {
    afterNextRender(() => this.slot.template.set(this.template));
  }
  ngOnDestroy() {
    if (this.slot.template() === this.template) this.slot.template.set(null);
  }
}
