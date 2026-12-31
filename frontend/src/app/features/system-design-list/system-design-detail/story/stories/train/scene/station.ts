import { Brush } from '../../../engine/brush';
import { WHITE, blend, css, hex } from '../../../engine/colors';
import { Point, Vec3, clamp } from '../../../engine/math';
import { Plane, lathe, oval, roundBox, roundRect } from '../../../engine/shapes';
import { toneOf } from './shop';
import { drawParcel, drawPlate } from './train';

const CREAM = hex('#fff5e6');
const CREAM_NIGHT = hex('#e4daf6');
const DARK = hex('#4a3b52');
const ROOF = hex('#e2694f');
const SHED_ROOF = hex('#c35a53');
const PLINTH = hex('#c9b7c9');
const DOOR = hex('#1f9e94');
const WOOD = hex('#d59a60');
const WOOD_INSIDE = hex('#7a4f3a');
const STONE = hex('#e7ddd0');
const EDGE = hex('#f5b83d');
const INK = '#2a1830';
const BLUSH = 'rgba(255,120,110,.42)';
const TIME = '#f29b1d';

/** Where the station stands, x and z. */
export const TOWER: Point = [-1.2, 0];
/** The plate with the number that the station wants. */
export const BOARD: Vec3 = [5.3, 10.1, 1.6];
export const SHED = { x: 8.7, z: -0.6, bay: 2.9 };

const BASE = roundBox([5.6, 5.8, 4.8], [0.5, 0.4, 0.5], 2);
const HEAD = roundBox([8, 7.4, 5.4], [1.7, 1.7, 1.4], 4);
const HAT = lathe([[5.5, 0], [5.4, 0.35], [0.5, 3.1], [0.4, 3.5], [0.02, 3.7]], 24);
const STEP = roundBox([7, 0.8, 6], [0.4, 0.3, 0.4], 2);
const PLATFORM = roundBox([16, 1, 2.3], [0.4, 0.3, 0.4], 2);
const ARM = roundBox([4.4, 0.5, 0.5], [0.2, 0.2, 0.2], 1);

export interface Mood {
  readonly eyes?: 'open' | 'joy' | 'squeeze';
  readonly mouth?: 'smile' | 'open' | 'round' | 'flat';
  /** How far the eyes are open. */
  readonly open?: number;
  /** From -1 to 1, to the right and up. */
  readonly lookX?: number;
  readonly lookY?: number;
}

export interface TowerView {
  /** The share of the quiet time that is still left; null while the clock stands still. */
  readonly wait: number | null;
  readonly mood: Mood;
  /** 1 while a train gets its number. */
  readonly squash: number;
}

/** One place in the shed. */
export interface Bay {
  /** The key of the search. */
  readonly label: string;
  readonly n: number;
  /** 1 while the page takes its results from here. */
  readonly glow: number;
}

export function drawPlatform(brush: Brush): void {
  brush.mesh(PLATFORM, (x, y, z) => [x - 5, y + 0.55, z + 5.3], STONE);
  brush.shape([[-12.6, 1.07, 5.9], [2.6, 1.07, 5.9], [2.6, 1.07, 6.2], [-12.6, 1.07, 6.2]], brush.tint(EDGE, 0, 1, 0));
}

