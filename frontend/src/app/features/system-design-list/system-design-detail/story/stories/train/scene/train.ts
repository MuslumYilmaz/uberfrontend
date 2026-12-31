import { Brush } from '../../../engine/brush';
import { Camera } from '../../../engine/camera';
import { Rgb, WHITE, blend, css, hex } from '../../../engine/colors';
import { Vec3, clamp } from '../../../engine/math';
import { Mesh, Place, Plane, lathe, oval, roundBox, roundRect } from '../../../engine/shapes';
import { AT_PLATFORM, PORTAL_X, WAYS, Way } from './track';

/** One train as the picture shows it. */
export interface TrainView {
  /** The number on its plate; null until the station has given it one. */
  readonly n: number | null;
  readonly tone: string;
  /** The key of the search, on the side of the wagon. */
  readonly word: string;
  /** Which of its three parcels are still on the wagon. */
  readonly parcels: readonly boolean[];
  readonly way: Way;
  /** How far along the way the middle of the engine is. */
  readonly s: number;
  /** How high the train is above the track. */
  readonly lift: number;
  readonly steam: number;
}

/** Where a car stands, and the direction it looks in. */
interface Pose {
  readonly x: number;
  readonly z: number;
  readonly dx: number;
  readonly dz: number;
}

export interface Car extends TrainView {
  readonly kind: 'engine' | 'wagon';
  readonly pose: Pose;
  readonly place: Place;
}

const DARK = hex('#4a3b52');
const CREAM = hex('#fff5e6');
const CREAM_NIGHT = hex('#e4daf6');
const BRASS = hex('#f7b733');
const PANE = hex('#bfe6f5');
const RED = hex('#e2503f');
const TIRE = hex('#2f2438');
const WHEEL = hex('#e9e2ee');
const NO_NUMBER = '#8d8298';
const INK = '#2a1830';

const CHASSIS = roundBox([7.2, 1, 2.7], [0.4, 0.35, 0.4], 2);
const BOILER = lathe([[0.02, -2.4], [1.42, -2.4], [1.5, -2.2], [1.5, 1.8], [1.36, 2.15], [0.9, 2.3], [0.02, 2.34]], 20);
const CAB = roundBox([2.9, 3.8, 3.1], [0.5, 0.5, 0.5], 2);
const ROOF = roundBox([3.6, 0.6, 3.8], [0.5, 0.28, 0.5], 2);
const CHIMNEY = lathe([[0.48, 0], [0.44, 1.1], [0.78, 1.7], [0.78, 2], [0.02, 2.02]], 14);
const DOME = lathe([[0.62, 0], [0.62, 0.4], [0.45, 0.75], [0.02, 0.88]], 12);
const BUMPER = roundBox([0.5, 0.8, 3], [0.2, 0.3, 0.4], 2);
const STICK = lathe([[0.16, 0], [0.16, 1.5]], 6);
const BED = roundBox([8.4, 1.3, 3], [0.35, 0.4, 0.4], 2);
const PARCEL = roundBox([2.1, 2, 2.1], [0.32, 0.32, 0.32], 2);
const HOOK = roundBox([1.6, 0.4, 0.5], [0.15, 0.15, 0.15], 1);

/** The wheels stand in the grooves. */
const RAIL = 0.5;
/** From the middle of the engine to the middle of its wagon. */
const WAGON = 8.6;
const PARCEL_X = [-2.6, 0, 2.6];
/** A wheel turns by this angle for each unit of the way. */
const ROLL = -0.95;

function poseOf(way: Way, s: number, half: number): Pose {
  const [backX, backZ] = WAYS[way](s - half);
  const [frontX, frontZ] = WAYS[way](s + half);
  const length = Math.hypot(frontX - backX, frontZ - backZ);
  return { x: (frontX + backX) / 2, z: (frontZ + backZ) / 2, dx: (frontX - backX) / length, dz: (frontZ - backZ) / length };
}

/** What is already in the tunnel is pressed flat onto its mouth, so the rest looks cut off. */
const placeOf = ({ x, z, dx, dz }: Pose, lift: number): Place => (along, y, across) =>
  [Math.min(PORTAL_X, x + along * dx - across * dz), y + RAIL + lift, z + along * dz + across * dx];

/** Is a flat side turned to the eye? */
function seen(camera: Camera, plane: Plane): boolean {
  const [o, right, up] = [camera.project(plane(0, 0)), camera.project(plane(1, 0)), camera.project(plane(0, 1))];
  return (right[0] - o[0]) * (up[1] - o[1]) - (right[1] - o[1]) * (up[0] - o[0]) < -0.5;
}

