import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { TaskEvidence, TaskEvidenceCompany, TaskEvidenceReport } from '../../../core/models/task-evidence.model';
import { formatReportMonth, formatReportRange, joinNames, numberWord } from '../../../core/utils/task-evidence.util';
import { CompanyBrand, companyBrandFor } from '../../company-branding';
import { FaButtonComponent } from '../../ui/button/fa-button.component';
import { isUnlinkedSourceUrl } from '../../../core/utils/unlinked-source-hosts';

/** A visitor sees the first company open and the rest under the Premium lock; a member sees every company. */
export type CompanyStripMode = 'visitor' | 'member';

type LeadPart = { text: string; strong?: boolean };

type StripRow = {
  company: TaskEvidenceCompany;
  brand: CompanyBrand;
  locked: boolean;
  /** "Onsite · Jul 2019 · LeetCode Discuss": the round, the newest report's month and its publisher. */
  where: string;
  /** The note of the newest report that has one, and "Blind, Oct 2021: " when an older report wrote it. */
  note: string;
  noteFrom: string;
  /** The reports the row names, newest first, and "12 more accounts" for the rest. */
  shown: readonly TaskEvidenceReport[];
  more: string;
  /** A locked row keeps the note's first words readable before the blur. */
  lead: string;
  rest: string;
};

export const COMPANY_STRIP_PROVENANCE = 'Self-reported accounts; the task is modelled on them, not copied.';
export const COMPANY_STRIP_PROVENANCE_FULL =
  'Self-reported accounts. The task is modelled on them, not copied, and they are not official questions.';

const MARKS_SHOWN = 5;
/** A row names up to six reports and counts the rest: most of a long list would repeat one neutral label. */
const REPORTS_SHOWN = 6;
const LEAD_WORDS = 3;

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);
const companyNoun = (count: number) => plural(count, 'company', 'companies');

/**
 * The companies that tag a coding task, under the task's title: a stack of marks and one sentence closed, the public
 * reports per company open. The same DOM renders on the server; the mode only decides what a row shows and links.
 * Locked rows carry their real text blurred inside `data-nosnippet` and `inert`, as the company guides do.
 */
