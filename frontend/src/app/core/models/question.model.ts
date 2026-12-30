import { Tech } from './user.model';
import { EntitledUser, isProActive } from '../utils/entitlements.util';
import type { FreeUnlock } from './free-unlock.model';

export type QuestionType = 'trivia' | 'coding' | 'system-design';
export type Technology = Tech;
export type Difficulty = 'easy' | 'intermediate' | 'hard';
export type AccessLevel = 'free' | 'premium';

export type QuestionKind = 'trivia' | 'coding';
export type QuestionFormat = 'output';
export type OutputRuntime = 'browser' | 'node';

export interface OutputQuestionOption {
  id: string;
  lines: string[];
}

export interface OutputChallenge {
  language: 'javascript';
  runtime: OutputRuntime;
  responseType: 'single-choice';
  prompt: string;
  code: string;
  options: OutputQuestionOption[];
  correctOptionId: string;
  explanation: string;
}

export type StructuredDescription = {
  summary?: string;           // replaces plain text
  text?: string;              // legacy/debug prompt text when summary is absent
  specs?: StructuredDescriptionSpecs;
  arguments?: StructuredArgument[];
  returns?: StructuredReturn;
  examples?: string[];        // code snippets (strings)
};

export type StructuredDescriptionSpecs = {
  practice?: string[];
  requirements?: string[];
  acceptanceCriteria?: string[];
  expectedBehaviorIntro?: string;
  expectedBehavior?: string[];
  implementationNotes?: string[];
  commonMistakes?: string[];
  interviewExplanation?: string;
  testingChecklist?: string[];
  techFocus?: string[];
  faq?: QuestionFaqItem[];
};

export type StructuredArgument = {
  name: string;
  type?: string;
  desc?: string;
};

export type StructuredReturn = {
  type?: string;
  desc?: string;
};

export interface PremiumPreviewContent {
  summary: string;
  learningOutcomes: string[]; // 3–5 complete bullets
  unlockDescription: string;
}

export type StructuredSolution = {
  explanation?: string;
  codeJs?: string;
  codeTs?: string;
};

export type QuestionPreviewSample = {
  /** What the quote is, such as "A comment from the sample review". */
  label: string;
  quote: string;
  note?: string;
};

export type QuestionSeo = {
  title?: string;
  description?: string;
  h1?: string;
  h1IntentLabel?: string;
};

export type QuestionInterviewFocus = {
  summary?: string;
  tests?: string[];
};

export type FrameworkTestStepType =
  | 'expectExists'
  | 'expectText'
  | 'expectNoText'
  | 'expectDisabled'
  | 'click'
  | 'submit'
  | 'mouseDown'
  | 'pointerDown'
  | 'hover'
  | 'unhover'
  | 'focus'
  | 'drag'
  | 'wait'
  | 'waitForText'
  | 'setValue'
  | 'expectValue'
  | 'expectFocused'
  | 'expectCount'
  | 'waitForCount'
  | 'expectAttribute'
  | 'expectClass'
  | 'mockHttp'
  | 'expectHttpRequest'
  | 'key'
  | 'unmountPreview'
  | 'expectNoPreviewTimers'
  | 'expectNoPreviewLeaks'
  | 'expectChecked'
  | 'expectLineThrough'
  | 'mockRandom'
  /** The app's timers, animation frames and clock move only when a step of the check waits, by as much as it waits. */
  | 'mockClock'
  | 'expectStandsOut'
  | 'expectColor'
  | 'expectReferenced'
  | 'expectIndented'
  | 'expectPlaced'
  | 'expectCentered'
  | 'fileDrag'
  | 'dragDrop'
  | 'chooseFiles'
  | 'mockStorage'
  | 'expectStorage'
  | 'expectName'
  | 'expectLiveRegion'
  | 'scroll'
  | 'expectStyle'
  | 'expectDeclared'
  | 'expectLayout'
  | 'expectVisible'
  | 'expectValidity'
  | 'expectNoOverflow'
  | 'addClass'
  | 'removeClass'
  | 'expectLabelled'
  | 'expectDescription'
  | 'expectCorner'
  | 'setText';

/**
 * Finds elements the way a user or a screen reader does instead of by CSS selector: by role and accessible name
 * (the name also matches the visible text), by label, or by an element's own text. Hidden elements never match.
 * `near` keeps the matches that sit closest to another element, such as the Reply button of one comment.
 */
export type FrameworkTestLocator = {
  role?: string;
  name?: string;
  label?: string;
  text?: string;
  near?: FrameworkTestLocator;
};

