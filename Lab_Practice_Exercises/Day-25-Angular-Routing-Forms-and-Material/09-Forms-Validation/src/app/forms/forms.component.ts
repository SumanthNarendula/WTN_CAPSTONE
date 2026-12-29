
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TemplateFormComponent } from './template-form/template-form.component';
import { ReactiveFormComponent } from './reactive-form/reactive-form.component';

@Component({
  selector: 'app-forms',
  standalone: true,
  imports: [RouterOutlet, TemplateFormComponent, ReactiveFormComponent],
  template: `
    <header class="topbar">
      <div class="brand">WTN Forms and Validation</div>
    </header>
    <main>
      <app-template-form />
      <app-reactive-form />
    </main>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; }
    .topbar { padding: 16px 24px; background: #0b2545; color: #fff; }
    main { max-width: 1150px; margin: 24px auto; padding: 0 20px 40px; }
  `],
})
export class FormsComponent {}