/** The station. Its clock is its face, and the ring around it is the time until the train may leave. */
export function drawTower(brush: Brush, { wait, mood, squash }: TowerView, unit: number): void {
  const [x, z] = TOWER;
  const press = 1 - 0.05 * squash;
  brush.mesh(STEP, (dx, y, dz) => [x + dx, y + 0.5, z + dz], PLINTH);
  brush.mesh(BASE, (dx, y, dz) => [x + dx, y + 3.4, z + dz], CREAM);
  const wall: Plane = (dx, y) => [x + dx, y, z + 2.42];
  brush.shape([wall(-1.1, 0.9), wall(1.1, 0.9), ...oval(wall, 0, 3.1, 1.1, 1.1, 12, 0, Math.PI)], brush.tint(DOOR, 0, 0, 1));
  brush.mesh(HEAD, (dx, y, dz) => [x + dx, (y + 9) * press, z + dz], CREAM, 1);
  brush.mesh(HAT, (dx, y, dz) => [x + dx, (y + 12.3) * press, z + dz], ROOF);

  const face: Plane = (dx, y) => [x + dx, (y + 9) * press, z + 2.74];
  brush.shape(oval(face, 0, 0, 3.24, 3.24, 40), brush.tint(DARK, 0, 0.1, 0.9));
  brush.shape(oval(face, 0, 0, 3.02, 3.02, 40), brush.light.night > 0.5 ? '#fff3d6' : brush.tint(WHITE, 0, 0.1, 0.95));
  brush.line(oval(face, 0, 0, 2.62, 2.62, 44), 'rgba(80,60,90,.15)', 0.5 * unit);
  if (wait) brush.line(oval(face, 0, 0, 2.62, 2.62, 44, Math.PI / 2, Math.PI / 2 + 2 * Math.PI * wait), TIME, 0.56 * unit);
  drawFace(brush, face, mood, unit);
}

function drawFace(brush: Brush, front: Plane, { eyes = 'open', mouth = 'smile', open = 1, lookX = 0, lookY = 0 }: Mood, unit: number): void {
  const [dx, dy] = [lookX * 0.3, lookY * 0.26];
  for (const side of [-1, 1]) {
    brush.shape(oval(front, side * 1.62, -0.42, 0.46, 0.3, 14), BLUSH);
    const [x, y] = [side * 0.98 + dx, 0.42 + dy];
    if (eyes === 'joy') {
      brush.line(oval(front, x, y - 0.25, 0.46, 0.5, 12, Math.PI * 0.06, Math.PI * 0.94), INK, 0.28 * unit);
    } else if (eyes === 'squeeze') {
      brush.line([front(x + side * 0.4, y + 0.38), front(x - side * 0.34, y), front(x + side * 0.4, y - 0.38)], INK, 0.28 * unit);
    } else {
      brush.shape(oval(front, x, y, 0.47, Math.max(0.07, 0.56 * open), 16), INK);
      if (open > 0.5) brush.shape(oval(front, x - 0.13 + dx * 0.4, y + 0.2 + dy * 0.3, 0.16, 0.18, 10), '#fff');
    }
  }
  const [x, y] = [dx * 0.7, -0.5 + dy * 0.4];
  if (mouth === 'open') brush.shape(oval(front, x, y + 0.14, 0.58, 0.72, 16, -Math.PI, 0), INK);
  else if (mouth === 'round') brush.shape(oval(front, x, y - 0.12, 0.25, 0.32, 14), INK);
  else if (mouth === 'flat') brush.line([front(x - 0.4, y - 0.12), front(x - 0.1, y), front(x + 0.14, y - 0.18), front(x + 0.42, y - 0.06)], INK, 0.22 * unit);
  else brush.line(oval(front, x, y + 0.14, 0.52, 0.42, 14, -Math.PI * 0.92, -Math.PI * 0.08), INK, 0.24 * unit);
}

/** The number that the station wants hangs beside its head. `flip` goes from 0 to 1 while the number changes. */
export function drawBoard(brush: Brush, number: number, flip: number): void {
  const [x, y, z] = BOARD;
  brush.mesh(ARM, (dx, dy, dz) => [x - 1.7 + dx, y + 2.5 + dy, z - 0.4 + dz], DARK);
  const radius = 2.05 * (1 + 0.16 * Math.sin(clamp(flip) * Math.PI));
  if (number) drawPlate(brush, BOARD, radius, String(number), toneOf(number));
  else drawPlate(brush, BOARD, radius, '');
}

