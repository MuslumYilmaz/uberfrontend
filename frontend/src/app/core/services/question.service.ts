// src/app/core/services/question.service.ts
import { HttpClient } from '@angular/common/http';
import { isPlatformServer } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import type { CompanyReportsPayload } from '../models/company-public.model';
import { emptyCompanyReports, normalizeCompanyReports } from '../utils/company-reports.util';
import { TransferState, makeStateKey } from '@angular/core';
import { firstValueFrom, forkJoin, from, Observable, of } from 'rxjs';
import { catchError, finalize, map, shareReplay, switchMap, tap } from 'rxjs/operators';
import { AccessLevel, Question } from '../models/question.model';
import {
  normalizeSystemDesignQuestion,
  SystemDesignListItem,
  SystemDesignQuestion,
  SystemDesignRadioSection,
  SystemDesignSectionReference,
} from '../models/system-design.model';
import { Tech } from '../models/user.model';
import type { CompanyCountBucket } from '../../shared/company-counts.util';
import { DEBUG_BANK_TECHS } from '../../shared/question-banks';
import { ASSET_READER, AssetReader } from './asset-reader';
import { QuestionPersistenceService } from './question-persistence.service';
import { PracticeAssetResolverService } from './practice-asset-resolver.service';
import { QuestionListItem, toQuestionListItem } from '../utils/question-list-item.util';

import { SHOWCASE_STATS } from '../../generated/content-metadata';
import { resolvePremiumPracticeCount } from '../utils/premium-practice-count.util';

type Kind = 'coding' | 'trivia' | 'debug';
type LoadQuestionsOptions = {
  transferState?: boolean;
  /** The question a page opens. In the browser only this one arrives complete, the others as lists show them. */
  detailOf?: string;
};
export type MixedQuestion = Question & { tech: Tech };
type LoadSystemDesignOptions = {
  transferState?: boolean;
};
export type { QuestionListItem };
export type MixedQuestionListItem = QuestionListItem & { tech: Tech };
export type ShowcaseStatsPayload = {
  totalQuestions: number;
  premiumPracticeCount?: number | null;
  companyCounts: Record<string, CompanyCountBucket>;
};

