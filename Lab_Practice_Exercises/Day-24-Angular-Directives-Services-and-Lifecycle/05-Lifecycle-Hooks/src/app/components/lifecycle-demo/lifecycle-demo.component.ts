import {
  AfterContentChecked,
  AfterContentInit,
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ContentChild,
  DoCheck,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';

export interface HookLogEvent {
  hook: string;
  detail: string;
  timestamp: string;
  category: 'creation' | 'change' | 'content' | 'view' | 'destroy';
}

@Component({
  selector: 'app-lifecycle-demo',
  standalone: true,
  templateUrl: './lifecycle-demo.component.html',
  styleUrl: './lifecycle-demo.component.css',
})
export class LifecycleDemoComponent
  implements
    OnChanges,
    OnInit,
    DoCheck,
    AfterContentInit,
    AfterContentChecked,
    AfterViewInit,
    AfterViewChecked,
    OnDestroy
{
  @Input() studentName = 'Aarav Sharma';
  @Input() marks = 85;
  @Input() theme: 'light' | 'accent' = 'light';

  @Output() hookTriggered = new EventEmitter<HookLogEvent>();

  @ViewChild('previewBox') previewBox?: ElementRef<HTMLDivElement>;
  @ContentChild('projectedNote') projectedNote?: ElementRef<HTMLElement>;

  private readonly cdr = inject(ChangeDetectorRef);

  localCheckCount = 0;
  viewMeasuredWidth = 'pending';

  private emitHook(
    hook: string,
    detail: string,
    category: HookLogEvent['category']
  ): void {
    const entry: HookLogEvent = {
      hook,
      detail,
      timestamp: new Date().toLocaleTimeString(),
      category,
    };
    console.log(`[LifecycleDemoComponent] ${hook}: ${detail}`);
    this.hookTriggered.emit(entry);
  }

  ngOnChanges(changes: SimpleChanges): void {
    const summary = Object.keys(changes)
      .map((key) => {
        const change = changes[key];
        const prev = change.firstChange ? 'undefined' : JSON.stringify(change.previousValue);
        const curr = JSON.stringify(change.currentValue);
        return `${key}: ${prev} -> ${curr}`;
      })
      .join('; ');
    this.emitHook('ngOnChanges', summary || 'Input properties updated.', 'change');
  }

  ngOnInit(): void {
    this.emitHook(
      'ngOnInit',
      `Initialized component for "${this.studentName}" (marks: ${this.marks}).`,
      'creation'
    );
  }

  ngDoCheck(): void {
    this.localCheckCount += 1;
    this.emitHook(
      'ngDoCheck',
      `Change detection cycle #${this.localCheckCount} executed.`,
      'change'
    );
  }

  ngAfterContentInit(): void {
    const projectedText = this.projectedNote?.nativeElement.textContent?.trim() ?? 'No projected content';
    this.emitHook(
      'ngAfterContentInit',
      `Projected <ng-content> ready: "${projectedText}".`,
      'content'
    );
  }

  ngAfterContentChecked(): void {
    this.emitHook(
      'ngAfterContentChecked',
      'Projected <ng-content> checked for updates.',
      'content'
    );
  }

  ngAfterViewInit(): void {
    const width = this.previewBox?.nativeElement.getBoundingClientRect().width ?? 0;
    this.viewMeasuredWidth = `${Math.round(width)}px`;
    this.cdr.detectChanges();
    this.emitHook(
      'ngAfterViewInit',
      `@ViewChild(#previewBox) initialized (width: ${this.viewMeasuredWidth}).`,
      'view'
    );
  }

  ngAfterViewChecked(): void {
    const width = this.previewBox?.nativeElement.getBoundingClientRect().width ?? 0;
    this.emitHook(
      'ngAfterViewChecked',
      `Component view & child DOM checked (width: ${Math.round(width)}px).`,
      'view'
    );
  }

  ngOnDestroy(): void {
    this.emitHook(
      'ngOnDestroy',
      `Component for "${this.studentName}" destroyed; cleanup completed.`,
      'destroy'
    );
  }
}