export type FrameworkTestStep = {
  type?: FrameworkTestStepType;
  action?: FrameworkTestStepType;
  selector?: string;
  by?: FrameworkTestLocator;
  index?: number;
  text?: string;
  match?: 'equals' | 'contains';
  disabled?: boolean;
  timeoutMs?: number;
  durationMs?: number;
  value?: string;
  key?: string;
  /** key: hold Shift while pressing the key, as Shift+Tab does. click and drag: hold it through the click or the drag. */
  shift?: boolean;
  /**
   * click and drag: hold Control, Meta (Command) or Alt. A click with any key held comes as a mouse gives it, with its
   * pointer and mouse down and up events before the click; a plain click stays the element's own click().
   */
  ctrl?: boolean;
  meta?: boolean;
  alt?: boolean;
  /**
   * key: when the page does not cancel the key, do what a browser does: a Tab moves focus to the next element in tab
   * order, and an Enter on a button or a link clicks it. A key step without a selector is pressed where focus is.
   * drag with `through`: the press moves focus as a browser's does, to the nearest focusable element around the target
   * or away from the one that had it.
   */
  defaultAction?: boolean;
  /** drag with `through`: the press begins this many CSS pixels beside the centre of the target. */
  offset?: { x?: number; y?: number };
  count?: number;
  attribute?: string;
  className?: string;
  url?: string;
  method?: string;
  status?: number;
  error?: string;
  bodyContains?: string;
  /** expectChecked takes true, false or 'mixed' (an indeterminate checkbox). */
  expected?: string | boolean | number;
  /** mockRandom: Math.random returns these in turn, from before the preview boots. */
  values?: number[];
  /** expectStandsOut: the group the target must look different from. */
  among?: { selector?: string; by?: FrameworkTestLocator };
  /** expectColor: the color family the target shows, named as a person would. */
  hue?: 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'grey' | 'transparent';
  /** expectColor: whether the color reads light or dark, as a light or a dark theme shows. */
  tone?: 'light' | 'dark';
  /**
   * expectColor and expectStyle: the CSS property read, background-color unless set for a color. expectDeclared: the
   * properties, comma-separated, any of which may carry the declaration.
   */
  property?: string;
  /**
   * expectStyle: the lowest and highest a numeric value may be, lengths in CSS pixels. expectPlaced: the range the
   * space may fall in, in place of an exact `gap`.
   */
  atLeast?: number;
  atMost?: number;
  /** expectStyle: values any of which passes, in place of `value`, as transform, translate or scale. */
  anyOf?: string[];
  /** expectLayout: how many columns and rows the matches form once laid out. */
  columns?: number;
  rows?: number;
  /**
   * expectIndented: the element the target must start further right than. expectCentered: the element the target must
   * be centred in, inside its borders and scroll bars; the frame, inside its scroll bars, when left out.
   */
  than?: { selector?: string; by?: FrameworkTestLocator };
  /** expectCentered: only across (x) or only down (y); both when left out. */
  axis?: 'x' | 'y';
  /**
   * drag: the element the press is released over, with `through` also a point `offset` CSS pixels beside its centre.
   * dragDrop: the element the dragged target is dropped on. fileDrag: the element the pointer moves to (relatedTarget).
   */
  to?: { selector?: string; by?: FrameworkTestLocator; offset?: { x?: number; y?: number } };
  /**
   * drag: the elements the pointer passes over, in order, between the press and the release over `to`. With it (empty
   * too) the pointer travels with the button down and each element gets the out, leave, over, enter and move events a
   * browser sends, a frame apart; a page that captures the pointer gets them on the captured element. Without it, the
   * drag is a press and a release only. dragDrop: the elements the dragged target passes over before `to`, each getting
   * dragenter and dragover, then dragleave as it moves on.
   */
  through?: { selector?: string; by?: FrameworkTestLocator; offset?: { x?: number; y?: number } }[];
  /**
   * fileDrag and chooseFiles: the files, made of zero bytes at the given sizes. fileDrag also drags `text` as
   * text/plain, and like a browser shows the files only on drop; before it, only `types` lists them.
   */
  files?: { name?: string; type?: string; size?: number }[];
  /** fileDrag: which drag event to send. */
  event?: 'dragenter' | 'dragover' | 'dragleave' | 'drop';
  /**
   * fileDrag: true when the page must cancel the event, false when it must not. dragDrop: false when `to` must refuse
   * the drop by leaving dragover alone; without it, `to` must accept the drop.
   */
  cancelled?: boolean;
  /** mockStorage: the check's localStorage entries, set before the preview boots. */
  entries?: Record<string, string>;
  /** expectLiveRegion: how the live region around the target announces, polite or assertive. */
  politeness?: string;
  /** expectLiveRegion: whether the live region announces itself whole. */
  atomic?: boolean;
  /** expectLiveRegion: the live region is the element that the check's last expectLiveRegion step found. */
  same?: boolean;
  /**
   * scroll: the scroll position to set on the target, in CSS pixels from the top and from the left.
   * expectPlaced: `left` is where the target's left edge must be, in CSS pixels from the frame's left edge.
   * expectBox: where the target's left and top edges must be, in CSS pixels from the top-left corner of `than`.
   * expectOnTop: the point to test, in CSS pixels from the target's own top-left corner; its centre when left out.
   */
  top?: number;
  left?: number;
  /** expectBox: the target's width and height in CSS pixels, each within a pixel. */
  width?: number;
  height?: number;
  /**
   * expectPlaced: the side of `than` the target must sit on, and the space between them in CSS pixels. expectCorner:
   * the most the target may sit from the corner, in or out.
   */
  side?: 'below' | 'above' | 'right' | 'left';
  gap?: number;
  /** expectCorner: the corner of `than` the target must sit at. */
  corner?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
};

