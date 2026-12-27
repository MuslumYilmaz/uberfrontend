import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnDestroy, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { firstValueFrom, Subscription } from 'rxjs';
import { distinctUntilChanged, filter, map, startWith } from 'rxjs/operators';
import { QuestionKind } from '../../../core/models/question.model';
import { Tech } from '../../../core/models/user.model';
import { MasteryPathResolved } from '../../../core/resolvers/mastery-path.resolver';
import { MasteryProgressService } from '../../../core/services/mastery-progress.service';
import { QuestionListItem, QuestionService } from '../../../core/services/question.service';
import { SeoService } from '../../../core/services/seo.service';
import { UserProgressService } from '../../../core/services/user-progress.service';
import { getMasteryPathBySlug } from '../../../shared/mastery/mastery.registry';
import {
  MasteryActionTarget,
  MasteryItem,
  MasteryItemType,
  MasteryModuleView,
  MasteryPath,
} from '../../../shared/mastery/mastery-path.model';
import { OfflineBannerComponent } from '../../../shared/components/offline-banner/offline-banner';
import { MasteryModuleListComponent } from './components/mastery-module-list.component';
import { MasterySidePanelComponent } from './components/mastery-side-panel.component';

type ItemTypeFilter = 'all' | MasteryItemType;
type TargetQuery = { tech: Tech; kind: QuestionKind; query: string };
type PracticeItem = { tech: Tech; kind: QuestionKind; id: string };

