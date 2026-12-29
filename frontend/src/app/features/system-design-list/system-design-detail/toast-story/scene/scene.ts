import {
  BellView, bellAt, bellOf, cardGone, dialAt, dialOf, moodAt, sentSlices, sliceOf, storySlices, toasterBody,
} from './acts';
import { drawCrumbs, drawSlice, drawSteam } from './bread';
import { Brush } from './brush';
import { Camera } from './camera';
import { Glass, GlassElements } from './glass';
import { Kitchen, drawBell, drawRing, drawSpark } from './kitchen';
import { LabelId, Labels, PART_LABELS } from './labels';
import { Landscape } from './landscape';
import { SceneLayout, cameraAt, cameraPlace } from './layout';
import { Light } from './light';
import { Point, Vec3, clamp, keyframe, mix, progress, smooth } from './math';
import { Slice, rackPlace } from './poses';
import { ToastQueue } from './queue';
import { smoothLine } from './shapes';
import { DECK_Y, slotX } from './sizes';
import { SLOT_CHANGE, STORY_TOASTS, TOAST_LIFE, TRY_OUT_START, secondsLeft, upAt } from './timeline';
import { drawToaster } from './toaster';
import { drawViewport } from './viewport';

export interface SceneElements extends GlassElements {
  /** The wall and the view. The page on the glass lies between the two canvases. */
  readonly back: HTMLCanvasElement;
  readonly front: HTMLCanvasElement;
  readonly labels: ReadonlyMap<LabelId, HTMLElement>;
  /** The card of a toast of the story, or of one that the reader sent; undefined until it is in the page. */
  storyCard(n: number): HTMLElement | undefined;
  sentCard(n: number): HTMLElement | undefined;
}

export interface Moment {
  /** Where the story is, from 0 to STORY_END. */
  readonly time: number;
  /** A clock in seconds, for what moves by itself. */
  readonly seconds: number;
  /** The pointer, from -1 to 1 to the right and down. The camera follows it a little. */
  readonly sway: Point;
  /** The reader asked for less motion. */
  readonly still: boolean;
}

/** What only the full story has. */
export interface StoryState {
  readonly queue: ToastQueue;
  /** Seconds since the reader answered toast 5; null before that. */
  readonly sinceAnswer: number | null;
}

/** The small scene in the guide shows one evening, with the lamp on. */
const BAND_DAY = 6.74;
const BAND_LIGHT = 0.9;

const SPARK = '#ffc145';
const CLICK_SPARK = '#ff8f7a';

/** Draws one moment of the story: a toaster in front of a window. Everything here follows from the moment. */
export class ToastScene {
  private readonly camera = new Camera();
  private readonly light = new Light();
  private readonly landscape = new Landscape();
  private readonly back: Brush;
  private readonly front: Brush;
  private readonly kitchen: Kitchen;
  private readonly glass: Glass;
  private readonly labels: Labels;

  constructor(
    private readonly elements: SceneElements,
    private readonly layout: SceneLayout,
    pixelRatio: number,
    font: string,
  ) {
    const brush = (canvas: HTMLCanvasElement): Brush => {
      canvas.width = Math.round(layout.width * pixelRatio);
      canvas.height = Math.round(layout.height * pixelRatio);
      const ctx = canvas.getContext('2d')!;
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      return new Brush(ctx, this.camera, this.light, font);
    };
    this.back = brush(elements.back);
    this.front = brush(elements.front);
    this.kitchen = new Kitchen(layout);
    this.glass = new Glass(elements, layout, this.camera, this.kitchen);
    this.labels = new Labels(elements.labels, layout.width, layout.height);
  }

