import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay, switchMap } from 'rxjs/operators';
import {
  PressureModeDebrief,
  PressureModeFramework,
  PressureModeFrameworkMap,
  PressureModeRound,
  PressureModeScenario,
} from '../models/pressure-mode.model';
import { FrameworkTest, FrameworkTestLocator, FrameworkTestStep, FrameworkTestStepType } from '../models/question.model';
import { normalizeAssetPath } from '../utils/asset-url.util';
import { PracticeAssetResolverService } from './practice-asset-resolver.service';

const FRAMEWORKS: PressureModeFramework[] = ['react', 'angular', 'vue'];
const FRAMEWORK_STEP_TYPES = new Set<FrameworkTestStepType>([
  'expectExists',
  'expectText',
  'expectNoText',
  'expectDisabled',
  'click',
  'submit',
  'mouseDown',
  'pointerDown',
  'hover',
  'unhover',
  'focus',
  'drag',
  'wait',
  'waitForText',
  'setValue',
  'expectValue',
  'expectFocused',
  'expectCount',
  'waitForCount',
  'expectAttribute',
  'expectClass',
  'mockHttp',
  'expectHttpRequest',
  'key',
  'unmountPreview',
  'expectNoPreviewTimers',
  'expectNoPreviewLeaks',
  'expectChecked',
  'expectLineThrough',
  'mockRandom',
  'mockClock',
  'expectStandsOut',
  'expectColor',
  'expectReferenced',
  'expectIndented',
  'expectPlaced',
  'fileDrag',
  'chooseFiles',
  'mockStorage',
  'expectStorage',
  'expectName',
  'expectLiveRegion',
  'scroll',
]);