@Component({
    selector: 'app-mastery-path-page',
    imports: [
        CommonModule,
        RouterModule,
        OfflineBannerComponent,
        MasteryModuleListComponent,
        MasterySidePanelComponent,
    ],
    styles: [`
    :host { display: block; color: var(--uf-text-primary); background: var(--uf-bg); }

    .wrap {
      --mastery-accent: var(--uf-mastery-accent);
      --mastery-accent-soft: var(--uf-mastery-accent-soft);
      --mastery-tint: var(--uf-mastery-surface-tint);

      max-width: 1120px;
      margin: 0 auto;
      padding: 24px clamp(18px, 4vw, 28px) 48px;
      display: grid;
      gap: 16px;
    }

    .hero {
      border-radius: var(--uf-card-radius);
      border: 1px solid color-mix(in srgb, var(--mastery-accent) 44%, var(--uf-border-subtle) 56%);
      background: linear-gradient(
        140deg,
        color-mix(in srgb, var(--mastery-accent-soft) 26%, var(--uf-surface) 74%) 0%,
        color-mix(in srgb, var(--mastery-tint) 28%, var(--uf-surface-alt) 72%) 100%
      );
      box-shadow: var(--uf-card-shadow);
      padding: 16px;
      display: grid;
      gap: 12px;
    }

    .hero__title {
      margin: 0;
      color: var(--uf-text-primary);
    }

    .hero__subtitle {
      margin: 0;
      max-width: 860px;
      color: color-mix(in srgb, var(--uf-text-primary) 78%, transparent);
    }

    .hero__meta {
      display: grid;
      gap: 6px;
    }

    .hero__meta-line {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      align-items: center;
      font-size: 13px;
      color: color-mix(in srgb, var(--uf-text-primary) 68%, transparent);
    }

    .hero__bar {
      position: relative;
      height: 8px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--uf-surface-alt) 80%, var(--uf-surface));
      overflow: hidden;
    }

    .hero__bar > span {
      position: absolute;
      inset: 0;
      width: var(--progress, 0%);
      border-radius: 999px;
      background: color-mix(in srgb, var(--mastery-accent) 64%, #10b981 36%);
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }

    .hero__resume,
    .hero__reset {
      border-radius: var(--uf-radius-pill);
      border: 1px solid var(--uf-border-subtle);
      text-decoration: none;
      background: color-mix(in srgb, var(--uf-surface) 92%, var(--uf-surface-alt));
      color: var(--uf-text-primary);
      font-size: 12px;
      font-weight: 700;
      padding: 8px 12px;
      transition: border-color 160ms ease, background-color 160ms ease;
      cursor: pointer;
    }

    .hero__resume:hover,
    .hero__reset:hover {
      border-color: color-mix(in srgb, var(--uf-border-subtle) 60%, var(--mastery-accent) 40%);
      background: color-mix(in srgb, var(--mastery-accent) 16%, var(--uf-surface));
    }

    .hero__reset {
      font-family: inherit;
    }

    .rail {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 8px;
    }

    .rail__item {
      border: 1px solid var(--uf-border-subtle);
      border-radius: 10px;
      background: color-mix(in srgb, var(--uf-surface) 94%, var(--uf-surface-alt));
      color: var(--uf-text-primary);
      padding: 10px;
      display: grid;
      gap: 4px;
      text-align: left;
      cursor: pointer;
      transition: border-color 160ms ease, background-color 160ms ease;
    }

    .rail__item:hover {
      border-color: color-mix(in srgb, var(--uf-border-subtle) 60%, var(--mastery-accent) 40%);
      background: color-mix(in srgb, var(--mastery-accent) 12%, var(--uf-surface));
    }

    .rail__item--active {
      border-color: color-mix(in srgb, var(--mastery-accent) 62%, var(--uf-border-subtle));
      background: color-mix(in srgb, var(--mastery-accent) 18%, var(--uf-surface));
    }

    .rail__item--locked .rail__title,
    .rail__item--locked .rail__meta {
      color: color-mix(in srgb, var(--uf-text-tertiary) 86%, transparent);
    }

    .rail__item--active.rail__item--locked .rail__title,
    .rail__item--active.rail__item--locked .rail__meta {
      color: color-mix(in srgb, var(--uf-text-primary) 82%, transparent);
    }

    .rail__title {
      font-size: 12px;
      font-weight: 700;
      line-height: 1.2;
    }

    .rail__meta {
      font-size: 11px;
      color: color-mix(in srgb, var(--uf-text-secondary) 84%, transparent);
    }

    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    .filter {
      border-radius: var(--uf-radius-pill);
      border: 1px solid var(--uf-border-subtle);
      background: color-mix(in srgb, var(--uf-surface) 94%, var(--uf-surface-alt));
      color: var(--uf-text-secondary);
      padding: 6px 11px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .filter--active {
      color: var(--uf-text-primary);
      border-color: color-mix(in srgb, var(--uf-border-subtle) 58%, var(--mastery-accent) 42%);
      background: color-mix(in srgb, var(--mastery-accent) 15%, var(--uf-surface));
    }

    .layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 300px;
      gap: 14px;
      align-items: start;
    }

    @media (max-width: 1080px) {
      .layout { grid-template-columns: 1fr; }
      .rail { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }

    @media (max-width: 760px) {
      .rail { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .hero { padding: 14px; }
    }
  `],
    template: `
    <div
      class="wrap fa-body"
      *ngIf="path() as masteryPath"
    >
      <section class="hero">
        <h1 class="hero__title fa-page-title">{{ masteryPath.title }}</h1>
        <p class="hero__subtitle fa-meta-text">{{ masteryPath.subtitle }}</p>

        <div class="hero__meta">
          <div class="hero__meta-line">
            <span>{{ overallCompletedCount() }}/{{ totalItemCount() }} complete</span>
            <span>{{ overallPercent() }}/100 mastery score</span>
            <span>Knowledge {{ masteryPath.scoring.knowledgeWeight }}% · Coding {{ masteryPath.scoring.codingWeight }}%</span>
          </div>
          <div class="hero__bar" [style.--progress]="overallPercent() + '%'">
            <span></span>
          </div>
        </div>

        <div class="hero__actions" *ngIf="masteryPath.availability === 'active'">
          <a
            *ngIf="resumeLink() as resume"
            class="hero__resume"
            [routerLink]="resume.route"
            [queryParams]="resume.queryParams"
            [state]="resume.state">
            Resume: {{ resume.title }}
          </a>

          <button type="button" class="hero__reset" (click)="resetProgress()">Reset progress</button>
        </div>
      </section>

      <ng-container>
        <nav class="rail" aria-label="Mastery modules">
          <button
            *ngFor="let view of unfilteredModuleViews()"
            type="button"
            class="rail__item"
            [class.rail__item--active]="view.module.id === activeModuleId()"
            [class.rail__item--locked]="view.locked"
            (click)="setActiveModule(view.module.id)">
            <span class="rail__title">{{ view.module.title }}</span>
            <span class="rail__meta">{{ view.module.scoreBand }}</span>
            <span class="rail__meta">{{ view.completedCount }}/{{ view.totalCount }} complete</span>
          </button>
        </nav>

        <section class="filters" aria-label="Mastery filters">
          <button
            *ngFor="let option of typeFilters"
            type="button"
            class="filter"
            [class.filter--active]="typeFilter() === option.id"
            (click)="setTypeFilter(option.id)">
            {{ option.label }}
          </button>

          <button
            type="button"
            class="filter"
            [class.filter--active]="incompleteOnly()"
            (click)="toggleIncompleteOnly()">
            Incomplete only
          </button>
        </section>

        <section class="layout">
          <app-mastery-module-list
            [moduleViews]="filteredModuleViews()"
            [activeModuleId]="activeModuleId()"
            [completedItemIds]="completedSet()"
            (moduleSelected)="setActiveModule($event)"
            (toggleItemCompletion)="toggleItemCompletion($event)">
          </app-mastery-module-list>

          <app-mastery-side-panel
            [module]="activeModuleView()?.module ?? null"
            [moduleCompletionPercent]="activeModuleView()?.completionPercent ?? 0"
            [moduleCompletedCount]="activeModuleView()?.completedCount ?? 0"
            [moduleTotalCount]="activeModuleView()?.totalCount ?? 0"
            [moduleLocked]="activeModuleView()?.locked ?? false"
            [knowledgeWeight]="masteryPath.scoring.knowledgeWeight"
            [codingWeight]="masteryPath.scoring.codingWeight">
          </app-mastery-side-panel>
        </section>
      </ng-container>

      <app-offline-banner></app-offline-banner>
    </div>
  `
})
export class MasteryPathPageComponent implements OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);
  private readonly progress = inject(MasteryProgressService);
  private readonly questionService = inject(QuestionService);
  private readonly userProgress = inject(UserProgressService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private sub?: Subscription;
  private readonly summaryCache = new Map<string, Promise<QuestionListItem[]>>();
  private readonly targetQuestionMapSig = signal<Map<string, string>>(new Map<string, string>());
  private readonly autoCompletedSetSig = signal<Set<string>>(new Set<string>());
  private readonly supportedTechs = new Set<Tech>([
    'javascript',
    'react',
    'angular',
    'vue',
    'html',
    'css',
  ]);
  private targetBuildVersion = 0;

  readonly typeFilters: Array<{ id: ItemTypeFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'trivia', label: 'Trivia' },
    { id: 'predict', label: 'Predict Output' },
    { id: 'coding', label: 'Coding' },
    { id: 'checkpoint', label: 'Checkpoint' },
  ];

  readonly resolvedSig = signal<MasteryPathResolved | null>(null);
  readonly activeModuleId = signal<string | null>(null);
  readonly typeFilter = signal<ItemTypeFilter>('all');
  readonly incompleteOnly = signal(false);

  readonly completedSet = computed(() => {
    const manual = this.progress.completedSet();
    const auto = this.autoCompletedSetSig();
    if (!auto.size) return manual;

    const merged = new Set(manual);
    for (const itemId of auto) merged.add(itemId);
    return merged;
  });

  readonly path = computed(() => this.resolvedSig()?.path ?? null);

  readonly moduleLockMap = computed(() => {
    const path = this.path();
    const completed = this.completedSet();
    const map = new Map<string, boolean>();

    if (!path) return map;

    for (const module of path.modules) {
      const unlock = module.unlockRule;
      const locked = unlock.kind === 'checkpoint' ? !completed.has(unlock.checkpointItemId) : false;
      map.set(module.id, locked);
    }

    return map;
  });

  readonly unfilteredModuleViews = computed<MasteryModuleView[]>(() => {
    const path = this.path();
    if (!path) return [];

    const lockMap = this.moduleLockMap();
    const completed = this.completedSet();

    const itemsByModule = new Map<string, MasteryItem[]>();
    for (const module of path.modules) itemsByModule.set(module.id, []);
    for (const item of path.items) {
      const bucket = itemsByModule.get(item.moduleId);
      if (!bucket) continue;
      bucket.push(item);
    }

    return path.modules.map((module) => {
      const items = itemsByModule.get(module.id) ?? [];
      const totalCount = items.length;
      const completedCount = items.reduce((count, item) => (completed.has(item.id) ? count + 1 : count), 0);
      const completionPercent = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

      return {
        module,
        items,
        totalCount,
        completedCount,
        completionPercent,
        locked: lockMap.get(module.id) ?? false,
      };
    });
  });

  readonly filteredModuleViews = computed<MasteryModuleView[]>(() => {
    const selectedType = this.typeFilter();
    const incompleteOnly = this.incompleteOnly();
    const completed = this.completedSet();

    return this.unfilteredModuleViews().map((view) => {
      const items = view.items.filter((item) => {
        if (selectedType !== 'all' && item.type !== selectedType) return false;
        if (incompleteOnly && completed.has(item.id)) return false;
        return true;
      });

      return {
        ...view,
        items,
      };
    });
  });

  readonly activeModuleView = computed<MasteryModuleView | null>(() => {
    const activeId = this.activeModuleId();
    const views = this.unfilteredModuleViews();
    if (!views.length) return null;

    return views.find((view) => view.module.id === activeId) ?? views[0];
  });

  readonly totalItemCount = computed(() => this.path()?.items.length ?? 0);

  readonly overallCompletedCount = computed(() => {
    const completed = this.completedSet();
    let count = 0;
    for (const item of this.path()?.items ?? []) {
      if (completed.has(item.id)) count += 1;
    }
    return count;
  });

  readonly overallPercent = computed(() => {
    const total = this.totalItemCount();
    if (!total) return 0;
    return Math.round((this.overallCompletedCount() / total) * 100);
  });

  readonly resumeItem = computed<MasteryItem | null>(() => {
    const completed = this.completedSet();

    for (const view of this.unfilteredModuleViews()) {
      if (view.locked) continue;
      for (const item of view.items) {
        if (!completed.has(item.id)) return item;
      }
    }

    return null;
  });

  /** Opens the question of the next open item, as its row does: the item's own phrase is no search of the library. */
  readonly resumeLink = computed(() => {
    const item = this.resumeItem();
    if (!item) return null;

    const question = this.questionOf(item);
    if (question) {
      const session = this.sessionFrom(question, item.moduleId);
      return {
        title: item.title,
        route: ['/', question.tech, question.kind, question.id],
        queryParams: undefined,
        state: { session, returnToUrl: this.router.url, returnLabel: 'Back to mastery track', sessionSource: 'mastery' },
      };
    }

    // Until the lists have loaded: the library, on the item's technology and kind.
    const search = this.parseTargetQuery(item.target);
    return {
      title: item.title,
      route: item.target?.route,
      queryParams: search ? { tech: search.tech, kind: search.kind } : item.target?.queryParams,
      state: undefined,
    };
  });

  constructor() {
    this.sub = this.route.data
      .pipe(
        startWith(this.route.snapshot.data),
        filter((data) => Object.prototype.hasOwnProperty.call(data, 'masteryPath')),
        map((data) => (data['masteryPath'] as MasteryPathResolved | null) ?? null),
        distinctUntilChanged((a, b) => a?.slug === b?.slug),
      )
      .subscribe((resolved) => {
        if (!resolved) {
          const slug = String(this.route.snapshot.paramMap.get('slug') || '').trim();
          if (!slug) return;
          if (!getMasteryPathBySlug(slug)) {
            void this.refreshTargetQuestionMap(null);
            this.go404();
          }
          return;
        }

        this.resolvedSig.set(resolved);
        this.progress.load(resolved.slug);
        void this.refreshTargetQuestionMap(resolved.path);
        this.typeFilter.set('all');
        this.incompleteOnly.set(false);

        this.seo.updateTags({
          title: resolved.path.title,
          description: resolved.path.description,
          canonical: `/guides/framework-prep/${resolved.slug}/mastery`,
          keywords: ['javascript mastery', 'frontend interview preparation', 'coding + trivia track'],
        });
      });

    effect(
      () => {
        const views = this.unfilteredModuleViews();
        const current = this.activeModuleId();
        if (!views.length) {
          this.activeModuleId.set(null);
          return;
        }

        if (current && views.some((view) => view.module.id === current)) return;

        const firstUnlocked = views.find((view) => !view.locked);
        this.activeModuleId.set(firstUnlocked?.module.id ?? views[0].module.id);
      },
      { allowSignalWrites: true },
    );

    effect(
      () => {
        const solved = new Set(this.userProgress.solvedIds());
        const targetMap = this.targetQuestionMapSig();
        const autoCompleted = new Set<string>();

        for (const [itemId, questionId] of targetMap) {
          if (solved.has(questionId)) autoCompleted.add(itemId);
        }

        this.autoCompletedSetSig.set(autoCompleted);
      },
      { allowSignalWrites: true },
    );
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  setActiveModule(moduleId: string): void {
    this.activeModuleId.set(moduleId);
  }

  setTypeFilter(filter: ItemTypeFilter): void {
    this.typeFilter.set(filter);
  }

  toggleIncompleteOnly(): void {
    this.incompleteOnly.update((prev) => !prev);
  }

  toggleItemCompletion(itemId: string): void {
    if (!itemId) return;

    const path = this.path();
    if (!path) return;

    const item = path.items.find((entry) => entry.id === itemId);
    if (!item) return;

    const isLocked = this.moduleLockMap().get(item.moduleId) ?? false;
    if (isLocked) return;

    this.progress.toggle(itemId);
  }

  resetProgress(): void {
    this.progress.resetActive();
  }

  private questionOf(item: MasteryItem): PracticeItem | null {
    const id = this.targetQuestionMapSig().get(item.id);
    const target = this.parseTargetQuery(item.target);
    return id && target ? { tech: target.tech, kind: target.kind, id } : null;
  }

  /** The questions of the module, each once, so a reader can go on to the next one. */
  private sessionFrom(question: PracticeItem, moduleId: string): { items: PracticeItem[]; index: number } {
    const items: PracticeItem[] = [];
    const isSame = (a: PracticeItem) => (b: PracticeItem) => a.tech === b.tech && a.kind === b.kind && a.id === b.id;
    for (const item of this.path()?.items ?? []) {
      const next = item.moduleId === moduleId ? this.questionOf(item) : null;
      if (next && !items.some(isSame(next))) items.push(next);
    }
    return { items, index: items.findIndex(isSame(question)) };
  }

  private async refreshTargetQuestionMap(path: MasteryPath | null): Promise<void> {
    const buildVersion = ++this.targetBuildVersion;
    if (!path) {
      this.targetQuestionMapSig.set(new Map<string, string>());
      return;
    }

    try {
      const map = await this.buildTargetQuestionMap(path);
      if (buildVersion !== this.targetBuildVersion) return;
      this.targetQuestionMapSig.set(map);
    } catch {
      if (buildVersion !== this.targetBuildVersion) return;
      this.targetQuestionMapSig.set(new Map<string, string>());
    }
  }

  private async buildTargetQuestionMap(path: MasteryPath): Promise<Map<string, string>> {
    const pairs = await Promise.all(
      path.items.map(async (item) => {
        const parsed = this.parseTargetQuery(item.target);
        if (!parsed) return null;

        const questions = await this.loadQuestionSummariesCached(parsed.tech, parsed.kind);
        const best = this.pickBestMatch(questions, parsed.query);
        if (!best) return null;

        return [item.id, best.id] as const;
      }),
    );

    const map = new Map<string, string>();
    for (const pair of pairs) {
      if (!pair) continue;
      map.set(pair[0], pair[1]);
    }
    return map;
  }

  private parseTargetQuery(target: MasteryActionTarget | undefined): TargetQuery | null {
    if (!target) return null;
    const route = target.route;
    if (!Array.isArray(route) || route.length !== 1) return null;

    const first = String(route[0] ?? '')
      .trim()
      .replace(/^\/+/, '');
    if (first !== 'coding') return null;

    const techRaw = String(target.queryParams?.['tech'] ?? '')
      .trim()
      .toLowerCase() as Tech;
    const kindRaw = String(target.queryParams?.['kind'] ?? '')
      .trim()
      .toLowerCase();
    const query = String(target.queryParams?.['q'] ?? '').trim();

    if (!this.supportedTechs.has(techRaw)) return null;
    if (kindRaw !== 'coding' && kindRaw !== 'trivia') return null;
    if (!query) return null;

    return { tech: techRaw, kind: kindRaw, query };
  }

  private async loadQuestionSummariesCached(
    tech: Tech,
    kind: QuestionKind,
  ): Promise<QuestionListItem[]> {
    const key = `${tech}:${kind}`;
    const cached = this.summaryCache.get(key);
    if (cached) return cached;

    const pending = firstValueFrom(
      this.questionService.loadQuestionSummaries(tech, kind, { transferState: false }),
    ).catch(() => [] as QuestionListItem[]);

    this.summaryCache.set(key, pending);
    return pending;
  }

  private pickBestMatch(questions: QuestionListItem[], query: string): QuestionListItem | null {
    const normalizedQuery = this.normalizeText(query);
    const tokens = Array.from(
      new Set(
        normalizedQuery
          .split(' ')
          .map((token) => token.trim())
          .filter((token) => token.length >= 2),
      ),
    );

    if (!normalizedQuery || !tokens.length) return null;

    let best: { item: QuestionListItem; score: number } | null = null;

    for (const item of questions) {
      const score = this.matchScore(item, normalizedQuery, tokens);
      if (!best || score > best.score) {
        best = { item, score };
        continue;
      }

      if (score === best.score) {
        const itemImportance = Number(item.importance ?? 0);
        const bestImportance = Number(best.item.importance ?? 0);
        if (itemImportance > bestImportance) best = { item, score };
      }
    }

    if (!best || best.score <= 0) return null;
    return best.item;
  }

  private matchScore(item: QuestionListItem, normalizedQuery: string, tokens: string[]): number {
    const title = this.normalizeText(item.title);
    const tags = (item.tags ?? []).map((tag) => this.normalizeText(tag)).join(' ');
    const description = this.normalizeText(item.shortDescription ?? item.description ?? '');

    let score = 0;

    if (title.includes(normalizedQuery)) score += 80;
    if (tags.includes(normalizedQuery)) score += 50;
    if (description.includes(normalizedQuery)) score += 20;

    for (const token of tokens) {
      if (title.includes(token)) score += 12;
      if (tags.includes(token)) score += 8;
      if (description.includes(token)) score += 3;
    }

    return score;
  }

  private normalizeText(value: unknown): string {
    return String(value ?? '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  private go404(): void {
    const missing = this.router.url;
    if (this.isBrowser) {
      try {
        sessionStorage.setItem('fa:lastMissing', missing);
      } catch {
        // no-op
      }
    }

    this.router.navigateByUrl('/404', { state: { missing }, replaceUrl: true });
  }
}