  /** Without `story` this is the small scene: one toast, and no words that follow it. */
  draw(moment: Moment, story: StoryState | null): void {
    const { time, still } = moment;
    const { layout, camera, light, kitchen, glass, front: brush } = this;
    const { ctx } = brush;
    // Blinking, steam and the glow stand still when the reader asked for less motion.
    const seconds = still ? 1 : moment.seconds;
    const queue = story && time > TRY_OUT_START ? story.queue : null;
    const sinceAnswer = story?.sinceAnswer ?? null;

    // Near the end the kitchen moves away along the line of sight, and comes back the next morning.
    const lifted = keyframe(time, [[10.16, 0], [10.42, 1], [11.72, 1], [12, 0]]);
    const away = keyframe(time, [[10.28, 0], [10.72, 1], [11.5, 1], [11.9, 0]]);
    const apart = keyframe(time, [[10.5, 0], [10.86, 1], [11.42, 1], [11.72, 0]]);
    const frame = cameraAt(time, layout.camera);
    const zoom = mix(1, layout.partsZoom, keyframe(time, [[10.2, 0], [10.8, 1], [11.46, 1], [12, 0]]));
    const place = cameraPlace(frame, layout, zoom, moment.sway);
    camera.look(place);
    const distance = away * 90;
    kitchen.offset = [-camera.forwardX * distance, -camera.forwardY * distance - lifted * 7, -camera.forwardZ * distance];
    const outside = away > 0.985 || (away > 0.3 && camera.clip(kitchen.windowCorners()).length < 3);
    const unit = place.focal / place.distance;

    const day = story ? time : BAND_DAY;
    light.set(story ? time : BAND_LIGHT, camera);
    const view = () => this.landscape.draw(this.back.ctx, day, layout, camera, outside);
    if (outside) view();
    else kitchen.drawWall(this.back, day, view);

    const slices = queue
      ? sentSlices(queue, moment.seconds, still, layout.rack)
      : storySlices(time, sinceAnswer, still, layout.rack);
    const body = toasterBody(slices, seconds);
    if (apart > 0.02 && !queue) slices.push(...partSlices(apart, layout.rack));
    const bell = queue ? bellOf(queue, moment.seconds, still) : bellAt(time);
    // The bell is one of the four parts, so it moves to the front with them.
    const bellMove = Math.max(apart, lifted);
    const bellPlace: Vec3 = [mix(layout.bell[0], 17.6, bellMove), mix(0, -1.4, bellMove), mix(layout.bell[2], 9, bellMove)];

    ctx.clearRect(0, 0, layout.width, layout.height);
    if (outside) {
      this.labels.hide('command', 'dismiss');
    } else {
      kitchen.drawShelf(brush, day);
      if (lifted < 0.4) this.drawShadows(slices, bellPlace, lifted);
      const cord = kitchen.cord();
      const plugged = 1 - progress(time, 10.16, 10.26) * (1 - progress(time, 11.94, 12.04));
      if (plugged > 0) {
        ctx.globalAlpha = plugged;
        kitchen.drawCord(brush, cord, unit);
        ctx.globalAlpha = 1;
      }
      this.drawCommands(time, cord, unit, !!story);
      if (!layout.slim && layout.shelf.right > 28) kitchen.drawPlant(brush, 25.5, -7.4);
      kitchen.drawRack(brush, slices, unit);
    }
    drawViewport(brush, apart);
    drawToaster(brush, {
      ...body,
      slices,
      apart,
      mood: moodAt(queue ? 0 : time, seconds, body.busy, { lookX: moment.sway[0] * 1.4, lookY: moment.sway[1] * -1.2 }),
      dial: queue ? dialOf(queue) : dialAt(time),
    }, unit);
    for (const slice of slices) if (slice.free) drawSlice(brush, slice);
    for (const slice of slices) if (slice.crumbs) drawCrumbs(brush, slice, unit);
    if (!queue) this.drawStorySteam(time, seconds);
    drawBell(brush, bellPlace, bell.tilt);
    if (bell.ring > 0) drawRing(brush, bellPlace, bell.ring, unit);
    this.drawTimerRequest(time, unit);

    glass.follow(!outside, light);
    this.showPage(time, !!queue);
    this.moveStoryCards(time, sinceAnswer, !!queue);
    if (queue) this.moveSentCards(queue, moment);
    if (!story) return;
    this.movePointer(time);
    this.showLabels(time, bell, bellPlace, !!queue);
    this.showParts(queue ? 0 : progress(apart, 0.72, 0.98));
  }