const FLOOR = roundBox([9.5, 0.7, 5.2], [0.3, 0.25, 0.3], 2);
const LINTEL = roundBox([9.5, 2.7, 0.7], [0.3, 0.3, 0.2], 2);
const POST = roundBox([0.55, 4.6, 0.7], [0.15, 0.15, 0.15], 1);
const ROOF_BOX = roundBox([10.2, 0.8, 6.4], [0.4, 0.35, 0.5], 2);
const bayX = (i: number): number => SHED.x + (i - 1) * SHED.bay;

/** The middle of the parcels in one place of the shed. */
export const bayPlace = (i: number): Vec3 => [bayX(i), 2.4, SHED.z + 1.2];

/** The shed: an open front with three places, and the key of a search above each of them. */
export function drawShed(brush: Brush, bays: readonly (Bay | null)[]): void {
  const { x, z, bay } = SHED;
  const { night } = brush.light;
  const [half, back] = [bay * 1.5, z - 2.2];
  brush.mesh(FLOOR, (dx, y, dz) => [x + dx, y + 0.45, z + dz], WOOD);
  brush.shape([[x - half, 0.8, back], [x + half, 0.8, back], [x + half, 5.6, back], [x - half, 5.6, back]], brush.tint(WOOD_INSIDE, 0, 0, 0.8));
  bays.forEach((entry, i) => {
    if (!entry) return;
    if (entry.glow > 0) {
      const spot: Plane = (dx, y) => [bayX(i) + dx, y, back + 0.05];
      brush.shape(roundRect(spot, -bay / 2 + 0.2, 0.9, bay / 2 - 0.2, 5.4, 0.3), `rgba(255,214,110,${0.85 * entry.glow})`);
    }
    for (const [left, up] of [[-0.66, 1.55], [0.66, 1.55], [0, 2.85]]) {
      drawParcel(brush, (dx, y, dz) => [bayX(i) + left + dx, up + y, z + dz], toneOf(entry.n), 0.62);
    }
  });
  for (let i = 0; i <= 3; i++) brush.mesh(POST, (dx, y, dz) => [x - half + i * bay + dx, y + 3, z + 2.1 + dz], WOOD);
  brush.mesh(LINTEL, (dx, y, dz) => [x + dx, y + 6.6, z + 2.1 + dz], WOOD);
  bays.forEach((entry, i) => {
    const plate: Plane = (dx, y) => [bayX(i) + dx, 6.6 + y, z + 2.48];
    const outline = roundRect(plate, -1.32, -1.12, 1.32, 1.12, 0.25);
    if (!entry) {
      brush.shape(outline, css(brush.light.tint(WOOD_INSIDE, 0, 0, 1), 0.35));
      return;
    }
    brush.shape(outline, entry.glow > 0.3 ? '#ffe39a' : css(blend(CREAM, CREAM_NIGHT, night)));
    const [word, locale] = entry.label.split('·');
    brush.text(plate, 0, 0.46, Math.min(1.1, 4.8 / word.length), word, INK);
    brush.text(plate, 0, -0.56, 0.92, locale, '#5d4a6b');
  });
  brush.mesh(ROOF_BOX, (dx, y, dz) => [x + dx, y + 8.3, z + dz], SHED_ROOF);
}

/** The corners that throw the shadows. */
export const TOWER_CORNERS: readonly Vec3[] =
  [[-4.2, 0, -2.6], [1.8, 0, -2.6], [1.8, 0, 2.6], [-4.2, 0, 2.6], [-5.2, 9, -2], [2.8, 9, -2], [2.8, 9, 2], [-5.2, 9, 2], [-1.2, 15.5, 0]];
export const SHED_CORNERS: readonly Vec3[] =
  [[4, 0, -3], [13.4, 0, -3], [13.4, 0, 2.4], [4, 0, 2.4], [3.7, 8, -3.4], [13.7, 8, -3.4], [13.7, 8, 2.6], [3.7, 8, 2.6]];
