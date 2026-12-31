import type { Signal, TemplateRef, Type } from '@angular/core';
import type { Keyframes, Point, Span } from './engine/math';

/** A section of the written answer, by its RADIO key. */
export type StorySectionKey = 'R' | 'A' | 'D' | 'I' | 'O';

export interface StorySection {
  readonly key: StorySectionKey;
  /** The title of the scene that shows this section. */
  readonly title: string;
  readonly picture: string;
  /** The story plays this part by itself. */
  readonly from: number;
  readonly to: number;
}

/** What the page knows of a story before it is loaded. */
export interface StoryEntry {
  readonly heading: string;
  readonly copy: string;
  /** The wall of the small scene, so the words on it can be read before the picture is there. */
  readonly wall: string;
  /** The sections of the answer that have a scene of their own. */
  readonly sections: readonly StorySection[];
  load(): Promise<Story>;
}

export interface StoryScene {
  /** The part of the picture that the scene is about. */
  readonly part: string;
  readonly title: string;
  readonly text: string;
  readonly code?: string;
  /** Lines of code whose results come up one after the other. The first one is the good one. */
  readonly outcomes?: readonly { readonly code: string; readonly result: string; readonly shown: Span }[];
  readonly owners?: readonly { readonly part: string; readonly job: string }[];
}

/** One animated story. The player shows its words and runs its clock, and the stage draws the picture. */
export interface Story {
  /** Stands above the start in place of the title of the guide. */
  readonly heading?: string;
  readonly intro: string;
  readonly scenes: readonly StoryScene[];
  /** When the words of each scene are on the screen. */
  readonly sceneTimes: readonly Span[];
  /** The best still picture of the start and of each scene. */
  readonly sceneStills: readonly number[];
  /** What the small scene in the guide plays: seconds since it started, and the moment of the story that it shows. */
  readonly bandPlay: Keyframes;
  readonly stage: Type<StoryStage>;
}

export interface Moment {
  /** Where the story is, from 0 to STORY_END. */
  readonly time: number;
  /** A clock in seconds, for what moves by itself, and the seconds since the last picture. */
  readonly seconds: number;
  readonly elapsed: number;
  /** The pointer, from -1 to 1 to the right and down. The camera follows it a little. */
  readonly sway: Point;
  /** The reader asked for less motion. */
  readonly still: boolean;
}

/** How high the words of the player are, in pixels. A slim scene leaves room for the longest ones. */
export interface WordSizes {
  readonly hero: number;
  readonly captions: readonly number[];
}

export interface StageFit {
  /** The middle of the picture, in pixels. */
  readonly centerX: number;
  /** Only in a slim scene: the height of the words over the story. */
  readonly panel?: Keyframes;
}

/**
 * The picture of a story, and what the reader can do in it. Its component has an input `band` for the small scene in the
 * guide, and projects the words of the player on top of the picture.
 */
export interface StoryStage {
  /** Beside the words: what the system holds at the moment. */
  readonly state: Signal<TemplateRef<unknown>>;
  /** Stands in for the text of a scene after the reader did something in it. */
  readonly reply: Signal<{ readonly scene: number; readonly text: string } | null>;

  /** What the reader can use under the words of a scene, from 1. */
  controlsOf(scene: number): TemplateRef<unknown> | null;
  /** Sizes everything. The small scene in the guide has no words. */
  fit(width: number, height: number, words: WordSizes | null): StageFit;
  draw(moment: Moment): void;
}