/** The two long sides of a car. */
const sidesOf = (place: Place, half: number): readonly [Plane, Plane] => [(x, y) => place(x, y, half), (x, y) => place(-x, y, -half)];

/** The cars of a train. Each has a place of its own, so the scene can draw everything from the back to the front. */
export function carsOf(train: TrainView): Car[] {
  const { way, s, lift } = train;
  const engine = poseOf(way, s, 2.2);
  const wagon = poseOf(way, s - WAGON, 2.6);
  const cars: Car[] = [];
  if (wagon.x - 4.3 <= PORTAL_X) cars.push({ ...train, kind: 'wagon', pose: wagon, place: placeOf(wagon, lift) });
  if (engine.x - 3.8 <= PORTAL_X) cars.push({ ...train, kind: 'engine', pose: engine, place: placeOf(engine, lift) });
  return cars;
}

/** The three parcels of a wagon that stands at the platform. */
export const PLATFORM_PARCELS: readonly Vec3[] = (() => {
  const place = placeOf(poseOf('platform', AT_PLATFORM - WAGON, 2.6), 0);
  return PARCEL_X.map((x) => place(x, 3.1, 0));
})();

/** The corners that throw the shadow of a car. */
export function carCorners({ kind, place }: Car): Vec3[] {
  const [half, high] = kind === 'engine' ? [3.8, 5] : [4.2, 1.6];
  return [[-half, 0], [half, 0], [half, 1.8], [-half, 1.8], [-half * 0.8, high], [0, high]]
    .flatMap(([x, y]) => [place(x, y, 1.6), place(x, y, -1.6)]);
}

/** A round plate with a number, on trains and at the station. It always looks to the front of the room. */
export function drawPlate(brush: Brush, [x, y, z]: Vec3, radius: number, text: string, tone: string = NO_NUMBER): void {
  const front: Plane = (dx, dy) => [x + dx, y + dy, z];
  const back: Plane = (dx, dy) => [x + dx, y + dy, z - 0.35];
  brush.shape(oval(back, 0, 0, radius * 1.12, radius * 1.12, 28), brush.tint(DARK, 0, 0.2, 0.9));
  brush.shape(oval(front, 0, 0, radius * 1.1, radius * 1.1, 28), brush.tint(WHITE, 0, 0.1, 0.95));
  brush.shape(oval(front, 0, 0, radius * 0.92, radius * 0.92, 28), tone);
  if (text) brush.text(front, 0, -0.04, radius * 1.28, text, '#fff');
}

export function drawCar(brush: Brush, car: Car, seconds: number, unit: number): void {
  if (car.kind === 'wagon') {
    drawWagon(brush, car, unit);
    return;
  }
  drawEngine(brush, car, unit);
  drawSteam(brush, car, seconds, unit);
}

function drawEngine(brush: Brush, { place, tone, n, s }: Car, unit: number): void {
  const { camera, light: { night } } = brush;
  const color = hex(tone);
  const parts: readonly (readonly [mesh: Mesh, at: Place, color: Rgb, shine: number, middle: Vec3])[] = [
    [CHASSIS, (x, y, z) => place(x, y + 1.1, z), DARK, 0, [0, 0.8, 0]],
    [BUMPER, (x, y, z) => place(x + 3.7, y + 1.1, z), RED, 0, [3.9, 1, 0]],
    [BOILER, (x, y, z) => place(y + 0.9, 2.95 - x, z), color, 1, [1.2, 3, 0]],
    [CAB, (x, y, z) => place(x - 2, y + 3.4, z), color, 1, [-2, 3.2, 0]],
    [CHIMNEY, (x, y, z) => place(x + 2.2, y + 4.2, z), DARK, 0, [2.2, 5.4, 0]],
    [DOME, (x, y, z) => place(x + 0.5, y + 4.3, z), BRASS, 1, [0.5, 5, 0]],
    [ROOF, (x, y, z) => place(x - 2, y + 5.5, z), blend(color, WHITE, 0.62), 0, [-2, 6.2, 0]],
  ];
  const far = new Map(parts.map((part) => [part, camera.depth(place(...part[4]))]));
  for (const [mesh, at, paint, shine] of [...parts].sort((a, b) => far.get(b)! - far.get(a)!)) brush.mesh(mesh, at, paint, shine);

  sidesOf(place, 1.58).forEach((side, i) => {
    if (!seen(camera, side)) return;
    drawWheels(brush, side, [-2.4, 0, 2.4], 1.02, s * ROLL, unit);
    const middle = i ? 2 : -2;
    brush.shape(roundRect(side, middle - 0.85, 3.6, middle + 0.85, 4.9, 0.3), night > 0.5 ? '#ffe39a' : brush.tint(PANE, 0, 0.3, 0.9));
  });

  if (night > 0.02) drawBeam(brush, place(3.8, 3, 0), night, unit);
  const front: Plane = (across, y) => place(3.26, y, -across);
  if (seen(camera, front)) brush.shape(oval(front, 0, 3, 0.6, 0.6, 14), '#fff6cf');

  const top = place(-2, 5.9, 0);
  if (top[0] < PORTAL_X - 0.4) {
    brush.mesh(STICK, (x, y, z) => place(x - 2, y + 5.7, z), CREAM);
    drawPlate(brush, [top[0], top[1] + 3, top[2] + 0.3], 1.85, n === null ? '' : String(n), tone);
  }
}

