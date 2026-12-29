import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  HookLogEvent,
  LifecycleDemoComponent,
} from './components/lifecycle-demo/lifecycle-demo.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, LifecycleDemoComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements AfterViewInit {
  readonly title = 'Angular 19 Component Lifecycle Hooks';
  readonly allHooks: string[] = [
    'ngOnChanges',
    'ngOnInit',
    'ngDoCheck',
    'ngAfterContentInit',
    'ngAfterContentChecked',
    'ngAfterViewInit',
    'ngAfterViewChecked',
    'ngOnDestroy',
  ];

  @ViewChild('logListEl') logListEl?: ElementRef<HTMLUListElement>;
  @ViewChild('totalCountEl') totalCountEl?: ElementRef<HTMLSpanElement>;

  isMounted = true;
  studentName = 'Aarav Sharma';
  marks = 85;
  theme: 'light' | 'accent' = 'light';
  projectedMessage = 'Content projected from AppComponent into <ng-content>.';

  private logTotal = 0;
  private readonly maxVisibleLogs = 60;
  private pendingLogs: HookLogEvent[] = [];

  ngAfterViewInit(): void {
    if (this.pendingLogs.length > 0) {
      const queued = [...this.pendingLogs];
      this.pendingLogs = [];
      queued.forEach((entry) => this.renderLogEntry(entry));
    }
  }

  toggleMount(): void {
    this.isMounted = !this.isMounted;
  }

  triggerInputChange(): void {
    const names = ['Aarav Sharma', 'Diya Patel', 'Kabir Rao', 'Meera Nair'];
    const currentIndex = names.indexOf(this.studentName);
    this.studentName = names[(currentIndex + 1) % names.length];
    this.marks = this.marks >= 95 ? 70 : this.marks + 5;
  }

  toggleTheme(): void {
    this.theme = this.theme === 'light' ? 'accent' : 'light';
  }

  updateProjectedContent(): void {
    this.projectedMessage = `Projected content updated at ${new Date().toLocaleTimeString()}`;
  }

  /**
   * Appends lifecycle events directly into the DOM log list so *Checked hooks
   * can be displayed live without triggering ExpressionChangedAfterItHasBeenCheckedError
   * or infinite change-detection loops.
   */
  onHookTriggered(event: HookLogEvent): void {
    this.logTotal += 1;

    if (this.totalCountEl?.nativeElement) {
      this.totalCountEl.nativeElement.textContent = String(this.logTotal);
    }

    if (!this.logListEl?.nativeElement) {
      this.pendingLogs.push(event);
      return;
    }

    this.renderLogEntry(event);
  }

  private renderLogEntry(event: HookLogEvent): void {
    const list = this.logListEl?.nativeElement;
    if (!list) {
      return;
    }

    if (this.totalCountEl?.nativeElement) {
      this.totalCountEl.nativeElement.textContent = String(this.logTotal);
    }

    const emptyItem = list.querySelector('.empty-log');
    if (emptyItem) {
      emptyItem.remove();
    }

    const li = document.createElement('li');
    li.className = `log-row cat-${event.category}`;

    const head = document.createElement('div');
    head.className = 'log-row-head';

    const hookSpan = document.createElement('span');
    hookSpan.className = 'hook-name';
    hookSpan.textContent = event.hook;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'hook-time';
    timeSpan.textContent = event.timestamp;

    head.appendChild(hookSpan);
    head.appendChild(timeSpan);

    const detailP = document.createElement('p');
    detailP.className = 'hook-detail';
    detailP.textContent = event.detail;

    li.appendChild(head);
    li.appendChild(detailP);

    list.insertBefore(li, list.firstChild);

    while (list.children.length > this.maxVisibleLogs) {
      list.removeChild(list.lastElementChild as Node);
    }
  }

  clearLogs(): void {
    this.logTotal = 0;
    if (this.totalCountEl?.nativeElement) {
      this.totalCountEl.nativeElement.textContent = '0';
    }
    const list = this.logListEl?.nativeElement;
    if (list) {
      list.innerHTML = '<li class="empty-log">Log cleared. Trigger an action to inspect hooks.</li>';
    }
  }
}
