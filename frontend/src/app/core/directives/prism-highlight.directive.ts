import { isPlatformBrowser } from '@angular/common';
import {
    AfterViewInit,
    Directive,
    ElementRef,
    Input,
    OnChanges,
    PLATFORM_ID,
    SimpleChanges,
    inject,
} from '@angular/core';

// Includes markup. A second import of prism-markup would replace it and leave script and style inside html plain.
import 'prismjs';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-typescript';
// The order matters: jsx copies the javascript and markup grammars as it loads, and tsx copies jsx and typescript.
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';

declare const Prism: any;

/**
 * Usage:
 * <code prism [lang]="'javascript'" [code]="yourCodeString"></code>
 */
@Directive({
    selector: 'code[prism]',
    standalone: true,
})
export class PrismHighlightDirective implements OnChanges, AfterViewInit {
    @Input() lang = 'javascript';
    @Input() code = '';
    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    constructor(private el: ElementRef<HTMLElement>) { }

    ngAfterViewInit(): void {
        this.render();
    }

    ngOnChanges(_: SimpleChanges): void {
        this.render();
    }

    private render(): void {
        const element = this.el.nativeElement;
        element.className = `language-${this.lang || 'javascript'}`;
        element.textContent = this.code ?? '';
        if (!this.isBrowser || typeof Prism === 'undefined') return;
        // Let Prism do its thing.
        Prism.highlightElement(element);
    }
}
