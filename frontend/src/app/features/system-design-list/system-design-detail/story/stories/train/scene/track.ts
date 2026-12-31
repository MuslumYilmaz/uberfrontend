import { Brush } from '../../../engine/brush';
import { hex } from '../../../engine/colors';
import { Point, Vec3, clamp } from '../../../engine/math';
import { Mesh, Plane, lathe, oval, roundBox } from '../../../engine/shapes';

/** The track in the room: a front line, a back line, and a half circle on the left that joins them. */
export const FRONT_Z = 8.5;
export const BACK_Z = -5.5;
const CURVE_X = -14;
/** The two mouths of the tunnel. */
export const PORTAL_X = 14;
const RADIUS = (FRONT_Z - BACK_Z) / 2;
const MIDDLE_Z = (FRONT_Z + BACK_Z) / 2;
const CURVE = Math.PI * RADIUS;
/** Where the points lead a train that may not stop. */
const SIDING_END = -30.5;

/** Places on the way back, for the middle of an engine. 0 is where the points are. */
export const HIDDEN = CURVE_X - PORTAL_X - 4;
export const AT_POINTS = -3;
export const AT_PLATFORM = CURVE + 9;
export const AT_SIDING_END = 11.6;
/** On the way out: here the whole train is in the tunnel. */
export const OUT_END = CURVE + PORTAL_X - CURVE_X + 13.2;

/** Where the points send a train that comes out of the tunnel. */
export type Way = 'platform' | 'away';

/** The place on the shelf, x and z, for a length along the track. */
export const WAYS: Readonly<Record<Way, (length: number) => Point>> = {
  away: (s) => [CURVE_X - s, BACK_Z],
  platform: (s) => {
    if (s <= 0) return [CURVE_X - s, BACK_Z];
    if (s >= CURVE) return [CURVE_X + s - CURVE, FRONT_Z];
    const angle = s / RADIUS;
    return [CURVE_X - RADIUS * Math.sin(angle), MIDDLE_Z - RADIUS * Math.cos(angle)];
  },
};

const TOP = 0.55;
const HALF = 1.95;
const WOOD = hex('#f0d3a2');
const WOOD_SIDE = hex('#c99c62');
const GROOVE = hex('#b98a52');
const GREEN = hex('#2f9e6e');
const RED = hex('#e2503f');
const WHITE = hex('#fff8ee');
const DARK = hex('#4a3b52');
const STONE = hex('#cfc4d4');
const STONE_DARK = hex('#a99bb5');
const HILL = hex('#6fb673');
const TREE = [hex('#3c8f62'), hex('#4fa56c'), hex('#2f7d58')];
const TRUNK = hex('#7a4a34');

const BUFFER = roundBox([1, 2.4, 4.4], [0.3, 0.3, 0.3], 2);

/** The half circle, `offset` away from the middle of the track. */
const curve = (offset: number, y: number): Vec3[] => Array.from({ length: 29 }, (_, i) => {
  const angle = (Math.PI * i) / 28;
  return [CURVE_X - (RADIUS + offset) * Math.sin(angle), y, MIDDLE_Z - (RADIUS + offset) * Math.cos(angle)];
});
const straight = (z: number, from: number, to: number, y: number): Vec3[] =>
  [[from, y, z - HALF], [to, y, z - HALF], [to, y, z + HALF], [from, y, z + HALF]];

