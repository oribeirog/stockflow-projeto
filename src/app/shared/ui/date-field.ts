import { Component, input, output } from '@angular/core';
import { dateForDisplay, dateFromDisplay } from './date-presentation';
@Component({
  selector: 'mnr-date-field',
  template: `
    <label [for]="controlId()">{{ label() }}</label>
    <div class="date-control">
      <input
        [id]="controlId()"
        type="text"
        inputmode="numeric"
        maxlength="4000"
        placeholder="dd/mm/aaaa"
        [value]="display(value())"
        (input)="valueChanged.emit(fromDisplay($any($event.target).value))"
      />
      <label class="sr-only" [for]="controlId() + '-calendar'"
        >Escolher {{ label() }} no calendário</label
      >
      <input
        class="calendar"
        [id]="controlId() + '-calendar'"
        type="date"
        [value]="value()"
        (input)="valueChanged.emit($any($event.target).value)"
      />
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 8px;
      min-width: 0;
    }
    label {
      font-size: 14px;
      font-weight: var(--font-semibold);
      line-height: 21px;
    }
    .date-control {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 44px;
    }
    input {
      width: 100%;
      min-width: 0;
      height: var(--control-height);
      font: inherit;
      font-weight: var(--font-data);
      color: var(--text);
      background: var(--control-background);
      border: 1px solid var(--control-border);
      padding: 8px 12px;
      border-radius: var(--radius-control) 0 0 var(--radius-control);
    }
    .calendar {
      padding: 8px;
      border-left: 0;
      border-radius: 0 var(--radius-control) var(--radius-control) 0;
      cursor: pointer;
    }
    .calendar::-webkit-datetime-edit {
      display: none;
    }
    .calendar::-webkit-calendar-picker-indicator {
      width: 22px;
      height: 22px;
      margin: 0;
      cursor: pointer;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  `,
})
export class DateField {
  readonly controlId = input.required<string>();
  readonly label = input.required<string>();
  readonly value = input('');
  readonly valueChanged = output<string>();
  readonly display = dateForDisplay;
  readonly fromDisplay = dateFromDisplay;
}
