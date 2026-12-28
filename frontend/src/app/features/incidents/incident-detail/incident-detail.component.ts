import { CommonModule } from '@angular/common';
import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  IncidentDetailResolved,
} from '../../../core/resolvers/incident.resolver';
import {
  IncidentListItem,
  IncidentPriorityOrderStage,
  IncidentProgressRecord,
  IncidentRelatedPractice,
  IncidentScenario,
  IncidentSingleSelectStage,
  IncidentStage,
  createEmptyIncidentProgressRecord,
} from '../../../core/models/incident.model';
import {
  IncidentAttemptEvaluation,
  IncidentStageEvaluation,
  evaluateIncidentAttempt,
  evaluateIncidentStage,
} from '../../../core/utils/incident-scoring.util';
import { IncidentProgressService } from '../../../core/services/incident-progress.service';
import { SeoService } from '../../../core/services/seo.service';
import { ActivityService } from '../../../core/services/activity.service';
import { AuthService } from '../../../core/services/auth.service';
import { BugReportService } from '../../../core/services/bug-report.service';
import { buildIncidentSeoMeta, incidentTechLabel } from '../../../core/utils/incident-seo.util';
import { seoContentDateModified } from '../../../core/utils/seo-content-date.util';
import { buildLockedPreviewForIncident, LockedPreviewData } from '../../../core/utils/locked-preview.util';
import { LockedPreviewComponent } from '../../../shared/components/locked-preview/locked-preview.component';
import { frameworkFromTech, freeChallengeForFramework } from '../../../core/utils/onboarding-personalization.util';
import { isProActive } from '../../../core/utils/entitlements.util';
import { InlineCodeComponent } from '../../../shared/ui/inline-code/inline-code.component';

type FeedbackStatus = 'correct' | 'partial' | 'review';
type LockedPath = {
  id: string;
  label: string;
  route: any[];
  queryParams?: Record<string, string>;
};

function updatedLabel(value: string | null | undefined): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