  private drawShadows(slices: readonly Slice[], bell: Vec3, lifted: number): void {
    const { kitchen, front: brush } = this;
    const strength = 0.27 - 0.1 * this.light.night;
    const toaster: readonly Vec3[] = [
      [-14, 1.6, -5], [14, 1.6, -5], [14, 1.6, 5], [-14, 1.6, 5], [-12, 12.6, -4], [12, 12.6, -4],
      [12, 12.6, 4], [-12, 12.6, 4], [-14, 9, -5], [14, 9, -5], [14, 9, 5], [-14, 9, 5],
    ];
    kitchen.drawShadow(brush, toaster.map(([x, y, z]) => [x, y + lifted * 4, z]), strength * (1 - lifted * 2.4));
    for (const slice of slices) {
      if (slice.y >= 40) continue;
      const outline: readonly Point[] = [[-3, 0], [3, 0], [3.2, 6], [-3.2, 6], [0, 7.3]];
      const scale = slice.scale ?? 1;
      kitchen.drawShadow(brush, outline.map(([x, y]) => [slice.x + x * scale, Math.max(0, slice.y + y), slice.z]), strength * 0.8);
    }
    const foot: readonly Vec3[] = [[-3, 0, -3], [3, 0, -3], [3, 0, 3], [-3, 0, 3], [0, 4, 0]];
    kitchen.drawShadow(brush, foot.map(([x, y, z]) => [bell[0] + x, y, bell[2] + z]), strength);
  }

  private drawStorySteam(time: number, seconds: number): void {
    for (const toast of STORY_TOASTS) {
      const done = toast.pop[1];
      if (time >= toast.out) continue;
      const strength = progress(time, done - 0.06, done + 0.05) * (1 - progress(time, done + 0.3, done + 0.7));
      drawSteam(this.front, slotX(toast.slot), strength, seconds, this.layout.scale);
    }
  }

  /** Every command runs along the cord. The first one starts at the button of the form, where the reader sees who sends it. */
  private drawCommands(time: number, cord: readonly Vec3[], unit: number, fromPage: boolean): void {
    const { front: brush, glass, labels } = this;
    let shown = false;
    for (const toast of STORY_TOASTS) {
      const [from, to] = toast.command;
      if (time < from || time > to + 0.06) continue;
      const first = toast.n === 1 && fromPage;
      const wire = first ? this.wireFrom(glass.save[0] + 34, glass.save[1]) : [];
      if (first) {
        brush.ctx.save();
        brush.ctx.setLineDash([2, 7]);
        brush.line(wire, 'rgba(255,253,246,.9)', 2.5);
        brush.ctx.restore();
      }
      const share = progress(time, from, to);
      const spark = drawSpark(brush, [...wire, ...cord], first ? smooth(share) : share, SPARK, unit);
      labels.show('command', spark, progress(time, from, from + 0.03) * (1 - progress(time, to, to + 0.06)), {
        anchor: [1, 0.5], offset: [-20, -4], text: toast.sender,
      });
      shown = true;
    }
    if (!shown) labels.hide('command');

    // The click on the card of toast 2 goes the long way: down the page and along the cord.
    const click = progress(time, 6.93, 7.3);
    if (click > 0 && click < 1) {
      const { cardWidth, cardHeight } = this.layout.glass;
      const [x, y] = glass.spot(1);
      const wire = this.wireFrom(x + cardWidth - 24, y + cardHeight / 2);
      labels.show('dismiss', drawSpark(brush, [...wire, ...cord], smooth(click), CLICK_SPARK, unit), 1, { offset: [0, -14] });
    } else {
      labels.hide('dismiss');
    }
  }