@Component({
  selector: 'app-company-strip',
  imports: [RouterLink, FaButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (companies().length) {
      <section
        class="company-strip"
        [class.company-strip--expanded]="expanded()"
        data-testid="company-strip"
        [attr.data-mode]="mode()"
        aria-label="Where this task was asked">
        <div class="company-strip__head">
          <span class="company-strip__stack" aria-hidden="true">
            @for (row of marks(); track row.company.slug) {
              <span class="company-strip__mark company-strip__mark--stacked" [class.company-strip__mark--locked]="row.locked">
                @if (row.brand.logoUrl) {
                  <img class="company-strip__logo" [src]="row.brand.logoUrl" alt="" loading="lazy" decoding="async" />
                } @else {
                  <span class="company-strip__monogram">{{ row.brand.monogram }}</span>
                }
              </span>
            }
          </span>
          <p class="company-strip__lead" data-testid="company-strip-lead">@for (part of lead(); track $index) {@if (part.strong) {<b>{{ part.text }}</b>} @else {{{ part.text }}}}</p>
        </div>
        <div class="company-strip__meta">
          @for (segment of meta(); track $index; let first = $first) {
            @if (!first) {<span aria-hidden="true">·</span>}
            <span class="company-strip__meta-item">{{ segment }}</span>
          }
          @if (!expandable() && openSetLink(); as set) {
            <a class="company-strip__link" [routerLink]="set.link" data-testid="company-strip-set">{{ set.label }}</a>
          }
          @if (expandable() && openGuideLink(); as guide) {
            <a class="company-strip__link" [routerLink]="guide.link" data-testid="company-strip-guide">{{ guide.label }}</a>
          }
          @if (expandable()) {
            <button
              faButton
              variant="ghost"
              size="sm"
              class="company-strip__toggle"
              type="button"
              data-testid="company-strip-toggle"
              [attr.aria-expanded]="expanded()"
              (click)="toggle.emit(!expanded())">{{ toggleLabel() }}</button>
          }
        </div>

        @if (expanded() && expandable()) {
          <div class="company-strip__rows" data-testid="company-strip-rows">
            @for (row of rows(); track row.company.slug) {
              <div
                class="company-strip__row"
                [class.company-strip__row--locked]="row.locked"
                [attr.data-testid]="'company-strip-row-' + row.company.slug"
                [attr.data-locked]="row.locked ? '' : null"
                [attr.inert]="row.locked ? '' : null">
                <span class="company-strip__mark" [class.company-strip__mark--locked]="row.locked" aria-hidden="true">
                  @if (row.brand.logoUrl) {
                    <img class="company-strip__logo" [src]="row.brand.logoUrl" alt="" loading="lazy" decoding="async" />
                  } @else {
                    <span class="company-strip__monogram">{{ row.brand.monogram }}</span>
                  }
                </span>
                <div class="company-strip__body">
                  <p class="company-strip__row-head">
                    @if (row.locked) {
                      <span class="company-strip__sr">Premium company.</span><b class="company-strip__name premium-locked" data-nosnippet aria-hidden="true">{{ row.brand.label }}</b>
                    } @else {
                      <b class="company-strip__name">{{ row.brand.label }}</b>
                    }
                    @if (row.where) {<span class="company-strip__where"> · {{ row.where }}</span>}
                  </p>
                  @if (row.note) {
                    @if (row.locked) {
                      <p class="company-strip__text company-strip__text--locked">
                        <span>{{ row.noteFrom }}{{ row.lead }}</span>
                        <span class="premium-locked" data-nosnippet aria-hidden="true">{{ row.rest }}</span>
                      </p>
                    } @else {
                      <p class="company-strip__text">{{ row.noteFrom }}{{ row.note }}</p>
                    }
                  } @else if (!row.company.reports.length && !row.locked) {
                    <p class="company-strip__text">No public report quotes it.</p>
                  }
                  @if (!row.locked) {
                    <div class="company-strip__links">
                      @for (report of row.shown; track report.url) {
                        @if (linked(report.url)) {
                          <a
                            class="company-strip__link"
                            [href]="report.url"
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            [attr.title]="report.label">{{ reportLabel(report) }} ↗</a>
                        } @else {
                          <span class="company-strip__report">{{ reportLabel(report) }}</span>
                        }
                      }
                      @if (row.more) {<span class="company-strip__report" data-testid="company-strip-more">{{ row.more }}</span>}
                      @if (row.company.followUp; as followUp) {
                        @if (mode() === 'member') {
                          <a class="company-strip__link" [routerLink]="['/companies', row.company.slug, 'preview']">Follow-up guide: {{ followUp.title }}</a>
                        } @else {
                          <span class="company-strip__dead" data-testid="company-strip-follow-up-locked">
                            <svg class="company-strip__lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
                            Follow-up guide, {{ followUp.title }}: Premium
                          </span>
                        }
                      }
                      @if (row.company.set; as set) {
                        <a class="company-strip__link" [routerLink]="['/companies', row.company.slug, 'preview']">{{ row.brand.label }} set, {{ set.total }} questions →</a>
                      }
                    </div>
                  }
                </div>
              </div>
            }

            @if (mode() === 'visitor' && lockCard(); as card) {
              <div class="company-strip__card" data-testid="company-strip-lock">
                <p class="company-strip__card-title">{{ card.title }}</p>
                <ul class="company-strip__card-list">
                  @for (item of card.items; track $index) {<li>{{ item }}</li>}
                </ul>
                <div class="company-strip__cta">
                  <ng-content select="[companyStripCta]"></ng-content>
                  @if (priceLine()) {<span class="company-strip__price" data-testid="company-strip-price">{{ priceLine() }}</span>}
                </div>
                <p class="company-strip__note">{{ provenance }}</p>
              </div>
            }

            @if (mode() === 'member') {
              <div class="company-strip__footer" data-testid="company-strip-footer">
                @if (setOnly().length) {
                  <p class="company-strip__footer-line">
                    {{ setOnlySentence() }}
                    @for (company of setOnly(); track company.slug; let last = $last) {
                      <a class="company-strip__link" [routerLink]="['/companies', company.slug, 'preview']">{{ brand(company).label }} set, {{ company.set?.total }}</a>@if (!last) {<span aria-hidden="true"> · </span>}
                    }
                  </p>
                }
                <p class="company-strip__footer-line">{{ provenanceFull }}</p>
              </div>
            }
          </div>
        }
      </section>
    }
  `,
  styleUrls: ['./company-strip.component.css'],
})
export class CompanyStripComponent {
  readonly evidence = input<TaskEvidence | null | undefined>(null);
  readonly mode = input<CompanyStripMode>('visitor');
  readonly expanded = input(false);
  /** The regional Premium price line for the lock card; the parent owns pricing. */
  readonly priceLine = input<string | null | undefined>(null);
  /** The expanded state the reader asked for; the parent owns it. */
  readonly toggle = output<boolean>();

  readonly provenance = COMPANY_STRIP_PROVENANCE;
  readonly provenanceFull = COMPANY_STRIP_PROVENANCE_FULL;

  readonly companies = computed(() => this.evidence()?.companies ?? []);
  /** The company a visitor sees open: the generator lists the first reported tag first, else the first tag. */
  readonly open = computed(() => this.companies()[0] ?? null);
  readonly reported = computed(() => this.companies().filter((company) => company.reports.length > 0));
  /** Tagged companies no public report backs: their guides list the task, nothing more. */
  readonly setOnly = computed(() => this.companies().filter((company) => !company.reports.length && company.set && company !== this.open()));
  /** Reported companies a visitor does not see open. */
  readonly lockedReported = computed(() => this.reported().filter((company) => company !== this.open()));
  /** One company nobody reported leaves nothing to open; everything else has rows or a lock worth showing. */
  readonly expandable = computed(() => {
    const open = this.open();
    return !!open && (this.reported().length > 0 || this.companies().length > 1 || !!open.followUp);
  });

  readonly rows = computed<StripRow[]>(() => {
    const open = this.open();
    if (!open) return [];
    const visitor = this.mode() === 'visitor';
    return [open, ...this.lockedReported()].map((company) => this.row(company, visitor && company !== open));
  });

  readonly marks = computed(() => this.rows().slice(0, MARKS_SHOWN));

  readonly lead = computed<LeadPart[]>(() => {
    const companies = this.companies();
    const open = this.open();
    if (!open) return [];
    const strong = (text: string): LeadPart => ({ text, strong: true });
    const plain = (text: string): LeadPart => ({ text });
    const names = (list: TaskEvidenceCompany[]) => list.map((company) => this.brand(company).label);
    const reported = this.reported();
    const openReported = open.reports.length > 0;
    if (this.mode() === 'member') {
      if (!reported.length) return [plain('Asked at '), ...this.joinParts(names(companies))];
      if (openReported) return [plain('Reported in interviews at '), ...this.joinParts(names(reported))];
      return [plain('Asked at '), strong(this.brand(open).label), plain('; reported in interviews at '), ...this.joinParts(names(reported))];
    }
    const others = this.lockedReported().length;
    if (openReported) {
      if (!others) return [plain(open.reports.length === 1 ? 'Reported in an interview at ' : 'Reported in interviews at '), strong(this.brand(open).label)];
      return [plain('Reported in interviews at '), strong(this.brand(open).label), plain(' and '), strong(`${others} more ${companyNoun(others)}`)];
    }
    if (others) {
      return [plain('Asked at '), strong(this.brand(open).label), plain(', with interview reports from '), strong(`${others} other ${companyNoun(others)}`)];
    }
    const more = companies.length - 1;
    return more
      ? [plain('Asked at '), strong(this.brand(open).label), plain(' and '), strong(`${more} more ${companyNoun(more)}`)]
      : [plain('Asked at '), strong(this.brand(open).label)];
  });

  readonly meta = computed<string[]>(() => {
    const evidence = this.evidence();
    const open = this.open();
    if (!evidence || !open) return [];
    const segments: string[] = [];
    const count = evidence.reportCount;
    const range = formatReportRange(evidence.range);
    if (count > 0) {
      segments.push(`${count === 1 ? 'One public report' : `${count} public reports`}${range ? `, ${range}` : ''}`);
    } else if (this.expandable()) {
      const sets = this.companies().filter((company) => company.set);
      if (sets.length) {
        segments.push(this.mode() === 'member'
          ? `In our ${joinNames(sets.map((company) => this.brand(company).label))} question ${plural(sets.length, 'set', 'sets')}`
          : sets.length === 1
            ? `In our ${this.brand(sets[0]).label} question set`
            : `In ${numberWord(sets.length)} company question sets`);
      }
    }
    const locked = this.lockedReported().length;
    if (this.mode() === 'visitor' && locked) segments.push(`the other ${numberWord(locked)} ${companyNoun(locked)}: Premium`);
    const setOnly = this.setOnly();
    if (this.mode() === 'member' && setOnly.length && !this.expanded()) {
      segments.push(`also in our ${joinNames(setOnly.map((company) => this.brand(company).label))} ${plural(setOnly.length, 'set', 'sets')}`);
    }
    return segments;
  });

  readonly toggleLabel = computed(() => {
    if (this.expanded()) return 'Hide';
    return this.mode() === 'visitor' ? 'See where it was asked' : 'How it was asked';
  });

  /**
   * The open company's guide, linked from the closed line so the link is in the server-rendered page: the task
   * pages are how search reaches the company guides, and the reports block that used to carry this link is gone.
   * The open company is the one a visitor may read, so the link names nothing the lock hides.
   */
  readonly openGuideLink = computed(() => {
    const open = this.open();
    if (!open?.set) return null;
    return { link: ['/companies', open.slug, 'preview'], label: `${this.brand(open).label} frontend interview questions` };
  });

  /** The one static case: a single company nobody reported links its set from the closed line. */
  readonly openSetLink = computed(() => {
    const open = this.open();
    if (!open?.set) return null;
    return { link: ['/companies', open.slug, 'preview'], label: `${this.brand(open).label} set, ${open.set.total} questions →` };
  });

  readonly lockCard = computed(() => {
    const open = this.open();
    if (!open) return null;
    const locked = this.lockedReported().length;
    const sets = this.companies().filter((company) => company.set);
    const items: string[] = [];
    if (locked) {
      items.push(locked === 1
        ? 'The company, the round and the wording the interviewer used, with the report link'
        : `The ${numberWord(locked)} companies, the round and the wording each interviewer used, with the report links`);
    }
    if (open.followUp) items.push(`The ${this.brand(open).label} follow-up guide: ${open.followUp.title}`);
    if (sets.length > 1) {
      const totals = sets.map((company) => company.set!.total);
      items.push(`Each company's full question list, ${Math.min(...totals)} to ${Math.max(...totals)} questions`);
    } else if (sets.length === 1 && (locked || this.setOnly().length)) {
      items.push(`${this.brand(sets[0]).label}'s full question list, ${sets[0].set!.total} questions`);
    }
    if (!locked && !open.followUp && !this.setOnly().length) return null;
    const title = locked
      ? `Premium shows the other ${numberWord(locked)} ${companyNoun(locked)}`
      : open.followUp
        ? 'Premium opens the follow-up guide'
        : 'Premium opens the company question sets';
    return { title, items };
  });

  setOnlySentence(): string {
    const setOnly = this.setOnly();
    const names = joinNames(setOnly.map((company) => this.brand(company).label));
    return setOnly.length === 1
      ? `${names} lists this task in its set; no public report names it there.`
      : `${names} list this task in their sets; no public report names it there.`;
  }

  brand(company: TaskEvidenceCompany): CompanyBrand {
    return companyBrandFor(company.slug) ?? { slug: company.slug, label: company.slug, monogram: company.slug.charAt(0).toUpperCase() };
  }

  /** A competing prep site's account keeps its label and date but no link. */
  linked(url: string): boolean {
    return !isUnlinkedSourceUrl(url);
  }

  reportLabel(report: TaskEvidenceReport): string {
    const month = formatReportMonth(report.date);
    return month ? `${report.publisher}, ${month}` : report.publisher;
  }

  /** Reports a reader can open keep their place first; the newest of the others fill up the row. Their order stays. */
  private shownReports(reports: readonly TaskEvidenceReport[]): readonly TaskEvidenceReport[] {
    if (reports.length <= REPORTS_SHOWN) return reports;
    const linked = reports.filter((report) => this.linked(report.url));
    const kept = new Set([...linked, ...reports.filter((report) => !this.linked(report.url))].slice(0, REPORTS_SHOWN));
    return reports.filter((report) => kept.has(report));
  }

  private row(company: TaskEvidenceCompany, locked: boolean): StripRow {
    const newest = company.reports[0];
    const shown = this.shownReports(company.reports);
    const hidden = company.reports.length - shown.length;
    const where = [company.round ?? '', newest ? formatReportMonth(newest.date) : '', newest?.publisher ?? ''].filter(Boolean).join(' · ');
    const noted = company.reports.find((report) => report.note);
    const note = noted?.note ?? '';
    const words = note.split(' ');
    const brand = this.brand(company);
    const leadCount = locked ? this.readableLeadWords(words, brand) : 0;
    return {
      company,
      brand,
      locked,
      where,
      note,
      // The head shows the newest report and notes say "this loop", so an older report's note names its report.
      noteFrom: noted && noted !== newest ? `${this.reportLabel(noted)}: ` : '',
      shown,
      more: hidden ? `${hidden} more ${plural(hidden, 'account', 'accounts')}` : '',
      lead: locked ? words.slice(0, leadCount).join(' ') : '',
      rest: locked ? words.slice(leadCount).join(' ') : '',
    };
  }

  /**
   * How many of a locked note's first words stay readable: up to three, and never the company's own name, which a
   * note often opens with ("One senior Netflix account ..."). The name, its first word and the slug all count.
   */
  private readableLeadWords(words: string[], brand: CompanyBrand): number {
    const squash = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
    const names = [brand.label, brand.label.split(/\s+/)[0], brand.slug].map(squash).filter((name) => name.length > 1);
    const at = words.slice(0, LEAD_WORDS).findIndex((word) => {
      const token = squash(word);
      return token.length > 1 && names.some((name) => token.includes(name) || (name.includes(token) && token.length > 3));
    });
    return at < 0 ? Math.min(LEAD_WORDS, words.length) : at;
  }

  private joinParts(names: string[]): LeadPart[] {
    const parts: LeadPart[] = [];
    names.forEach((name, index) => {
      if (index > 0) parts.push({ text: index === names.length - 1 ? ' and ' : ', ' });
      parts.push({ text: name, strong: true });
    });
    return parts;
  }
}