/** The lamp in front of the engine lights its way at night. */
function drawBeam({ ctx, camera }: Brush, lamp: Vec3, night: number, unit: number): void {
  const [x, y] = camera.project(lamp);
  const radius = 4.2 * unit;
  const glow = ctx.createRadialGradient(x, y, 1, x, y, radius);
  glow.addColorStop(0, `rgba(255,238,170,${0.75 * night})`);
  glow.addColorStop(1, 'rgba(255,226,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawWheels(brush: Brush, side: Plane, xs: readonly number[], radius: number, turn: number, unit: number): void {
  for (const x of xs) {
    brush.shape(oval(side, x, radius, radius, radius, 18), brush.tint(TIRE, 0, 0.2, 0.9));
    brush.shape(oval(side, x, radius, radius * 0.68, radius * 0.68, 16), brush.tint(WHEEL, 0, 0.2, 0.9));
    for (const angle of [turn, turn + Math.PI / 2]) {
      const [dx, dy] = [Math.cos(angle) * radius * 0.6, Math.sin(angle) * radius * 0.6];
      brush.line([side(x - dx, radius - dy), side(x + dx, radius + dy)], INK, 0.16 * unit);
    }
    brush.shape(oval(side, x, radius, radius * 0.22, radius * 0.22, 10), INK);
  }
}

function drawWagon(brush: Brush, { place, tone, parcels, word, s }: Car, unit: number): void {
  const { camera, light: { night } } = brush;
  brush.mesh(HOOK, (x, y, z) => place(x + 4.6, y + 1, z), DARK);
  brush.mesh(BED, (x, y, z) => place(x, y + 1.45, z), blend(hex(tone), CREAM, 0.72));
  const far = (x: number) => camera.depth(place(x, 3, 0));
  for (const middle of PARCEL_X.filter((_, i) => parcels[i]).sort((a, b) => far(b) - far(a))) {
    drawParcel(brush, (x, y, z) => place(x + middle, y + 3.1, z), tone);
  }
  for (const side of sidesOf(place, 1.53)) {
    if (!seen(camera, side)) continue;
    if (word) {
      const half = 0.5 + word.length * 0.3;
      brush.shape(roundRect(side, -half, 0.98, half, 2.24, 0.3), css(blend(CREAM, CREAM_NIGHT, night)));
      brush.text(side, 0, 1.6, 1.08, word.replace('·', ' '), INK);
    }
    drawWheels(brush, side, [-2.8, 2.8], 0.72, s * ROLL, unit);
  }
}

export function drawParcel(brush: Brush, place: Place, tone: string, size = 1): void {
  const at: Place = (x, y, z) => place(x * size, y * size, z * size);
  brush.mesh(PARCEL, at, blend(hex(tone), WHITE, 0.18));
  const tape = css(brush.light.tint(CREAM, 0, 0.6, 0.6), 0.85);
  brush.shape([at(-0.22, 1.01, -1), at(0.22, 1.01, -1), at(0.22, 1.01, 1), at(-0.22, 1.01, 1)], tape);
  for (const side of sidesOf(at, 1.06)) {
    if (seen(brush.camera, side)) brush.shape([side(-0.22, -0.9), side(0.22, -0.9), side(0.22, 0.95), side(-0.22, 0.95)], tape);
  }
}

/** Small clouds from the chimney of an engine that moves. */
function drawSteam({ ctx, camera }: Brush, { place, pose, steam }: Car, seconds: number, unit: number): void {
  const [x, y, z] = place(2.2, 6.6, 0);
  if (steam <= 0.02 || x >= PORTAL_X - 0.1) return;
  for (let i = 0; i < 5; i++) {
    const age = (seconds * 0.9 + i / 5) % 1;
    const [cloudX, cloudY] = camera.project([x - pose.dx * age * 4, y + age * 5, z]);
    ctx.fillStyle = `rgba(255,252,246,${(clamp(steam) * 0.7 * (1 - age)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(cloudX, cloudY, (0.5 + age * 1.2) * unit, 0, 7);
    ctx.fill();
  }
}
