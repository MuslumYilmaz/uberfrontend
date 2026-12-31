import { Backdrop } from '../../../engine/backdrop';
import { Brush } from '../../../engine/brush';
import { css, hex } from '../../../engine/colors';
import { Vec3 } from '../../../engine/math';
import { Plane, lathe, oval, pointAlong, roundBox, smoothLine } from '../../../engine/shapes';
import { drawSlice } from './bread';
import { SceneLayout } from './layout';
import { Slice } from './poses';

const LINEN = hex('#fffaf0');
const CHECK = hex('#1f9e94');
const CORD = hex('#4a3355');
const DARK = hex('#4a3b52');
const BRASS = hex('#f7b733');
const RACK_WOOD = hex('#d08a4c');
const WIRE = hex('#e9edf5');

const RACK_BLOCK = roundBox([8.6, 1.6, 6.2], [0.5, 0.4, 0.6], 2);
const BELL_FOOT = lathe([[3.3, 0], [3.35, 0.5], [3, 0.75]], 32);
const BELL_DOME = lathe(Array.from({ length: 13 }, (_, i) => {
  const angle = ((i / 12) * Math.PI) / 2;
  return [2.8 * Math.cos(angle) + 0.01, 0.75 + 2.9 * Math.sin(angle)] as const;
}), 36);
const BELL_KNOB = lathe([[0.42, 3.5], [0.5, 3.9], [0.42, 4.25], [0.02, 4.35]], 14);

/** The cloth hangs over the front edge of the shelf down to `end`. */
const CLOTH = { left: -18, right: 18, back: -9.4, end: -6.4, check: 1.5 };

/** The room of the toaster, and the small things around it. */
export class Kitchen extends Backdrop<SceneLayout> {
  /** From the socket at the window, over the shelf, into the back of the toaster. */
  cord(): Vec3[] {
    const { socket, window, slim } = this.layout;
    const points: Vec3[] = [
      [socket, window.bottom, -11.8], [socket - 0.5, 1.3, -11.4], [socket - (slim ? 3 : 0.8), 0.4, -9.6],
      [Math.min(-17.4, socket - 0.4), 0.4, -7], [-16.4, 0.45, -5], [-14.9, 1.2, -4], [-13.7, 2.3, -3.6],
    ];
    return smoothLine(points.map(([x, y, z]) => this.place(x, y, z)));
  }

  drawCord(brush: Brush, cord: readonly Vec3[], unit: number): void {
    brush.line(cord, brush.tint(CORD, 0, 0.6, 0.7), 0.66 * unit);
    brush.line(cord.map(([x, y, z]): Vec3 => [x, y + 0.13, z]), 'rgba(255,255,255,.22)', 0.17 * unit);
  }

  /** The rack holds the slices that wait. A wire stands in front of each of them. */
  drawRack(brush: Brush, slices: readonly Slice[], unit: number): void {
    const [x, , z] = this.layout.rack;
    brush.mesh(RACK_BLOCK, (dx, dy, dz) => this.place(dx + x - 0.5, dy + 0.8, dz + z), RACK_WOOD);
    const waiting = slices.filter((slice) => slice.inRack).sort((a, b) => a.z - b.z);
    const placeOf = (slice: Slice) => (z + 1.3 - slice.z) / 1.55;
    for (const slice of waiting) if (placeOf(slice) > 2.5) drawSlice(brush, slice);
    for (let wire = 3; wire >= 0; wire--) {
      const plane: Plane = (dx, dy) => this.place(x - (wire - 0.5) * 0.5 + dx, 1.4 + dy, z + 2.1 - wire * 1.55);
      brush.line(oval(plane, 0, 0, 3.15, 3.1, 18, 0, Math.PI), brush.tint(WIRE, 0, 0.5, 0.8), 0.34 * unit);
      if (wire) for (const slice of waiting) if (Math.round(placeOf(slice)) === wire - 1) drawSlice(brush, slice);
    }
  }

  protected override drawCloth(brush: Brush): void {
    const { left, right, back, end, check } = CLOTH;
    const front = this.layout.shelf.front + 0.12;
    const flat = (x0: number, x1: number, z0: number, z1: number, paint: string) =>
      brush.shape([this.place(x0, 0, z0), this.place(x1, 0, z0), this.place(x1, 0, z1), this.place(x0, 0, z1)], paint);
    const hanging = (x0: number, x1: number, y0: number, y1: number, paint: string) =>
      brush.shape([this.place(x0, y0, front), this.place(x1, y0, front), this.place(x1, y1, front), this.place(x0, y1, front)], paint);
    flat(left, right, back, front, brush.tint(LINEN, 0, 1, 0));
    hanging(left, right, 0, end, brush.tint(LINEN, 0, 0, 1));
    const flatCheck = css(brush.light.tint(CHECK, 0, 1, 0), 0.5);
    const hangingCheck = css(brush.light.tint(CHECK, 0, 0, 1), 0.5);
    for (let x = left; x < right - 0.1; x += check * 2) {
      flat(x, x + check, back, front, flatCheck);
      hanging(x, x + check, 0, end, hangingCheck);
    }
    for (let z = back; z < front - 0.1; z += check * 2) flat(left, right, z, Math.min(front, z + check), flatCheck);
    for (let y = -check; y > end; y -= check * 2) hanging(left, right, y, Math.max(end, y - check), hangingCheck);
  }
}

/** The bell says each toast once. `tilt` is in radians. */
export function drawBell(brush: Brush, [x, y, z]: Vec3, tilt: number): void {
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const place = (dx: number, dy: number, dz: number): Vec3 => [x + dx * cos - dy * sin, y + dx * sin + dy * cos, z + dz];
  brush.mesh(BELL_FOOT, place, DARK);
  brush.mesh(BELL_DOME, place, BRASS, 1);
  brush.mesh(BELL_KNOB, place, DARK);
}

/** The arcs on both sides of the bell while it rings. */
export function drawRing(brush: Brush, [x, y, z]: Vec3, strength: number, unit: number): void {
  const plane: Plane = (dx, dy) => [x + dx, y + 2 + dy, z];
  for (const middle of [0, Math.PI]) {
    for (const radius of [4.6, 5.9]) {
      const size = radius + strength * 0.5;
      brush.line(oval(plane, 0, 0, size, size, 10, middle - 0.5, middle + 0.5), `rgba(255,205,90,${(strength * 0.95).toFixed(2)})`, 0.42 * unit);
    }
  }
}

/** A light that runs along a line. Returns its place on the screen. */
export function drawSpark(brush: Brush, line: readonly Vec3[], share: number, color: string, unit: number): readonly [number, number] {
  const { ctx } = brush;
  const { point, piece } = pointAlong(line, share);
  ctx.save();
  ctx.globalAlpha = 0.75;
  brush.line([...line.slice(Math.max(0, piece - 7), piece), point], color, 0.62 * unit);
  ctx.restore();
  const [x, y] = brush.camera.project(point);
  const radius = 2.3 * unit;
  const glow = ctx.createRadialGradient(x, y, 1, x, y, radius);
  glow.addColorStop(0, '#fff');
  glow.addColorStop(0.28, color);
  glow.addColorStop(1, 'rgba(255,190,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 7);
  ctx.fill();
  return [x, y];
}