@Component({
    selector: 'app-incident-detail',
    imports: [CommonModule, FormsModule, RouterModule, InlineCodeComponent, LockedPreviewComponent],
    templateUrl: './incident-detail.component.html',
    styleUrls: ['./incident-detail.component.css']
})
export class IncidentDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly seo = inject(SeoService);
  private readonly activity = inject(ActivityService);
  readonly auth = inject(AuthService);
  private readonly bugReport = inject(BugReportService);
  readonly progress = inject(IncidentProgressService);
  private readonly viewReady = signal(false);
  readonly renderedUser = computed(() => this.viewReady() ? this.auth.user() : null);
  private readonly sessionScope = computed(() => this.renderedUser()?._id ?? null);

  readonly incident = signal<IncidentScenario | null>(null);
  readonly incidentList = signal<IncidentListItem[]>([]);
  readonly prevIncident = signal<IncidentListItem | null>(null);
  readonly nextIncident = signal<IncidentListItem | null>(null);
  readonly activeStepIndex = signal(0);
  readonly answers = signal<Record<string, string | string[]>>({});
  readonly submittedStageIds = signal<string[]>([]);
  readonly stageResults = signal<Record<string, IncidentStageEvaluation>>({});
  readonly reflectionNote = signal('');
  readonly feedbackAnnouncement = signal('');

  readonly stages = computed(() => this.incident()?.stages ?? []);
  readonly debriefStepIndex = computed(() => this.stages().length + 1);
  readonly allStagesSubmitted = computed(() => this.submittedStageIds().length === this.stages().length);
  readonly currentStage = computed(() => {
    const index = this.activeStepIndex();
    const list = this.stages();
    if (index < 1 || index > list.length) return null;
    return list[index - 1] ?? null;
  });
  readonly attemptEvaluation = computed<IncidentAttemptEvaluation>(() =>
    evaluateIncidentAttempt(this.stages(), this.answers()),
  );
  readonly progressRecord = computed<IncidentProgressRecord>(() => {
    const meta = this.incident()?.meta;
    return this.viewReady() && meta ? this.progress.getRecord(meta.id) : createEmptyIncidentProgressRecord();
  });
  readonly scoreBand = computed(() => {
    const incident = this.incident();
    const score = this.attemptEvaluation().score;
    return incident?.debrief.scoreBands.find((band) => score >= band.min && score <= band.max) ?? null;
  });
  readonly locked = computed(() => {
    const scenario = this.incident();
    return scenario ? scenario.meta.access === 'premium' && !isProActive(this.renderedUser()) : false;
  });
  readonly lockedTitle = computed(() => this.incident()?.meta.title || 'Premium debug scenario');
  readonly lockedMemberCopy = computed(() => "You're on the free tier. Upgrade to access this premium debug scenario.");
  readonly lockedGuestCopy = computed(() => 'Upgrade to FrontendAtlas Premium to access this debug scenario. Already upgraded? Sign in to continue.');
  readonly lockedPreview = computed<LockedPreviewData | null>(() => {
    const scenario = this.incident();
    if (!scenario) return null;
    return buildLockedPreviewForIncident(scenario.meta, this.incidentList());
  });
  readonly lockedPaths = computed<LockedPath[]>(() => {
    const tech = this.incident()?.meta.tech || 'javascript';
    const challenge = freeChallengeForFramework(frameworkFromTech(tech));
    return [
      {
        id: 'free_challenge',
        label: challenge.label,
        route: challenge.route,
        queryParams: { src: 'incident_locked' },
      },
      {
        id: 'track_previews',
        label: 'Open track previews',
        route: ['/tracks'],
        queryParams: { src: 'incident_locked' },
      },
      {
        id: 'company_previews',
        label: 'Browse company previews',
        route: ['/companies'],
        queryParams: { src: 'incident_locked' },
      },
    ];
  });

  constructor() {
    this.route.data
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => this.hydrateFromResolved(data['incidentDetail'] as IncidentDetailResolved | undefined));

    // Match the prerendered Overview before restoring browser-only progress.
    afterNextRender(() => this.viewReady.set(true));
    effect(() => {
      if (!this.viewReady()) return;
      const scenario = this.incident();
      const locked = this.locked();
      this.sessionScope();
      // Progress writes and answer changes must not restart the active attempt.
      untracked(() => {
        this.resetAttemptState();
        if (scenario && !locked) this.restoreSession(scenario);
      });
    });
  }

  startIncident(): void {
    this.feedbackAnnouncement.set('');
    this.openStep(1);
    this.persistSession();
  }

  goToStep(index: number): void {
    if (!this.isStepUnlocked(index)) return;
    this.feedbackAnnouncement.set('');
    if (index === this.debriefStepIndex()) {
      this.enterDebrief();
      return;
    }
    this.openStep(index);
    this.persistSession();
  }

  previousStep(): void {
    const current = this.activeStepIndex();
    const next = current <= 0 ? 0 : current - 1;
    this.feedbackAnnouncement.set('');
    this.openStep(next);
    this.persistSession();
  }

  nextStep(): void {
    const current = this.activeStepIndex();
    if (current === 0) {
      this.startIncident();
      return;
    }

    const stage = this.currentStage();
    if (stage && !this.isStageSubmitted(stage.id)) return;

    if (current >= this.stages().length) {
      this.enterDebrief();
      return;
    }

    this.feedbackAnnouncement.set('');
    this.openStep(current + 1);
    this.persistSession();
  }

  restartIncident(): void {
    const incident = this.incident();
    if (!incident) return;
    this.answers.set({});
    this.submittedStageIds.set([]);
    this.stageResults.set({});
    this.feedbackAnnouncement.set('');
    this.openStep(0);
    this.progress.clearSession(incident.meta.id);
    this.progress.markStarted(incident.meta.id);
  }

  isStepUnlocked(index: number): boolean {
    if (index === 0) return true;
    if (index === this.debriefStepIndex()) return this.allStagesSubmitted();
    return index <= this.submittedStageIds().length + 1;
  }

  isStageSubmitted(stageId: string): boolean {
    return this.submittedStageIds().includes(stageId);
  }

  isOptionSelected(stageId: string, optionId: string): boolean {
    const answer = this.answers()[stageId];
    if (typeof answer === 'string') return answer === optionId;
    if (Array.isArray(answer)) return answer.includes(optionId);
    return false;
  }

  activateOption(stage: IncidentStage, optionId: string): void {
    if (this.isStageSubmitted(stage.id)) return;

    if (stage.type === 'single-select') {
      this.answers.set({
        ...this.answers(),
        [stage.id]: optionId,
      });
      this.persistSession();
      return;
    }

    const current = this.getMultiSelection(stage.id);
    const next = current.includes(optionId)
      ? current.filter((value) => value !== optionId)
      : [...current, optionId];
    this.answers.set({
      ...this.answers(),
      [stage.id]: next,
    });
    this.persistSession();
  }

  onOptionKeydown(event: KeyboardEvent, stage: IncidentStage, optionId: string): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.activateOption(stage, optionId);
  }

  singleSelectTabIndex(stage: IncidentSingleSelectStage, optionId: string, optionIndex: number): number {
    if (this.isStageSubmitted(stage.id)) return -1;
    const selectedOptionId = this.answers()[stage.id];
    const hasValidSelection = typeof selectedOptionId === 'string'
      && stage.options.some((option) => option.id === selectedOptionId);
    if (hasValidSelection) return selectedOptionId === optionId ? 0 : -1;
    return optionIndex === 0 ? 0 : -1;
  }

  onSingleSelectKeydown(
    event: KeyboardEvent,
    stage: IncidentSingleSelectStage,
    optionId: string,
  ): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.activateOption(stage, optionId);
      return;
    }

    const targetByKey: Record<string, 'first' | 'last' | 'next' | 'previous'> = {
      ArrowDown: 'next',
      ArrowRight: 'next',
      ArrowUp: 'previous',
      ArrowLeft: 'previous',
      Home: 'first',
      End: 'last',
    };
    const targetAction = targetByKey[event.key];
    if (!targetAction) return;

    const currentRadio = event.currentTarget as HTMLButtonElement | null;
    const radioGroup = currentRadio?.closest<HTMLElement>('[role="radiogroup"]');
    if (!currentRadio || !radioGroup) return;

    const radios = Array.from(
      radioGroup.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'),
    );
    const currentIndex = radios.indexOf(currentRadio);
    if (currentIndex < 0 || radios.length === 0) return;

    let targetIndex = currentIndex;
    if (targetAction === 'first') targetIndex = 0;
    if (targetAction === 'last') targetIndex = radios.length - 1;
    if (targetAction === 'next') targetIndex = (currentIndex + 1) % radios.length;
    if (targetAction === 'previous') targetIndex = (currentIndex - 1 + radios.length) % radios.length;

    const targetRadio = radios[targetIndex];
    const targetOption = stage.options[targetIndex];
    if (!targetRadio || !targetOption) return;

    event.preventDefault();
    this.activateOption(stage, targetOption.id);
    targetRadio.focus();
  }

  priorityOrder(stage: IncidentPriorityOrderStage): string[] {
    const answer = this.answers()[stage.id];
    if (Array.isArray(answer) && answer.length === stage.candidates.length) return answer;
    return stage.candidates.map((candidate) => candidate.id);
  }

  movePriorityItem(stage: IncidentPriorityOrderStage, candidateId: string, direction: -1 | 1): void {
    if (this.isStageSubmitted(stage.id)) return;
    const current = [...this.priorityOrder(stage)];
    const index = current.indexOf(candidateId);
    if (index === -1) return;
    const target = index + direction;
    if (target < 0 || target >= current.length) return;

    const swap = current[target];
    if (!swap) return;
    current[target] = candidateId;
    current[index] = swap;
    this.answers.set({
      ...this.answers(),
      [stage.id]: current,
    });
    this.persistSession();
  }

  onPriorityControlKeydown(
    event: KeyboardEvent,
    stage: IncidentPriorityOrderStage,
    candidateId: string,
    direction: -1 | 1,
  ): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.movePriorityItem(stage, candidateId, direction);
  }

  candidateLabel(stage: IncidentPriorityOrderStage, candidateId: string): string {
    return stage.candidates.find((candidate) => candidate.id === candidateId)?.label ?? candidateId;
  }

  candidateDescription(stage: IncidentPriorityOrderStage, candidateId: string): string {
    return stage.candidates.find((candidate) => candidate.id === candidateId)?.description ?? '';
  }

  canSubmitCurrentStage(): boolean {
    const stage = this.currentStage();
    if (!stage || this.isStageSubmitted(stage.id)) return false;

    const answer = this.answers()[stage.id];
    if (stage.type === 'single-select') return typeof answer === 'string' && answer.length > 0;
    if (stage.type === 'multi-select') return Array.isArray(answer) && answer.length > 0;
    return true;
  }

  submitCurrentStage(): void {
    const stage = this.currentStage();
    if (!stage || !this.canSubmitCurrentStage()) return;

    // The order on screen is the answer, even when the reader moved nothing.
    if (stage.type === 'priority-order') {
      this.answers.set({
        ...this.answers(),
        [stage.id]: this.priorityOrder(stage),
      });
    }

    const evaluation = evaluateIncidentStage(stage, this.answers()[stage.id]);
    this.stageResults.set({
      ...this.stageResults(),
      [stage.id]: evaluation,
    });
    this.submittedStageIds.set(Array.from(new Set([...this.submittedStageIds(), stage.id])));
    this.feedbackAnnouncement.set(
      `${stage.title}. ${this.feedbackHeading(stage.id)}. Score ${evaluation.rawScore} out of ${evaluation.maxScore}.`,
    );
    this.persistSession();
    this.scrollToFeedback(stage.id);
  }

  stageFeedbackStatus(stageId: string): FeedbackStatus {
    const evaluation = this.stageResults()[stageId];
    if (!evaluation || evaluation.maxScore === 0) return 'review';
    if (evaluation.rawScore === evaluation.maxScore) return 'correct';
    if (evaluation.rawScore > 0) return 'partial';
    return 'review';
  }

  feedbackHeading(stageId: string): string {
    const status = this.stageFeedbackStatus(stageId);
    if (status === 'correct') return 'Strong call';
    if (status === 'partial') return 'Useful, but incomplete';
    return 'Needs review';
  }

  nextButtonLabel(): string {
    const current = this.activeStepIndex();
    if (current === 0) return 'Begin simulator';
    if (current >= this.stages().length) return 'View debrief';
    return 'Next stage';
  }

  onReflectionChange(value: string): void {
    const trimmed = String(value || '').slice(0, 240);
    this.reflectionNote.set(trimmed);
    const incident = this.incident();
    if (!incident) return;
    this.progress.saveReflection(incident.meta.id, trimmed);
    this.persistSession();
  }

  relatedPracticeRoute(item: IncidentRelatedPractice): string[] {
    if (item.kind === 'system-design') return ['/system-design', item.id];
    return ['/', item.tech, item.kind, item.id];
  }

  relatedPracticeLabel(item: IncidentRelatedPractice): string {
    if (item.kind === 'system-design') return 'System design follow-up';
    const tech = this.techLabel(item.tech);
    const kind = item.kind === 'trivia'
      ? 'Trivia'
      : item.kind === 'coding'
        ? 'Coding'
        : 'Debug';
    return `${tech} ${kind}`;
  }

  techLabel(tech: string): string {
    return incidentTechLabel(tech);
  }

  goToAdjacentIncident(target: IncidentListItem | null): void {
    if (!target) return;
    void this.router.navigate(['/incidents', target.id]);
  }

  trackByString(_: number, value: string): string {
    return value;
  }

  trackByLockedPath(_: number, path: LockedPath): string {
    return path.id;
  }

  updatedLabel(value: string | null | undefined): string | null {
    return updatedLabel(value);
  }

  goToPricingFromLocked(): void {
    this.router.navigate(['/pricing'], {
      queryParams: { src: 'incident_locked' },
    });
  }

  goToLoginFromLocked(): void {
    this.router.navigate(['/auth/login'], {
      queryParams: { redirectTo: this.router.url || '/' },
    });
  }

  reportAccessIssue(): void {
    const scenario = this.incident();
    this.bugReport.open({
      source: 'incident_locked',
      url: typeof window !== 'undefined' ? window.location.href : this.router.url,
      route: this.router.url,
      tech: scenario?.meta.tech,
      questionId: scenario?.meta.id,
      questionTitle: scenario?.meta.title,
    });
  }

  private hydrateFromResolved(resolved: IncidentDetailResolved | undefined): void {
    const scenario = resolved?.incident ?? null;
    this.incident.set(scenario);
    this.incidentList.set(resolved?.list ?? []);
    this.prevIncident.set(resolved?.prev ?? null);
    this.nextIncident.set(resolved?.next ?? null);
    this.resetAttemptState();
    if (scenario) this.updateSeo(scenario);
  }

  private resetAttemptState(): void {
    this.answers.set({});
    this.submittedStageIds.set([]);
    this.stageResults.set({});
    this.activeStepIndex.set(0);
    this.reflectionNote.set('');
    this.feedbackAnnouncement.set('');
  }

  private restoreSession(scenario: IncidentScenario): void {
    this.progress.markStarted(scenario.meta.id);
    const record = this.progress.getRecord(scenario.meta.id);
    this.reflectionNote.set(record.reflectionNote);

    const session = this.progress.loadSession(scenario.meta.id);
    if (!session) return;

    this.answers.set(session.answers);
    this.submittedStageIds.set(session.submittedStageIds.filter((id) => scenario.stages.some((stage) => stage.id === id)));
    this.stageResults.set(
      this.submittedStageIds().reduce<Record<string, IncidentStageEvaluation>>((acc, stageId) => {
        const stage = scenario.stages.find((entry) => entry.id === stageId);
        if (stage) acc[stageId] = evaluateIncidentStage(stage, session.answers[stageId]);
        return acc;
      }, {}),
    );

    if (this.submittedStageIds().length === scenario.stages.length) {
      const rescoredAttempt = evaluateIncidentAttempt(scenario.stages, session.answers);
      if (rescoredAttempt.score > record.bestScore) {
        this.progress.completeAttempt(scenario.meta.id, rescoredAttempt.score, this.reflectionNote());
      }
    }

    const maxStep = this.allStagesSubmitted() ? this.debriefStepIndex() : this.submittedStageIds().length + 1;
    const desiredStep = Math.min(Math.max(session.activeStepIndex, 0), maxStep);
    this.activeStepIndex.set(desiredStep);
  }

  private updateSeo(scenario: IncidentScenario): void {
    this.seo.updateTags(
      buildIncidentSeoMeta(scenario, (value) => this.seo.buildCanonicalUrl(value), seoContentDateModified),
    );
  }

  private enterDebrief(): void {
    const incident = this.incident();
    if (!incident || !this.allStagesSubmitted()) return;
    const score = this.attemptEvaluation().score;
    const previous = this.progress.getRecord(incident.meta.id);
    const record = this.progress.completeAttempt(incident.meta.id, score, this.reflectionNote());
    if (!previous.passed && record.passed && this.auth.isLoggedIn()) {
      this.activity.complete({
        kind: 'incident',
        tech: incident.meta.tech,
        itemId: incident.meta.id,
        source: 'tech',
        durationMin: incident.meta.estimatedMinutes,
        difficulty: incident.meta.difficulty,
      })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          error: () => {
            // Keep the local pass even if sync credit fails.
          },
        });
    }
    this.feedbackAnnouncement.set('');
    this.openStep(this.debriefStepIndex());
    this.persistSession();
  }

  private persistSession(): void {
    const incident = this.incident();
    if (!incident || !this.viewReady() || this.locked()) return;
    this.progress.saveSession(incident.meta.id, {
      activeStepIndex: this.activeStepIndex(),
      answers: this.answers(),
      submittedStageIds: this.submittedStageIds(),
    });
  }

  /** The buttons sit below the card, so the card that replaces it can start outside the window. */
  private openStep(index: number): void {
    this.activeStepIndex.set(index);
    afterNextRender(() => {
      const card = this.host.nativeElement.querySelector<HTMLElement>('.incident-stage-card:not([hidden])');
      if (!card) return;
      const top = card.getBoundingClientRect().top;
      const underHeader = parseFloat(getComputedStyle(card).scrollMarginTop) || 0;
      if (top < underHeader || top > window.innerHeight / 2) card.scrollIntoView({ block: 'start' });
    }, { injector: this.injector });
  }

  private scrollToFeedback(stageId: string): void {
    if (!this.shouldAutoScrollToFeedback()) return;

    const runScroll = () => {
      const target = document.querySelector<HTMLElement>(`[data-testid="incident-feedback-${stageId}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => runScroll());
      return;
    }

    window.setTimeout(runScroll, 0);
  }

  private shouldAutoScrollToFeedback(): boolean {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia('(max-width: 640px)').matches;
    }
    return window.innerWidth <= 640;
  }

  private getMultiSelection(stageId: string): string[] {
    const answer = this.answers()[stageId];
    return Array.isArray(answer) ? answer : [];
  }
}