/** `branch` is where the points lead. */
export function drawTrack(brush: Brush, unit: number, branch: Way | null): void {
  for (const [y, paint] of [[0.02, brush.tint(WOOD_SIDE, 0, 0.3, 0.9)], [TOP, brush.tint(WOOD, 0, 1, 0)]] as const) {
    brush.shape(straight(BACK_Z, SIDING_END, CURVE_X, y), paint);
    brush.shape([...curve(HALF, y), ...curve(-HALF, y).reverse()], paint);
    brush.shape(straight(BACK_Z, CURVE_X, PORTAL_X + 2, y), paint);
    brush.shape(straight(FRONT_Z, CURVE_X, PORTAL_X + 2, y), paint);
  }
  const edge = FRONT_Z + HALF;
  brush.shape([[CURVE_X, 0.02, edge], [PORTAL_X, 0.02, edge], [PORTAL_X, TOP, edge], [CURVE_X, TOP, edge]], brush.tint(WOOD_SIDE, 0, 0, 1));

  const groove = brush.tint(GROOVE, 0, 1, 0);
  for (const offset of [-1.05, 1.05]) {
    const width = 0.42 * unit;
    brush.line(curve(offset, TOP), groove, width);
    brush.line([[SIDING_END + 0.6, TOP, BACK_Z + offset], [PORTAL_X, TOP, BACK_Z + offset]], groove, width);
    brush.line([[CURVE_X, TOP, FRONT_Z + offset], [PORTAL_X, TOP, FRONT_Z + offset]], groove, width);
  }
  // Where two pieces of the track meet.
  for (const x of [-22, CURVE_X, -4.7, 4.6]) {
    for (const z of x < CURVE_X ? [BACK_Z] : [BACK_Z, FRONT_Z]) brush.line([[x, TOP, z - HALF], [x, TOP, z + HALF]], groove, 0.16 * unit);
  }
  drawBuffer(brush);
  if (branch) drawArrows(brush, branch, unit);
}

/** Arrows on the wood show where the next train goes. */
function drawArrows(brush: Brush, branch: Way, unit: number): void {
  const way = WAYS[branch];
  const paint = brush.tint(branch === 'away' ? RED : GREEN, 0, 1, 0);
  for (const s of [1.6, 4.2, 6.8]) {
    const [x, z] = way(s);
    const [nextX, nextZ] = way(s + 0.1);
    const length = Math.hypot(nextX - x, nextZ - z);
    const [dx, dz] = [(nextX - x) / length, (nextZ - z) / length];
    const at = (along: number, across: number): Vec3 => [x + along * dx - across * dz, TOP + 0.03, z + along * dz + across * dx];
    brush.line([at(-0.5, -0.8), at(0.5, 0), at(-0.5, 0.8)], paint, 0.5 * unit);
  }
}

function drawBuffer(brush: Brush): void {
  const place = (x: number, y: number, z: number): Vec3 => [SIDING_END + 0.3 + x, 1.5 + y, BACK_Z + z];
  brush.mesh(BUFFER, place, RED);
  if (brush.camera.x > SIDING_END + 1) {
    brush.shape(oval((z, y) => place(0.52, y, z), 0, 0, 0.7, 0.7), brush.tint(WHITE, 1, 0, 0));
  }
}

const HILL_MIDDLE: Point = [24.8, 1.5];
const HILL_SIZE: Vec3 = [10.8, 12.4, 11.4];
const HILL_MESH = lathe([[1, 0], [0.99, 0.12], [0.95, 0.32], [0.86, 0.53], [0.72, 0.72], [0.52, 0.87], [0.28, 0.97], [0.01, 1]], 38);
const CONE = lathe([[1.5, 0], [0.02, 3.4]], 12);
const STEM = lathe([[0.32, 0], [0.32, 1.2]], 8);
const TREES: readonly (readonly [x: number, z: number, size: number])[] =
  [[22.4, -5.6, 1.1], [27.4, -3.4, 1.25], [19.8, 2.2, 1], [24.8, 3, 1.35], [28.8, 6, 1.05], [21, 7.2, 0.9]];

function hillTop(x: number, z: number): number {
  const away = Math.hypot((x - HILL_MIDDLE[0]) / HILL_SIZE[0], (z - HILL_MIDDLE[1]) / HILL_SIZE[2]);
  return away >= 1 ? 0 : HILL_SIZE[1] * Math.sqrt(1 - away ** 2.2);
}

/** The hill over the tunnel: nobody sees how long a train takes in there. */
export function drawHill(brush: Brush): void {
  brush.mesh(HILL_MESH, (x, y, z) => [HILL_MIDDLE[0] + x * HILL_SIZE[0], y * HILL_SIZE[1], HILL_MIDDLE[1] + z * HILL_SIZE[2]], HILL);
  TREES.forEach(([x, z, size], i) => {
    const y = hillTop(x, z) - 0.4;
    brush.mesh(STEM, (dx, dy, dz) => [x + dx * size, y + dy * size, z + dz * size], TRUNK);
    for (const [up, wide] of [[0.9, 1], [2.3, 0.78]]) {
      brush.mesh(CONE, (dx, dy, dz) => [x + dx * size * wide, y + (up + dy * wide) * size, z + dz * size * wide], TREE[i % TREE.length]);
    }
  });
}
export const HILL_CORNERS: readonly Vec3[] =
  [[15, 2, -7], [34, 2, -7], [34, 2, 11], [15, 2, 11], [20, 11, -2], [29, 11, -2], [29, 11, 5], [20, 11, 5]];