@Injectable({ providedIn: 'root' })
export class QuestionService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isServer = isPlatformServer(this.platformId);
  private readonly transferState = inject(TransferState);
  private readonly assetReader = inject(ASSET_READER) as AssetReader;
  private readonly persistence = inject(QuestionPersistenceService);
  private readonly assetResolver = inject(PracticeAssetResolverService);

  private readonly cachePrefix = 'qcache:';          // normalized cache
  private readonly overridePrefix = 'qoverride:';    // manual/local overrides
  private readonly inflightLoads = new Map<string, Observable<unknown>>();

  constructor(private http: HttpClient) { }

  // ---------- public API ----------------------------------------------------

  /**
   * Load questions for a given tech + kind.
   *
   * Order of precedence:
   * 1. Local override in persistence store (qoverride:<tech>:<kind>)
   * 2. Cached normalized list (qcache:<tech>:<kind>)
   * 3. Preferred asset base (if enabled)
   * 4. Assets JSON under assets/questions/<tech>/<kind>.json
   *
   * With `detailOf`, the browser reads the bank's list and that question's own file instead of the bank.
   */
  loadQuestions(
    technology: Tech,
    kind: Kind,
    options: LoadQuestionsOptions = {},
  ): Observable<Question[]> {
    const useTransferState = options.transferState !== false;
    if (this.isServer) {
      return this.loadQuestionsFromFs(technology, kind, useTransferState);
    }

    const tsKey = this.questionsStateKey(technology, kind);
    if (useTransferState && this.transferState.hasKey(tsKey)) {
      const list = this.transferState.get(tsKey, [] as Question[]);
      this.transferState.remove(tsKey);
      return of(list);
    }

    if (options.detailOf) return this.loadListWithDetail(technology, kind, options.detailOf);

    return this.shareInflight(`${technology}:${kind}`, (bankVersion) =>
      this.loadQuestionsClient(technology, kind, bankVersion),
    );
  }

  /** Load all questions for multiple techs (for detail-grade views). */
  loadAllQuestions(
    kind: Exclude<Kind, 'debug'>,
    options: LoadQuestionsOptions = {},
  ): Observable<MixedQuestion[]> {
    const TECHS: Tech[] = ['javascript', 'angular', 'react', 'vue', 'html', 'css'];
    return forkJoin(
      TECHS.map((t) =>
        this.loadQuestions(t, kind, options).pipe(
          map((list) => list.map((q) => ({ ...q, tech: t } as MixedQuestion)))
        )
      )
    ).pipe(map((buckets) => buckets.flat()));
  }

  /** List-safe summary payload for high-cardinality list pages. */
  loadQuestionSummaries(
    technology: Tech,
    kind: Kind,
    options: LoadQuestionsOptions = { transferState: false },
  ): Observable<QuestionListItem[]> {
    if (this.isServer || options.transferState) {
      return this.loadQuestions(technology, kind, { transferState: options.transferState ?? false }).pipe(
        map((list) => list.map(toQuestionListItem)),
      );
    }
    return this.shareInflight(`${technology}:${kind}:list`, (bankVersion) =>
      this.loadSummariesClient(technology, kind, bankVersion),
    );
  }

  /** List-safe summary payload for aggregated list pages. */
  loadAllQuestionSummaries(
    kind: Exclude<Kind, 'debug'>,
    options: LoadQuestionsOptions = { transferState: false },
  ): Observable<MixedQuestionListItem[]> {
    const TECHS: Tech[] = ['javascript', 'angular', 'react', 'vue', 'html', 'css'];
    return forkJoin(
      TECHS.map((t) =>
        this.loadQuestionSummaries(t, kind, options).pipe(
          map((list) => list.map((q) => ({ ...q, tech: t } as MixedQuestionListItem))),
        ),
      ),
    ).pipe(map((buckets) => buckets.flat()));
  }

  /** Every debugging task as list-safe summaries; only the technologies with a debugging bank are asked. */
  loadAllDebugSummaries(options: LoadQuestionsOptions = { transferState: false }): Observable<MixedQuestionListItem[]> {
    return forkJoin(
      DEBUG_BANK_TECHS.map((t) =>
        this.loadQuestionSummaries(t, 'debug', options).pipe(
          map((list) => list.map((q) => ({ ...q, tech: t } as MixedQuestionListItem))),
        ),
      ),
    ).pipe(map((buckets) => buckets.flat()));
  }

  loadShowcaseStats(
    options: { transferState?: boolean } = {},
  ): Observable<ShowcaseStatsPayload> {
    const useTransferState = options.transferState !== false;
    if (this.isServer) {
      return this.loadShowcaseStatsFromFs(useTransferState);
    }

    const tsKey = this.showcaseStatsStateKey();
    if (useTransferState && this.transferState.hasKey(tsKey)) {
      const stats = this.transferState.get(tsKey, this.emptyShowcaseStats());
      this.transferState.remove(tsKey);
      return of(this.normalizeShowcaseStats(stats));
    }

    const source$ = this.http.get<ShowcaseStatsPayload>(this.getAssetUrl('questions/showcase-stats.json'));

    return source$.pipe(
      map((raw) => this.normalizeShowcaseStats(raw)),
      tap((stats) => {
        if (useTransferState) this.transferState.set(tsKey, stats);
      }),
      catchError(() => of(this.emptyShowcaseStats())),
    );
  }

  /** Public interview report index per company, generated into company-reports.json by gen:data. */
  loadCompanyReports(options: { transferState?: boolean } = {}): Observable<CompanyReportsPayload> {
    const useTransferState = options.transferState !== false;
    if (this.isServer) {
      return this.loadCompanyReportsFromFs(useTransferState);
    }

    const tsKey = this.companyReportsStateKey();
    if (useTransferState && this.transferState.hasKey(tsKey)) {
      const payload = this.transferState.get(tsKey, emptyCompanyReports());
      this.transferState.remove(tsKey);
      return of(normalizeCompanyReports(payload));
    }

    const source$ = this.http.get<unknown>(this.getAssetUrl('questions/company-reports.json'));

    return source$.pipe(
      map((raw) => normalizeCompanyReports(raw)),
      tap((payload) => {
        if (useTransferState) this.transferState.set(tsKey, payload);
      }),
      catchError(() => of(emptyCompanyReports())),
    );
  }

  /** System design list (now using index.json). */
  loadSystemDesign(options: LoadSystemDesignOptions = {}): Observable<SystemDesignListItem[]> {
    const useTransferState = options.transferState !== false;
    if (this.isServer) {
      return this.loadSystemDesignFromFs(useTransferState);
    }

    const tsKey = this.systemDesignStateKey();
    if (useTransferState && this.transferState.hasKey(tsKey)) {
      const list = this.transferState.get(tsKey, [] as SystemDesignListItem[]);
      this.transferState.remove(tsKey);
      return of(list);
    }

    return this.getVersion().pipe(
      switchMap((bankVersion) => from(this.loadSystemDesignClient(bankVersion))),
    );
  }

  /** Load a single system-design question (meta + section blocks). */
  loadSystemDesignQuestion(
    id: string,
    options: LoadSystemDesignOptions = {},
  ): Observable<SystemDesignQuestion | null> {
    const useTransferState = options.transferState !== false;
    if (this.isServer) {
      return this.loadSystemDesignQuestionFromFs(id, useTransferState);
    }

    const tsKey = this.systemDesignQuestionStateKey(id);
    if (useTransferState && this.transferState.hasKey(tsKey)) {
      const cached = this.transferState.get(tsKey, null as SystemDesignQuestion | null);
      this.transferState.remove(tsKey);
      return of(cached);
    }

    const meta$ = this.http.get<unknown>(this.getAssetUrl(`questions/system-design/${id}/meta.json`));

    return meta$.pipe(
      switchMap((rawMeta) => {
        const meta = normalizeSystemDesignQuestion(rawMeta);
        if (!meta) return of(null);
        // Eski radio-based formatı da idare edelim (ileride backward compat için iyi)
        const sections = Array.isArray(meta.sections) ? meta.sections : [];
        if (!sections.length) {
          // meta zaten radio içeriyorsa dokunma
          if (Array.isArray(meta.radio)) {
            return of({ ...meta, contentLoadState: 'ready' as const });
          }
          return of({ ...meta, contentLoadState: 'ready' as const });
        }

        const sectionRequests = sections.map((s) => {
          const file = s.file;
          const src$ = this.http.get<unknown>(this.getAssetUrl(`questions/system-design/${id}/${file}`));

          return src$.pipe(
            map((section) => this.normalizeSystemDesignSection(section, s)),
          );
        });

        if (!sectionRequests.length) {
          return of({ ...meta, contentLoadState: 'ready' as const });
        }

        return forkJoin(sectionRequests).pipe(
          map((radioSections) => ({
            ...meta,
            radio: radioSections,
            contentLoadState: 'ready' as const,
          })),
          catchError(() => of({
            ...meta,
            radio: [],
            contentLoadState: 'error' as const,
          })),
        );
      }),
      tap((full) => {
        if (useTransferState && full) {
          this.transferState.set(this.systemDesignQuestionStateKey(id), full);
        }
      }),
      catchError(() => of(null))
    );
  }

  /** Clear all normalized caches (does NOT clear local overrides). */
  clearCache(): void {
    this.clearLocalStorageByPrefix(this.cachePrefix);
    this.runBackground(this.persistence.clearByPrefix(this.cachePrefix));
  }

  // ---------- overrides (for you / devtools) --------------------------------

  /** Manually set a local override list. */
  setLocalOverride(technology: Tech, kind: Kind, questions: Question[] | any): void {
    const key = this.overrideKey(technology, kind);
    const normalized = this.normalizeQuestions(questions, technology, kind);
    const payload = JSON.stringify(normalized);
    this.safeSet(key, payload); // immediate compatibility for same-tick reads
    this.runBackground(this.persistence.set(key, payload));
  }

  /** Remove a specific override so CDN/assets are used again. */
  clearLocalOverride(technology: Tech, kind: Kind): void {
    const key = this.overrideKey(technology, kind);
    this.safeRemove(key);
    this.runBackground(this.persistence.remove(key));
  }

  /** Nuke all overrides. */
  clearAllOverrides(): void {
    this.clearLocalStorageByPrefix(this.overridePrefix);
    this.runBackground(this.persistence.clearByPrefix(this.overridePrefix));
  }

  // ---------- internals -----------------------------------------------------

  private key(tech: Tech, kind: Kind) {
    return `${this.cachePrefix}${tech}:${kind}`;
  }

  private overrideKey(tech: Tech, kind: Kind) {
    return `${this.overridePrefix}${tech}:${kind}`;
  }

  private async loadQuestionsClient(
    technology: Tech,
    kind: Kind,
    bankVersion: string,
  ): Promise<Question[]> {
    await this.assetResolver.ensureCacheVersionAsync(this.cachePrefix, bankVersion);

    const oKey = this.overrideKey(technology, kind);
    const cKey = this.key(technology, kind);

    // 1) Local override
    const overrideRaw = await this.persistence.get(oKey);
    if (overrideRaw) {
      const parsed = this.safeParse(overrideRaw);
      return this.normalizeQuestions(parsed, technology, kind);
    }

    // 2) Normal cached list
    const cachedRaw = await this.persistence.get(cKey);
    if (cachedRaw) {
      const parsed = this.safeParse(cachedRaw);
      return this.normalizeQuestions(parsed, technology, kind);
    }

    // 3) Remote source: the versioned same-origin asset.
    const source$ = this.http.get<any>(this.getAssetUrl(`questions/${technology}/${kind}.json`, bankVersion));

    let requestFailed = false;
    const list = await firstValueFrom(source$.pipe(
      map((raw) => this.normalizeQuestions(raw, technology, kind)),
      catchError(() => {
        requestFailed = true;
        return of([] as Question[]);
      }),
    ));

    if (!requestFailed) {
      await this.persistence.set(cKey, JSON.stringify(list));
    }
    return list;
  }

  /** One read per key at a time: a second caller waits for the first one's answer. */
  private shareInflight<T>(key: string, read: (bankVersion: string) => Promise<T>): Observable<T> {
    const existing = this.inflightLoads.get(key) as Observable<T> | undefined;
    if (existing) return existing;

    const request$ = this.getVersion().pipe(
      switchMap((bankVersion) => from(read(bankVersion))),
      finalize(() => this.inflightLoads.delete(key)),
      shareReplay(1),
    );

    this.inflightLoads.set(key, request$);
    return request$;
  }

  private loadListWithDetail(technology: Tech, kind: Kind, id: string): Observable<Question[]> {
    return forkJoin([
      this.loadQuestionSummaries(technology, kind),
      this.shareInflight(`${technology}:${kind}:${id}`, (bankVersion) =>
        this.loadQuestionClient(technology, kind, id, bankVersion),
      ),
    ]).pipe(
      map(([list, question]) => {
        const listed = list.some((item) => item.id === id);
        if (question) return listed ? list.map((item) => (item.id === id ? question : item)) : [...list, question];
        // A listed question that did not arrive is a failed load, and a failed load is an empty list.
        return listed ? [] : list;
      }),
    );
  }

  private async loadSummariesClient(technology: Tech, kind: Kind, bankVersion: string): Promise<QuestionListItem[]> {
    const raw = await this.loadBankPart(technology, kind, `${kind}.list.json`, bankVersion)
      ?? await firstValueFrom(this.loadQuestions(technology, kind, { transferState: false }));
    return this.normalizeQuestions(raw, technology, kind).map(toQuestionListItem);
  }

  private async loadQuestionClient(
    technology: Tech,
    kind: Kind,
    id: string,
    bankVersion: string,
  ): Promise<Question | null> {
    const own = await this.loadBankPart(technology, kind, `${kind}/${encodeURIComponent(id)}.json`, bankVersion);
    if (own) return this.normalizeQuestions(own, technology, kind)[0] ?? null;

    // A wrong address has no file either. The list tells it apart, so it does not cost the whole bank.
    const list = await firstValueFrom(this.loadQuestionSummaries(technology, kind));
    if (list.length && !list.some((item) => item.id === id)) return null;

    const bank = await firstValueFrom(this.loadQuestions(technology, kind, { transferState: false }));
    return bank.find((q) => q.id === id) ?? null;
  }

  /**
   * Reads a file that scripts/sync-cdn-assets.mjs cuts from a bank: its list, or one question. Null sends the caller to
   * the whole bank: a local override stands in for it, or the file did not arrive (an ad blocker can refuse a name).
   */
  private async loadBankPart(
    technology: Tech,
    kind: Kind,
    part: string,
    bankVersion: string,
  ): Promise<unknown | null> {
    await this.assetResolver.ensureCacheVersionAsync(this.cachePrefix, bankVersion);
    const key = `${this.cachePrefix}${technology}:${part}`;
    const [overrideRaw, cachedRaw] = await Promise.all([
      this.persistence.get(this.overrideKey(technology, kind)),
      this.persistence.get(key),
    ]);
    if (overrideRaw) return null;
    if (cachedRaw) return this.safeParse(cachedRaw);

    const raw = await firstValueFrom(
      this.http.get<unknown>(this.getAssetUrl(`questions/${technology}/${part}`, bankVersion)).pipe(
        catchError(() => of(null)),
      ),
    );
    // The page does not wait for the copy.
    if (raw) this.runBackground(this.persistence.set(key, JSON.stringify(raw)));
    return raw;
  }

  private async loadSystemDesignClient(bankVersion: string): Promise<SystemDesignListItem[]> {
    await this.assetResolver.ensureCacheVersionAsync(this.cachePrefix, bankVersion);

    const key = `${this.cachePrefix}system-design`;
    const cachedRaw = await this.persistence.get(key);
    if (cachedRaw) {
      const parsed = this.safeParse(cachedRaw);
      if (Array.isArray(parsed)) {
        const hasAccess = parsed.every((item) =>
          item && typeof item === 'object' && !Array.isArray(item) && 'access' in item
        );
        if (hasAccess) return this.normalizeSystemDesignIndex(parsed);
      }
      await this.persistence.remove(key);
    }

    const source$ = this.http.get<unknown>(this.getAssetUrl('questions/system-design/index.json', bankVersion));

    const list = await firstValueFrom(source$.pipe(
      map((raw) => this.normalizeSystemDesignIndex(raw)),
      catchError(() => of([] as SystemDesignListItem[])),
    ));

    await this.persistence.set(key, JSON.stringify(list));
    return list;
  }

  /** Normalize any supported JSON shape to Question[] and add safe defaults. */
  private normalizeQuestions(raw: any, technology: Tech, kind: Kind): Question[] {
    const list: any[] = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.questions)
        ? raw.questions
        : raw && typeof raw === 'object'
          ? [raw]
          : [];

    const normalized: Question[] = list.map((q: any) => ({
      ...q,
      technology: q?.technology ?? technology,
      type: q?.type ?? kind,
      access: (q?.access as AccessLevel) ?? 'free',
      difficulty: q?.difficulty ?? 'easy',
      importance: Number(q?.importance ?? 0),
      languageDefault: q?.languageDefault ?? 'js',
    }));

    normalized.sort((a, b) => {
      const ia = Number((a as any).importance ?? 0);
      const ib = Number((b as any).importance ?? 0);
      if (ia !== ib) return ib - ia;
      return (a.title || '').localeCompare(b.title || '');
    });

    return normalized;
  }

  private questionsStateKey(technology: Tech, kind: Kind) {
    return makeStateKey<Question[]>(`questions:${technology}:${kind}`);
  }

  private systemDesignStateKey() {
    return makeStateKey<SystemDesignListItem[]>('system-design:index');
  }

  private showcaseStatsStateKey() {
    return makeStateKey<ShowcaseStatsPayload>('showcase:stats');
  }

  private systemDesignQuestionStateKey(id: string) {
    return makeStateKey<SystemDesignQuestion | null>(`system-design:${id}`);
  }

  private loadQuestionsFromFs(
    technology: Tech,
    kind: Kind,
    transferState = true,
  ): Observable<Question[]> {
    const rel = `assets/questions/${technology}/${kind}.json`;
    const key = this.questionsStateKey(technology, kind);
    return this.assetReader.readJson(rel).pipe(
      map((raw) => this.normalizeQuestions(raw, technology, kind)),
      tap((list) => {
        if (transferState) this.transferState.set(key, list);
      }),
      catchError(() => of([] as Question[])),
    );
  }

  private loadSystemDesignFromFs(transferState = true): Observable<SystemDesignListItem[]> {
    const rel = 'assets/questions/system-design/index.json';
    const key = this.systemDesignStateKey();
    return this.assetReader.readJson(rel).pipe(
      map((raw) => this.normalizeSystemDesignIndex(raw)),
      tap((list) => {
        if (transferState) this.transferState.set(key, list);
      }),
      catchError(() => of([] as SystemDesignListItem[])),
    );
  }

  private loadCompanyReportsFromFs(transferState = true): Observable<CompanyReportsPayload> {
    const key = this.companyReportsStateKey();
    return this.assetReader.readJson('assets/questions/company-reports.json').pipe(
      map((raw) => normalizeCompanyReports(raw)),
      tap((payload) => {
        if (transferState) this.transferState.set(key, payload);
      }),
      catchError(() => of(emptyCompanyReports())),
    );
  }

  private companyReportsStateKey() {
    return makeStateKey<CompanyReportsPayload>('company-reports:v1');
  }

  private loadShowcaseStatsFromFs(transferState = true): Observable<ShowcaseStatsPayload> {
    const rel = 'assets/questions/showcase-stats.json';
    const key = this.showcaseStatsStateKey();
    return this.assetReader.readJson(rel).pipe(
      map((raw) => this.normalizeShowcaseStats(raw)),
      tap((stats) => {
        if (transferState) this.transferState.set(key, stats);
      }),
      catchError(() => of(this.emptyShowcaseStats())),
    );
  }

  private loadSystemDesignQuestionFromFs(
    id: string,
    transferState = true,
  ): Observable<SystemDesignQuestion | null> {
    const metaRel = `assets/questions/system-design/${id}/meta.json`;
    const key = this.systemDesignQuestionStateKey(id);
    return this.assetReader.readJson(metaRel).pipe(
      switchMap((rawMeta) => {
        const meta = normalizeSystemDesignQuestion(rawMeta);
        if (!meta) return of(null);
        const sections = Array.isArray(meta.sections) ? meta.sections : [];
        if (!sections.length) {
          return of({ ...meta, contentLoadState: 'ready' as const });
        }
        const sectionRequests = sections.map((s) =>
          this.assetReader.readJson(`assets/questions/system-design/${id}/${s.file}`).pipe(
            map((section) => this.normalizeSystemDesignSection(section, s)),
          )
        );
        return forkJoin(sectionRequests).pipe(
          map((sectionsResolved) => ({
            ...meta,
            radio: sectionsResolved,
            contentLoadState: 'ready' as const,
          })),
          catchError(() => of({
            ...meta,
            radio: [],
            contentLoadState: 'error' as const,
          })),
        );
      }),
      tap((full) => {
        if (transferState && full) this.transferState.set(key, full);
      }),
      catchError(() => of(null))
    );
  }

  private normalizeSystemDesignIndex(raw: unknown): SystemDesignListItem[] {
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((item) => {
      const normalized = normalizeSystemDesignQuestion(item);
      if (!normalized) return [];
      return [{
        ...normalized,
        title: normalized.title || normalized.id,
        description: normalized.description || '',
        tags: normalized.tags ?? [],
        type: 'system-design' as const,
        access: normalized.access === 'premium' ? 'premium' as const : 'free' as const,
      }];
    });
  }

  private normalizeSystemDesignSection(
    raw: unknown,
    reference: SystemDesignSectionReference,
  ): SystemDesignRadioSection {
    const record = raw && typeof raw === 'object' && !Array.isArray(raw)
      ? raw as Record<string, unknown>
      : {};
    return {
      key: typeof record['key'] === 'string' && record['key'].trim()
        ? record['key'].trim()
        : reference.key,
      title: typeof record['title'] === 'string' && record['title'].trim()
        ? record['title'].trim()
        : reference.title,
      blocks: Array.isArray(record['blocks'])
        ? record['blocks'] as SystemDesignRadioSection['blocks']
        : [],
    };
  }

  private getVersion(): Observable<string> {
    return this.assetResolver.getVersion();
  }

  private getAssetUrl(path: string, bankVersion?: string): string {
    return this.assetResolver.getAssetUrl(path, bankVersion);
  }

  // ---------- small helpers -------------------------------------------------

  private hasLocalStorage(): boolean {
    try {
      const k = '__q_probe__';
      localStorage.setItem(k, '1');
      localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  }

  private safeGet(key: string): string | null {
    if (!this.hasLocalStorage()) return null;
    try {
      const v = localStorage.getItem(key);
      return v && v.trim().length ? v : null;
    } catch {
      return null;
    }
  }

  private safeSet(key: string, value: string): void {
    if (!this.hasLocalStorage()) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore quota issues; worst case falls back to network next load
    }
  }

  private safeRemove(key: string): void {
    if (!this.hasLocalStorage()) return;
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }

  private clearLocalStorageByPrefix(prefixRaw: string): void {
    const prefix = String(prefixRaw ?? '').trim();
    if (!prefix || !this.hasLocalStorage()) return;
    try {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith(prefix)) localStorage.removeItem(key);
      });
    } catch {
      // ignore
    }
  }

  private runBackground(task: Promise<unknown>): void {
    void task.catch(() => { /* ignore */ });
  }

  private safeParse(raw: string): unknown | null {
    try { return JSON.parse(raw); } catch { return null; }
  }

  private emptyShowcaseStats(): ShowcaseStatsPayload {
    return { totalQuestions: 0, companyCounts: {}, premiumPracticeCount: resolvePremiumPracticeCount(undefined, SHOWCASE_STATS.premiumPracticeCount) };
  }

  private normalizeShowcaseStats(raw: unknown): ShowcaseStatsPayload {
    const source = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
    const totalQuestionsRaw = Number(source['totalQuestions']);
    const totalQuestions = Number.isFinite(totalQuestionsRaw) && totalQuestionsRaw > 0
      ? Math.floor(totalQuestionsRaw)
      : 0;

    const companyCountsRaw = source['companyCounts'];
    const companyCountsSource =
      companyCountsRaw && typeof companyCountsRaw === 'object'
        ? companyCountsRaw as Record<string, unknown>
        : {};

    const companyCounts: ShowcaseStatsPayload['companyCounts'] = {};
    for (const [slugRaw, bucketRaw] of Object.entries(companyCountsSource)) {
      const slug = String(slugRaw || '').trim().toLowerCase();
      if (!slug || !bucketRaw || typeof bucketRaw !== 'object') continue;

      const bucket = bucketRaw as Record<string, unknown>;
      const coding = this.safePositiveInt(bucket['coding']);
      const trivia = this.safePositiveInt(bucket['trivia']);
      const system = this.safePositiveInt(bucket['system']);
      const debug = this.safePositiveInt(bucket['debug']);
      const allRaw = this.safePositiveInt(bucket['all']);
      const all = allRaw || coding + trivia + system + debug;

      companyCounts[slug] = { all, coding, trivia, system, debug };
    }

    const premiumPracticeCount = resolvePremiumPracticeCount(source['premiumPracticeCount'], SHOWCASE_STATS.premiumPracticeCount);
    return { totalQuestions, companyCounts, premiumPracticeCount };
  }

  private safePositiveInt(value: unknown): number {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.floor(n);
  }
}
