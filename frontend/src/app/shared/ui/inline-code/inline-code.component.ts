import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

// Paired single backticks become code and paired ** with non-space inner
// edges become strong. The leftmost match wins, so ** inside a code span and
// backticks inside bold stay literal. Everything else remains text,
// including HTML tags, unmatched delimiters, and other Markdown syntax.
// Code between two lines of three backticks keeps its lines, as a block.
const INLINE_MARKUP = /(?<!`)```\n([\s\S]+?)\n```(?!`)|(?<!`)`([^`\n]+)`(?!`)|(?<!\*)\*\*(?=\S)([^*\n]+?)(?<=\S)\*\*(?!\*)/g;

/** The text fa-inline-code renders, without its code and strong markup. */
export function stripInlineMarkup(value: string | null | undefined): string {
  return (value ?? '').replace(INLINE_MARKUP, (_match, block?: string, code?: string, strong?: string) => block ?? code ?? strong ?? '');
}

@Component({
    selector: 'fa-inline-code',
    imports: [CommonModule],
    template: `<ng-container *ngFor="let part of parts"><code *ngIf="part.code" [class.is-block]="part.block" [attr.tabindex]="part.block ? 0 : null">{{ part.text }}</code><strong *ngIf="part.strong">{{ part.text }}</strong><ng-container *ngIf="!part.code && !part.strong">{{ part.text }}</ng-container></ng-container>`,
    styleUrls: ['./inline-code.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class InlineCodeComponent {
  parts: Array<{ text: string; code?: boolean; block?: boolean; strong?: boolean }> = [];

  @Input() set text(value: string | null | undefined) {
    const text = value ?? '';
    const parts: typeof this.parts = [];
    let start = 0;
    for (const match of text.matchAll(INLINE_MARKUP)) {
      const index = match.index!;
      if (index > start) parts.push({ text: text.slice(start, index) });
      const [, block, code, strong] = match;
      if (block !== undefined) parts.push({ text: block, code: true, block: true });
      else parts.push(code !== undefined ? { text: code, code: true } : { text: strong, strong: true });
      start = index + match[0].length;
      // The block already ends its line; where line breaks are kept, this one would be an empty line.
      if (block !== undefined && text[start] === '\n') start += 1;
    }
    if (start < text.length) parts.push({ text: text.slice(start) });
    this.parts = parts;
  }
}