  /** From a point on the page down to its lower edge, and there to the socket. */
  private wireFrom(x: number, y: number): Vec3[] {
    const { glass, layout: { socket, window, glass: { height, scale } } } = this;
    return [glass.pointAt(x, y), glass.pointAt(x, height - 2), glass.pointAt((socket - window.left) * scale, height - 2)];
  }

  /** The timer of toast 2 has the shorter way: from the dial over the deck to its slot. */
  private drawTimerRequest(time: number, unit: number): void {
    const share = progress(time, 6.93, 7.08);
    if (share > 0 && share < 1) {
      const way = smoothLine([[9.4, 8.6, 6.7], [9.2, 12, 6], [7, 13.8, 3.4], [3, 14.4, 1.6], [0, 14.2, 1.2]]);
      this.labels.show('timeout', drawSpark(this.front, way, share, SPARK, unit), 1, { anchor: [-0.12, 1.1], offset: [0, -6] });
    } else {
      this.labels.hide('timeout');
    }
  }

  private showPage(time: number, tryOut: boolean): void {
    if (!this.glass.visible) return;
    // On a small page the cards need the place of the form.
    const small = this.layout.slim || this.layout.glass.width < 540;
    const form = !small ? 1 : tryOut ? 0 : 1 - progress(time, 2.72, 2.86);
    const spots = tryOut ? 1 : progress(time, 2.92, 3.04) * (1 - progress(time, 7.94, 8.04));
    this.glass.showPage(form, spots);
  }

  private moveStoryCards(time: number, sinceAnswer: number | null, tryOut: boolean): void {
    for (const toast of STORY_TOASTS) {
      const card = this.elements.storyCard(toast.n);
      if (!card) continue;
      const up = upAt(toast);
      this.glass.moveCard(card, {
        slot: toast.persistent && time >= SLOT_CHANGE[0] ? 2 : toast.slot,
        place: toast.place,
        wide: toast.persistent === true,
        arrived: this.glass.visible && !tryOut ? progress(time, up, up + 0.16) : 0,
        gone: cardGone(toast, time, sinceAnswer),
        shift: toast.persistent ? 46 * smooth(progress(time, ...SLOT_CHANGE)) : 0,
      });
      setTimeLeft(card, secondsLeft(toast, time) / TOAST_LIFE);
    }
  }

  private moveSentCards(queue: ToastQueue, { seconds, still }: Moment): void {
    for (const toast of queue.all) {
      const card = this.elements.sentCard(toast.n);
      if (!card || toast.upAt === null) continue;
      this.glass.moveCard(card, {
        slot: toast.slot,
        place: toast.slot,
        wide: toast.persistent,
        arrived: still ? 1 : clamp((seconds - toast.upAt) / 0.34),
        gone: toast.state === 'leaving' ? clamp((seconds - toast.since) / 0.3) : 0,
      });
      setTimeLeft(card, 1 - toast.spent / TOAST_LIFE);
    }
  }

  private movePointer(time: number): void {
    const { glass, layout: { glass: { cardWidth, cardHeight } } } = this;
    if (time < 2) {
      const share = smooth(progress(time, 0.74, 0.97));
      const [x, y] = glass.save;
      glass.movePointer(
        [mix(x + 150, x + 4, share), mix(y + 60, y + 2, share)],
        progress(time, 0.72, 0.78) * (1 - progress(time, 1.5, 1.6)),
        progress(time, 0.98, 1) * (1 - progress(time, 1.03, 1.06)),
      );
      return;
    }
    const share = smooth(progress(time, 6.64, 6.88));
    const [x, y] = glass.spot(1);
    glass.movePointer(
      [mix(x + cardWidth * 0.3, x + cardWidth - 26, share), mix(y + 150, y + cardHeight / 2 - 2, share)],
      progress(time, 6.62, 6.68) * (1 - progress(time, 7.5, 7.58)),
      0,
    );
  }