const FRAMEWORK_STEP_HUES = new Set(['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'grey', 'transparent']);

@Injectable({ providedIn: 'root' })
export class PressureModeService {
  private readonly http = inject(HttpClient);
  private readonly assets = inject(PracticeAssetResolverService);
  private readonly cache = new Map<string, Observable<PressureModeScenario | null>>();

  load(assetPathRaw: string): Observable<PressureModeScenario | null> {
    const assetPath = normalizeAssetPath(assetPathRaw);
    if (!/^assets\/questions\/pressure-modes\/[a-z0-9.-]+\.json$/i.test(assetPath)) {
      return of(null);
    }

    const cached = this.cache.get(assetPath);
    if (cached) return cached;

    const request$ = this.assets.getVersion().pipe(
      switchMap((version) => {
        return this.http.get<unknown>(this.assets.getAssetUrl(assetPath, version));
      }),
      map((payload) => this.normalize(payload)),
      catchError(() => of(null)),
      shareReplay(1),
    );

    this.cache.set(assetPath, request$);
    return request$;
  }

  normalize(payload: unknown): PressureModeScenario | null {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
    const source = payload as Record<string, unknown>;
    const schemaVersion = this.text(source['schemaVersion']);
    const id = this.text(source['id']);
    const family = this.text(source['family']);
    const title = this.text(source['title']);
    const access = source['access'] === 'premium' ? 'premium' : source['access'] === 'free' ? 'free' : null;
    const estimatedMinutes = Number(source['estimatedMinutes']);
    const supportedQuestions = this.normalizeFrameworkMap(source['supportedQuestions']);
    const solutionAssets = this.normalizeFrameworkMap(source['solutionAssets'], true);
    const rounds = Array.isArray(source['rounds'])
      ? source['rounds']
        .map((round) => this.normalizeRound(round))
        .filter((round): round is PressureModeRound => round !== null)
      : [];
    const debrief = this.normalizeDebrief(source['debrief']);

    if (!schemaVersion || !id || !family || !title || !access) return null;
    if (!Number.isFinite(estimatedMinutes) || estimatedMinutes <= 0) return null;
    if (!supportedQuestions || !solutionAssets || !debrief) return null;
    if (!Object.keys(supportedQuestions).length) return null;
    if (!this.coversSameFrameworks(supportedQuestions, solutionAssets)) return null;
    if (!this.coversSameFrameworks(supportedQuestions, debrief.frameworkNotes)) return null;
    if (!rounds.length || rounds.length > 6) return null;
    if (new Set(rounds.map((round) => round.id)).size !== rounds.length) return null;

    const totalChecks = rounds.reduce((total, round) => total + round.frameworkTests.length, 0);
    if (totalChecks === 0 || totalChecks > 6) return null;

    return {
      schemaVersion,
      id,
      family,
      title,
      access,
      estimatedMinutes,
      supportedQuestions,
      rounds,
      debrief,
      solutionAssets,
    };
  }

  private normalizeRound(value: unknown): PressureModeRound | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const source = value as Record<string, unknown>;
    const id = this.text(source['id']);
    const title = this.text(source['title']);
    const interviewerPrompt = this.text(source['interviewerPrompt']);
    const constraints = this.stringList(source['constraints']);
    const frameworkTests = Array.isArray(source['frameworkTests'])
      ? source['frameworkTests']
        .map((test, index) => this.normalizeFrameworkTest(test, index))
        .filter((test): test is FrameworkTest => test !== null)
      : [];

    if (!id || !title || !interviewerPrompt || !constraints.length || !frameworkTests.length) {
      return null;
    }

    return { id, title, interviewerPrompt, constraints, frameworkTests };
  }

  private normalizeFrameworkTest(value: unknown, index: number): FrameworkTest | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const source = value as Record<string, unknown>;
    const id = this.text(source['id']) || `pressure-check-${index + 1}`;
    const name = this.text(source['name']) || id;
    const steps = Array.isArray(source['steps'])
      ? source['steps']
        .map((step) => this.normalizeStep(step))
        .filter((step): step is FrameworkTestStep => step !== null)
      : [];
    return steps.length ? { id, name, steps } : null;
  }

  private normalizeStep(value: unknown): FrameworkTestStep | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const source = value as Record<string, unknown>;
    const rawType = this.text(source['type'] || source['action']) as FrameworkTestStepType;
    if (!FRAMEWORK_STEP_TYPES.has(rawType)) return null;

    const step: FrameworkTestStep = { type: rawType };
    for (const key of [
      'selector',
      'text',
      'match',
      'value',
      'key',
      'attribute',
      'className',
      'url',
      'method',
      'error',
      'bodyContains',
      'property',
      'politeness',
    ] as const) {
      if (typeof source[key] === 'string') {
        (step as Record<string, unknown>)[key] = source[key];
      }
    }
    for (const key of ['index', 'timeoutMs', 'durationMs', 'count', 'status', 'top', 'left', 'gap'] as const) {
      if (typeof source[key] === 'number' && Number.isFinite(source[key])) {
        (step as Record<string, unknown>)[key] = source[key];
      }
    }
    const by = this.normalizeLocator(source['by']);
    if (by) step.by = by;
    const among = this.normalizeTarget(source['among']);
    if (among) step.among = among;
    const than = this.normalizeTarget(source['than']);
    if (than) step.than = than;
    const to = this.normalizeTarget(source['to']);
    if (to) step.to = to;
    if (Array.isArray(source['through'])) {
      step.through = source['through']
        .map((stop) => this.normalizeTarget(stop))
        .filter((stop): stop is NonNullable<FrameworkTestStep['through']>[number] => stop !== null);
    }
    const entries = source['entries'];
    if (entries && typeof entries === 'object' && !Array.isArray(entries)) {
      const kept = Object.entries(entries).filter((entry): entry is [string, string] => typeof entry[1] === 'string');
      if (kept.length) step.entries = Object.fromEntries(kept);
    }
    if (Array.isArray(source['values'])) {
      const values = source['values'].filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
      if (values.length) step.values = values;
    }
    if (typeof source['disabled'] === 'boolean') step.disabled = source['disabled'];
    if (typeof source['atomic'] === 'boolean') step.atomic = source['atomic'];
    for (const key of ['shift', 'ctrl', 'meta', 'alt'] as const) {
      if (typeof source[key] === 'boolean') step[key] = source[key];
    }
    if (source['side'] === 'below' || source['side'] === 'above') step.side = source['side'];
    if (['dragenter', 'dragover', 'dragleave', 'drop'].includes(source['event'] as string)) {
      step.event = source['event'] as FrameworkTestStep['event'];
    }
    if (typeof source['cancelled'] === 'boolean') step.cancelled = source['cancelled'];
    if (Array.isArray(source['files'])) {
      const files = source['files']
        .filter((file): file is Record<string, unknown> => !!file && typeof file === 'object' && !Array.isArray(file))
        .map((file) => {
          const kept: { name?: string; type?: string; size?: number } = {};
          if (typeof file['name'] === 'string') kept.name = file['name'];
          if (typeof file['type'] === 'string') kept.type = file['type'];
          if (typeof file['size'] === 'number' && Number.isFinite(file['size'])) kept.size = file['size'];
          return kept;
        });
      if (files.length) step.files = files;
    }
    if (typeof source['defaultAction'] === 'boolean') step.defaultAction = source['defaultAction'];
    if (typeof source['hue'] === 'string' && FRAMEWORK_STEP_HUES.has(source['hue'])) {
      step.hue = source['hue'] as FrameworkTestStep['hue'];
    }
    if (
      typeof source['expected'] === 'string'
      || typeof source['expected'] === 'number'
      || typeof source['expected'] === 'boolean'
    ) {
      step.expected = source['expected'];
    }
    return step;
  }

  /** A second element a step compares its target with: expectStandsOut's group, expectIndented's reference. */
  private normalizeTarget(value: unknown): { selector?: string; by?: FrameworkTestLocator } | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const source = value as Record<string, unknown>;
    const target: { selector?: string; by?: FrameworkTestLocator } = {};
    if (typeof source['selector'] === 'string') target.selector = source['selector'];
    const by = this.normalizeLocator(source['by']);
    if (by) target.by = by;
    return target.selector || target.by ? target : null;
  }

  private normalizeLocator(value: unknown): FrameworkTestLocator | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const source = value as Record<string, unknown>;
    const locator: FrameworkTestLocator = {};
    for (const key of ['role', 'name', 'label', 'text'] as const) {
      if (typeof source[key] === 'string') locator[key] = source[key];
    }
    const near = this.normalizeLocator(source['near']);
    if (near && Object.keys(locator).length) locator.near = near;
    return Object.keys(locator).length ? locator : null;
  }

  private normalizeDebrief(value: unknown): PressureModeDebrief | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const source = value as Record<string, unknown>;
    const title = this.text(source['title']);
    const summary = this.text(source['summary']);
    const takeaways = this.stringList(source['takeaways']);
    const frameworkNotes = this.normalizeFrameworkMap(source['frameworkNotes']);
    if (!title || !summary || !takeaways.length || !frameworkNotes) return null;
    return { title, summary, takeaways, frameworkNotes };
  }

  private normalizeFrameworkMap(
    value: unknown,
    requireAssetPath = false,
  ): PressureModeFrameworkMap | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const source = value as Record<string, unknown>;
    const normalized: PressureModeFrameworkMap = {};
    for (const framework of FRAMEWORKS) {
      if (!(framework in source)) continue;
      const text = this.text(source[framework]);
      if (!text) return null;
      if (requireAssetPath && !new RegExp(`^assets/sb/${framework}/solution/[a-z0-9.-]+\\.json$`, 'i').test(text)) {
        return null;
      }
      normalized[framework] = text;
    }
    return normalized;
  }

  private coversSameFrameworks(a: PressureModeFrameworkMap, b: PressureModeFrameworkMap): boolean {
    return FRAMEWORKS.every((framework) => (framework in a) === (framework in b));
  }

  private stringList(value: unknown): string[] {
    return Array.isArray(value)
      ? value.map((item) => this.text(item)).filter(Boolean)
      : [];
  }

  private text(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
  }
}
