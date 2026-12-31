import { Brush } from '../../../engine/brush';
import { WHITE, blend, css, hex } from '../../../engine/colors';
import { Vec3, clamp, mix } from '../../../engine/math';
import { Mesh, Place, Plane, outlineOf, oval, roundBox, roundRect } from '../../../engine/shapes';
import { drawSlice } from './bread';
import { Slice } from './poses';
import {
  DECK_Y, SLOT_DEPTH, SLOT_WIDTH, TOASTER_BOTTOM, TOASTER_DEPTH, TOASTER_HEIGHT, TOASTER_TOP, TOASTER_WIDTH, slotX,
} from './sizes';

const CREAM = hex('#fff5e6');
const DARK = hex('#4a3b52');
const INK = '#2a1830';
const LEVER = hex('#e2503f');
const LEVER_SLOT = css(hex('#3a2c40'));
const EDGE = hex('#8d92a6');
const METAL = hex('#dfe4ee');
const CAGE = hex('#c9cede');
const COIL = '#ffb04a';
const HOLE = [hex('#2a1c2e'), hex('#7a2410')] as const;
const HOLE_WALL = [hex('#54405a'), hex('#ff8a2a')] as const;
const BLUSH = 'rgba(255,120,110,.42)';
const TONGUE = '#ff6b5e';
const DIAL_RING = hex('#b9bfcc');
const DIAL_TIME = '#f29b1d';

const SHELL: Mesh = roundBox([TOASTER_WIDTH, TOASTER_HEIGHT, TOASTER_DEPTH], [2.3, 2.7, 3.1], 6);
const BASE: Mesh = roundBox([25, 1.1, 8.8], [1, 0.4, 1]);
const KNOB: Mesh = roundBox([1.7, 1.5, 3.4], [0.5, 0.5, 0.6], 2);
const FOOT: readonly Vec3[] = [
  [-1, 0, 0.9], [1, 0, 0.9], [1.1, 1.7, 0.9], [-1.1, 1.7, 0.9], [1, 0, -0.9], [1.1, 1.7, -0.9], [-1, 0, -0.9], [-1.1, 1.7, -0.9],
];

export interface Mood {
  readonly eyes?: 'open' | 'joy' | 'squeeze';
  readonly mouth?: 'smile' | 'open' | 'round' | 'flat';
  /** How far the eyes are open. */
  readonly open?: number;
  /** Where it looks, from -1 to 1. */
  readonly lookX?: number;
  readonly lookY?: number;
}

export interface DialView {
  /** The share of the time that is left. */
  readonly left: number;
  readonly color?: string;
  readonly text?: string;
  readonly note?: string;
}

export interface ToasterView {
  readonly slices: readonly Slice[];
  /** 0 is up, 1 is pressed. */
  readonly lever: number;
  /** For each slot. */
  readonly heat: readonly number[];
  /** Less than 1 is pressed flat, more than 1 is stretched. */
  readonly stretch: number;
  readonly hop: number;
  /** How far its parts stand from each other. */
  readonly apart: number;
  readonly mood: Mood;
  readonly dial: DialView;
}

/** `unit` is the number of pixels for one unit of the room where the toaster stands. */
export function drawToaster(brush: Brush, view: ToasterView, unit: number): void {
  const { camera } = brush;
  const { apart } = view;
  const widen = 1 / Math.sqrt(view.stretch);
  // A part of the toaster, moved away from its place.
  const part = (dx = 0, dy = 0, dz = 0): Place => (x, y, z) =>
    [x * widen + dx, y * view.stretch + view.hop + dy, z * widen + dz];
  const body = part();

  const low = part(0, -4.6 * apart, 0);
  for (const [footX, footZ] of [[-10.4, -3.2], [10.4, -3.2], [-10.4, 3.2], [10.4, 3.2]]) {
    const corners = FOOT.map(([x, y, z]) => low(footX + x, y, footZ + z));
    const outline = outlineOf(corners.map((corner) => {
      const [x, y] = camera.project(corner);
      return [x, y, corner] as const;
    }));
    brush.shape(outline.map(([, , corner]) => corner), brush.tint(DARK, 0, 0, 1));
  }
  brush.mesh(BASE, (x, y, z) => low(x, y + 1.5, z), DARK);
  brush.mesh(SHELL, (x, y, z) => body(x, y + TOASTER_BOTTOM + TOASTER_HEIGHT / 2, z), CREAM, 1);
  if (apart > 0) drawCoils(brush, body, apart, unit);

  const front: Plane = (x, y) => body(x, y, TOASTER_DEPTH / 2 + 0.02);
  const frontUnit = camera.focal / camera.project(front(0, 7))[2];
  drawFace(brush, front, view.mood, frontUnit);
  if (camera.x > TOASTER_WIDTH / 2) {
    const side: Plane = (z, y) => body(TOASTER_WIDTH / 2 + 0.02, y, z);
    brush.shape(roundRect(side, -0.55, 4.2, 0.55, 10.6, 0.5), LEVER_SLOT);
    const lever = part(1.4 * apart, 0, 0);
    const leverY = mix(9.7, 5.2, view.lever);
    brush.mesh(KNOB, (x, y, z) => lever(x + TOASTER_WIDTH / 2 + 1, y + leverY, z), LEVER, 1);
  }
  drawDial(brush, part(9.5 * apart, 1.2 * apart, 7 * apart), view.dial, frontUnit);
  drawDeck(brush, part(0, 6.4 * apart, 0), view, frontUnit);
}