  private showLabels(time: number, bell: BellView, bellPlace: Vec3, tryOut: boolean): void {
    const { camera, kitchen, glass, labels, layout: { slim, short, rack, glass: { cardWidth, cardHeight } } } = this;
    const [rackX, , rackZ] = rackPlace(rack, 0);
    const waiting = camera.project(kitchen.place(rackX, 9.4, rackZ));
    const inSight = !tryOut && waiting[0] >= 10;
    labels.show('waiting', waiting, inSight ? progress(time, 3.96, 4.02) * (1 - progress(time, 5.76, 5.84)) : 0);
    // Between the cards and the toaster. When there is no room for it, in the empty place of the card.
    const [cardX, cardY] = glass.spot(1);
    const gone = short ? glass.pointAt(cardX + cardWidth * 0.42, cardY + cardHeight / 2) : [-6, DECK_Y + 8, 0] as const;
    labels.show('gone', camera.project(gone), progress(time, 7.3, 7.34) * (1 - progress(time, 7.62, 7.68)), {
      anchor: [0.5, short ? 0.5 : 1],
    });

    // On a slim scene the bell stands near the right edge, so its words go to the left.
    const overBell = camera.project([bellPlace[0], bellPlace[1] + 5.4, bellPlace[2]]);
    const side = slim ? 0.62 : 0.5;
    labels.show('speech', overBell, bell.speech ? bell.speechOpacity ?? 1 : 0, {
      ...(slim && tryOut ? { anchor: [1.14, -0.12], offset: [0, 16] } : { anchor: [side, 1], offset: [0, -10] }),
      text: bell.speech,
    });
    labels.show('moved', overBell, tryOut ? 0 : progress(time, 9.9, 9.95) * (1 - progress(time, 10.16, 10.2)), {
      anchor: [side, 1], offset: [0, -8],
    });
  }

  /** The names of the four parts stand in one column, each with a line to its part. */
  private showParts(opacity: number): void {
    const { front: { ctx }, camera, labels, layout: { partNames: column } } = this;
    const places: readonly Vec3[] = [[11.2, 36, -4], [12.6, DECK_Y + 6.6, 1], [21.3, 7.6, 13.5], [21.2, 0.4, 9]];
    PART_LABELS.forEach((id, i) => {
      const [x, y] = camera.project(places[i]);
      labels.show(id, [column, y], opacity, { anchor: [0, 0.5] });
      if (opacity <= 0) return;
      ctx.strokeStyle = `rgba(255,255,255,${(0.6 * opacity).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, y);
      ctx.lineTo(Math.max(x + 8, column - 7), y);
      ctx.stroke();
    });
  }

  /** The toaster on the screen, with its lever. The reader presses it in the try-out. */
  toasterBox(): { readonly left: number; readonly top: number; readonly width: number; readonly height: number } {
    const corners = ([
      [-14.6, 0.4, 5.5], [16.4, 0.4, 5.5], [-14.6, 13.6, 5.5], [16.4, 13.6, 5.5], [-14.6, 13.6, -5.5], [16.4, 13.6, -5.5],
    ] as const).map((corner) => this.camera.project(corner));
    const xs = corners.map(([x]) => x);
    const ys = corners.map(([, y]) => y);
    const left = Math.max(4, Math.min(...xs));
    const top = Math.min(...ys);
    return { left, top, width: Math.min(this.layout.width - 4, Math.max(...xs)) - left, height: Math.max(...ys) - top };
  }
}

/** While the parts stand apart, the first three toasts look out of the slots again. */
const partSlices = (apart: number, rack: Vec3): Slice[] =>
  STORY_TOASTS.slice(0, 3).map((toast) => sliceOf(toast, toast.slot, { name: 'part', share: apart }, rack));

/** The line at the lower edge of a card. */
function setTimeLeft(card: HTMLElement, share: number): void {
  const line = card.querySelector<HTMLElement>('.toast__time');
  if (line) line.style.transform = `scaleX(${share.toFixed(3)})`;
}