/** The user preferences a check can emulate, as media features name them. */
export type FrameworkTestMedia = {
  'prefers-color-scheme'?: 'light' | 'dark';
  'prefers-reduced-motion'?: 'reduce' | 'no-preference';
};

export type FrameworkTest = {
  id: string;
  name: string;
  steps: FrameworkTestStep[];
  /** The width and height the check lays the page out at, in CSS pixels; an HTML/CSS task's media queries read it. */
  viewport?: { width: number; height?: number };
  /** The preferences the check runs under, whatever the visitor's own settings are. */
  media?: FrameworkTestMedia;
};

export type TriviaIncidentOption = {
  id: string;
  label: string;
};

export type TriviaIncidentCard = {
  title?: string;
  scenario: string;
  options: TriviaIncidentOption[];
  correctOptionId: string;
  rereadPrompt?: string;
};

export type QuestionFaqItem = {
  question: string;
  answer: string;
};

/** A public interview report or reference that informed a practice question. */
export type QuestionSource = {
  label: string;
  url: string;        // https only
  publisher: string;  // e.g. "Taro", "Glassdoor"
  date: string;       // YYYY-MM or YYYY-MM-DD
  note?: string;      // what the source can and cannot establish
  company?: string;   // slug of the company the account concerns; required for the company page report block
};

export interface Question {
  id: string;
  title: string;
  author?: string;        // default handled in UI/SEO when omitted
  publishedAt?: string;   // ISO date string (optional)
  updatedAt?: string;     // ISO date string (optional)
  answer?: string;
  description?: string | StructuredDescription;
  solution?: string;
  solutionTs?: string;
  solutionBlock?: StructuredSolution;
  seo?: QuestionSeo;
  interviewFocus?: QuestionInterviewFocus;
  premiumPreview?: PremiumPreviewContent;
  type: QuestionType;
  technology: Technology;
  access: AccessLevel;
  difficulty: Difficulty;
  tags: string[];
  importance: number;
  estimatedMinutes?: number;
  questionFormat?: QuestionFormat;
  outputChallenge?: OutputChallenge;
  code?: string;
  starterCode?: string;
  tests?: string;
  /** How long each JavaScript test may run before it fails as timed out; the runner's default is 1000 ms. */
  testTimeoutMs?: number;
  frameworkTests?: FrameworkTest[];
  /** Overrides the default reading of `frameworkTests` (one check or fewer is 'smoke'): framework-check-coverage.util. */
  checkCoverage?: 'smoke' | 'full';
  examples?: string[]; // fallback if structured description lacks examples
  companies?: string[];  // e.g. ["google", "meta"] or ["Google"]
  sources?: QuestionSource[];
  decisionGraphAsset?: string;
  decisionGraphKey?: string;
  pressureModeAsset?: string;
  /** A merge request to review before the fixes, as in GitLab's technical interview (see review-mode.model.ts). */
  reviewModeAsset?: string;
  /** Set when that review reads an AI assistant's changes or pull requests, so the page can name it before the asset loads. */
  reviewModeFormat?: 'changes' | 'pulls';
  /** One short quote from a Premium task, shown on its lock page so a visitor can judge the format before paying. */
  previewSample?: QuestionPreviewSample;
  incidentCard?: TriviaIncidentCard;
}

/**
 * Whether a Premium question is closed to this reader. A free account's one free unlock opens the practice task behind
 * the question it opened on a company guide, so a caller that knows the question's id passes it.
 */
export const isQuestionLockedForTier = (
  q: Pick<Question, 'access'> & { readonly id?: string },
  user?: (EntitledUser & { freeUnlock?: Pick<FreeUnlock, 'practiceId'> | null }) | null
): boolean => q.access === 'premium' && !isProActive(user) && !(q.id && user?.freeUnlock?.practiceId === q.id);
