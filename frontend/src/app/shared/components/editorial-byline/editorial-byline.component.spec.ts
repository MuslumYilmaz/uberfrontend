import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PUBLIC_EDITORIAL_BYLINE } from '../../../core/content/public-editorial-facts';
import { EditorialBylineComponent } from './editorial-byline.component';

@Component({
  imports: [EditorialBylineComponent],
  template: `<div class="slot"><app-editorial-byline [updated]="updated"></app-editorial-byline></div>`,
})
class HostComponent {
  updated: string | null = null;
}

const text = (element: Element | null) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('EditorialBylineComponent', () => {
  async function render(updated: string | null) {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.updated = updated;
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('names the site and the maintainer, links the name to the public record of the work and adds the update date', async () => {
    const host = await render('Nov 22, 2026');
    expect(text(host.querySelector('.slot'))).toBe(`${PUBLIC_EDITORIAL_BYLINE} · Updated Nov 22, 2026`);
    const link = host.querySelector('[data-testid="editorial-byline-name"]')!;
    expect(link.textContent).toBe('Müslüm Yılmaz');
    expect(link.getAttribute('href')).toBe('https://github.com/MuslumYilmaz');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.getAttribute('rel')).toContain('author');
  });

  it('leaves the date out when the page has none', async () => {
    const host = await render(null);
    expect(text(host.querySelector('.slot'))).toBe(PUBLIC_EDITORIAL_BYLINE);
    expect(host.querySelector('[data-testid="editorial-byline-updated"]')).toBeNull();
  });
});