const PORTAL = roundBox([4.4, 8.6, 7.2], [0.5, 1.6, 1.6], 3);

/** One mouth of the tunnel. It faces to the left. */
export function drawPortal(brush: Brush, z: number): void {
  brush.mesh(PORTAL, (x, y, dz) => [PORTAL_X + 2.2 + x, 4.1 + y, z + dz], STONE);
  if (brush.camera.x > PORTAL_X) return;
  const face: Plane = (dz, y) => [PORTAL_X - 0.02, y, z + dz];
  const mouth = (grow: number): Vec3[] => [
    face(-2.35 - grow, 0.1), ...oval(face, 0, 4.4, 2.35 + grow, 2.6 + grow, 18, Math.PI, 0), face(2.35 + grow, 0.1),
  ];
  brush.shape(mouth(0.5), brush.tint(STONE_DARK, -1, 0, 0));
  brush.shape(mouth(0), brush.tint(DARK, -1, 0, 0));
  const front = PORTAL_X - 0.03;
  brush.shape([[front, TOP, z - 1.9], [front, TOP, z + 1.9], [front, 0.1, z + 1.9], [front, 0.1, z - 1.9]], brush.tint(WOOD_SIDE, -1, 0, 0));
}

const POLE = lathe([[0.28, 0], [0.28, 6.4]], 8);
const FOOT = lathe([[1.1, 0], [1.1, 0.4], [0.5, 0.7]], 14);
const LAMP_BOX: Mesh = roundBox([2.5, 4.4, 1.3], [0.7, 0.7, 0.4], 2);
/** Where the signal stands, x and z. */
export const SIGNAL: Point = [10.6, 12];

/** `red` and `green` go from 0 to 1. */
export function drawSignal(brush: Brush, red: number, green: number, unit: number): void {
  const [x, z] = SIGNAL;
  brush.mesh(FOOT, (dx, y, dz) => [x + dx, y + 0.1, z + dz], DARK);
  brush.mesh(POLE, (dx, y, dz) => [x + dx, y, z + dz], WHITE);
  brush.mesh(LAMP_BOX, (dx, y, dz) => [x + dx, y + 7.8, z + dz], DARK);
  const front: Plane = (dx, y) => [x + dx, 7.8 + y, z + 0.67];
  drawLamp(brush, front, 1.02, '255,92,78', red, unit);
  drawLamp(brush, front, -1.02, '84,222,146', green, unit);
}

function drawLamp(brush: Brush, plane: Plane, y: number, color: string, strength: number, unit: number): void {
  const { ctx, camera } = brush;
  brush.shape(oval(plane, 0, y, 0.8, 0.8, 18), `rgba(${color},${0.22 + 0.78 * strength})`);
  if (strength < 0.05) return;
  const [middleX, middleY] = camera.project(plane(0, y));
  const radius = 3 * unit;
  const glow = ctx.createRadialGradient(middleX, middleY, 1, middleX, middleY, radius);
  glow.addColorStop(0, `rgba(${color},${0.7 * strength})`);
  glow.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(middleX - radius, middleY - radius, radius * 2, radius * 2);
}

/** Smoke that comes out of the back mouth of the tunnel without a train. `share` goes from 0 to 1. */
export function drawPuff(brush: Brush, share: number, unit: number): void {
  const { ctx, camera } = brush;
  for (let i = 0; i < 6; i++) {
    const age = clamp(share * 1.5 - i * 0.09);
    if (age <= 0 || age >= 1) continue;
    const [x, y] = camera.project([PORTAL_X - 1.5 - age * (3 + i * 0.7), 3.4 + age * 4 + (i % 3), BACK_Z + ((i % 2) - 0.5) * 2]);
    ctx.fillStyle = `rgba(210,200,225,${(0.72 * (1 - age)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, (0.8 + age * 1.9) * unit, 0, 7);
    ctx.fill();
  }
}