/** `unit` is the number of pixels for one unit of the room at the front of the toaster. */
function drawDeck(brush: Brush, deck: Place, view: ToasterView, unit: number): void {
  const { ctx, camera } = brush;
  const plate = (y: number, extra: number) =>
    roundRect((x, z) => deck(x, y, z), -12.35 - extra, -2.35 - extra, 12.35 + extra, 2.35 + extra, 1.5);
  brush.shape(plate(TOASTER_TOP - 0.02, 0.22), brush.tint(EDGE, 0, 0.3, 0.9));
  brush.shape(plate(DECK_Y, 0), brush.tint(METAL, 0, 1, 0, 0.5));

  for (const slot of camera.x >= 0 ? [0, 1, 2] : [2, 1, 0]) {
    const heat = view.heat[slot];
    const middle = slotX(slot);
    const [left, right, half] = [middle - SLOT_WIDTH / 2, middle + SLOT_WIDTH / 2, SLOT_DEPTH / 2];
    const hole = roundRect((x, z) => deck(middle + x, DECK_Y + 0.01, z), -SLOT_WIDTH / 2, -half, SLOT_WIDTH / 2, half, 0.5)
      .map((point) => camera.project(point));
    brush.trace(hole);
    ctx.fillStyle = css(blend(HOLE[0], HOLE[1], heat));
    ctx.fill();
    brush.within(hole, () => brush.shape(
      [deck(left, DECK_Y, -half), deck(right, DECK_Y, -half), deck(right, DECK_Y - 2.4, -half), deck(left, DECK_Y - 2.4, -half)],
      css(blend(HOLE_WALL[0], HOLE_WALL[1], heat)),
    ));
    brush.trace(hole);
    ctx.strokeStyle = css(WHITE, 0.55);
    ctx.lineWidth = 1;
    ctx.stroke();
    if (heat > 0.02) {
      const [x, y] = camera.project(deck(middle, DECK_Y, 0));
      const radius = 6.4 * unit;
      const glow = ctx.createRadialGradient(x, y, 2, x, y, radius);
      glow.addColorStop(0, `rgba(255,150,50,${0.55 * heat})`);
      glow.addColorStop(1, 'rgba(255,120,30,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glow;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      ctx.restore();
    }
    // The front edge of the slot hides the lower part of a slice that stands in it.
    const [edgeLeft, edgeRight] = [camera.project(deck(left, DECK_Y, half)), camera.project(deck(right, DECK_Y, half))];
    const above = [
      [edgeLeft[0], edgeLeft[1]], [edgeRight[0], edgeRight[1]],
      [edgeRight[0] + 260, edgeRight[1] - 1600], [edgeLeft[0] - 260, edgeLeft[1] - 1600],
    ] as const;
    for (const slice of view.slices) {
      if (slice.slot === slot && !slice.free && !slice.inRack) {
        brush.within(above, () => drawSlice(brush, slice, 6.4 * view.apart));
      }
    }
  }
}

/** The glowing wires inside. They show when the deck is lifted off. */
function drawCoils(brush: Brush, body: Place, apart: number, unit: number): void {
  const { camera } = brush;
  const [left, right] = [camera.project(body(-11.6, TOASTER_TOP, 1.9)), camera.project(body(11.6, TOASTER_TOP, 1.9))];
  brush.shape(roundRect((x, z) => body(x, TOASTER_TOP + 0.02, z), -11.6, -1.9, 11.6, 1.9, 1.2), '#2a1426');
  brush.within([[left[0], left[1]], [right[0], right[1]], [right[0] + 200, right[1] - 1500], [left[0] - 200, left[1] - 1500]], () => {
    for (let slot = 0; slot < 3; slot++) {
      const plane: Plane = (x, y) => body(slotX(slot) + x, TOASTER_TOP - 5.6 + 5 * apart + y, 0);
      const wire = Array.from({ length: 9 }, (_, i) => plane(i % 2 ? 2.5 : -2.5, 0.7 + i * 0.55));
      brush.line(wire, 'rgba(255,120,40,.35)', 1.1 * unit);
      brush.line(wire, COIL, 0.42 * unit);
      brush.line(roundRect(plane, -3.1, -0.4, 3.1, 5.6, 0.6), brush.tint(CAGE, 0, 0.3, 0.9), 0.4 * unit, true);
    }
  });
}

function drawFace(brush: Brush, front: Plane, mood: Mood, unit: number): void {
  const middle = -2;
  const lookX = (mood.lookX ?? 0) * 0.34;
  const lookY = (mood.lookY ?? 0) * 0.3;
  const open = mood.open ?? 1;
  for (const side of [-1, 1]) brush.shape(oval(front, middle + side * 5.5, 5.7, 1.05, 0.66), BLUSH);
  for (const side of [-1, 1]) {
    const x = middle + side * 3.7 + lookX;
    const y = 7.7 + lookY;
    if (mood.eyes === 'joy') {
      brush.line(oval(front, x, y - 0.5, 1, 1.1, 14, Math.PI * 0.06, Math.PI * 0.94), INK, 0.5 * unit);
    } else if (mood.eyes === 'squeeze') {
      brush.line([front(x + side * 0.9, y + 0.85), front(x - side * 0.75, y), front(x + side * 0.9, y - 0.85)], INK, 0.5 * unit);
    } else {
      brush.shape(oval(front, x, y, 1.02, Math.max(0.14, 1.22 * open)), INK);
      if (open > 0.5) {
        brush.shape(oval(front, x - 0.3 + lookX * 0.5, y + 0.42 + lookY * 0.4, 0.36, 0.4), '#fff');
        brush.shape(oval(front, x + 0.36 + lookX * 0.5, y - 0.42 + lookY * 0.4, 0.15, 0.16), css(WHITE, 0.8));
      }
    }
  }

  const x = middle + lookX * 0.7;
  const y = 5.7 + lookY * 0.4;
  switch (mood.mouth) {
    case 'open': {
      const mouth = oval(front, x, y + 0.35, 1.25, 1.5, 18, -Math.PI, 0);
      brush.shape(mouth, INK);
      brush.within(mouth.map((point) => brush.camera.project(point)), () =>
        brush.shape(oval(front, x, y - 1.1, 0.8, 0.62), TONGUE));
      break;
    }
    case 'round':
      brush.shape(oval(front, x, y - 0.15, 0.5, 0.62), INK);
      break;
    case 'flat':
      brush.line([front(x - 0.8, y - 0.2), front(x - 0.25, y + 0.02), front(x + 0.25, y - 0.36), front(x + 0.8, y - 0.1)], INK, 0.4 * unit);
      break;
    default:
      brush.line(oval(front, x, y + 0.3, 1.05, 0.85, 14, -Math.PI * 0.92, -Math.PI * 0.08), INK, 0.42 * unit);
  }
}

/** The timer of the toast that leaves next. */
function drawDial(brush: Brush, place: Place, dial: DialView, unit: number): void {
  const [x, y, z] = [9.4, 6.6, TOASTER_DEPTH / 2];
  for (let i = 0; i <= 5; i++) {
    const knob = oval((a, b) => place(a, b, z + i * 0.2), x, y, 2.25, 2.25, 30);
    brush.shape(knob, i < 5 ? brush.tint(DIAL_RING, 0, -0.2, 0.9) : brush.tint(WHITE, 0, 0.1, 0.9));
  }
  const plane: Plane = (a, b) => place(a, b, z + 1.02);
  const left = clamp(dial.left);
  const end = Math.PI / 2 + 2 * Math.PI * left;
  brush.line(oval(plane, x, y, 1.72, 1.72, 40), 'rgba(80,60,90,.16)', 0.5 * unit);
  if (left > 0.002) brush.line(oval(plane, x, y, 1.72, 1.72, 40, Math.PI / 2, end), dial.color ?? DIAL_TIME, 0.5 * unit);
  if (dial.text) {
    brush.text(plane, x, y + 0.22, 1.7, dial.text, INK);
    if (dial.note) brush.text(plane, x, y - 0.92, 0.62, dial.note, '#6b5870');
  } else {
    brush.line([plane(x, y), plane(x + 1.05 * Math.cos(end), y + 1.05 * Math.sin(end))], INK, 0.36 * unit);
    brush.shape(oval(plane, x, y, 0.3, 0.3, 12), INK);
  }
}
