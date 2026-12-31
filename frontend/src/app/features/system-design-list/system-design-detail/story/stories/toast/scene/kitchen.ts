import { Brush } from '../../../engine/brush';
import { WHITE, blend, colorAt, css, hex, ramp } from '../../../engine/colors';
import { Vec3, clamp, keyframe } from '../../../engine/math';
import { WALL_Z } from '../../../engine/room';
import { Plane, lathe, outlineOf, oval, pointAlong, roundBox, roundRect, smoothLine } from '../../../engine/shapes';
import { drawSlice } from './bread';
import { SceneLayout } from './layout';
import { Slice } from './poses';

const WALL = ramp([0, '#ffcdb6'], [1.4, '#ffdfb8'], [3.4, '#ffeac2'], [5, '#ffd89c'], [6.34, '#f59c6c'], [6.7, '#74457a'], [7.5, '#2b2358'], [10.2, '#1b1842'], [11.7, '#1b1842'], [12.1, '#ffcdb6']);
const WINDOW_LIGHT = ramp([0, '#ffb36b'], [3.4, '#fff3c4'], [6.1, '#ff8a3c'], [6.8, '#b45a8c'], [7.6, '#7f8cff']);
const WALL_SHADE = hex('#3c143c');
const WOOD = hex('#e0a468');
const WOOD_LINE = hex('#783c14');
const WOOD_FRONT = hex('#c98a50');
const LINEN = hex('#fffaf0');
const CHECK = hex('#1f9e94');
const CORD = hex('#4a3355');
const DARK = hex('#4a3b52');
const BRASS = hex('#f7b733');
const RACK_WOOD = hex('#d08a4c');
const WIRE = hex('#e9edf5');
const CLAY = hex('#e8694f');
const EARTH = hex('#5a3426');
const LEAF = hex('#3fa06a');
const LEAF_LIGHT = hex('#ffffa0');

const RACK_BLOCK = roundBox([8.6, 1.6, 6.2], [0.5, 0.4, 0.6], 2);
const BELL_FOOT = lathe([[3.3, 0], [3.35, 0.5], [3, 0.75]], 32);
const BELL_DOME = lathe(Array.from({ length: 13 }, (_, i) => {
  const angle = ((i / 12) * Math.PI) / 2;
  return [2.8 * Math.cos(angle) + 0.01, 0.75 + 2.9 * Math.sin(angle)] as const;
}), 36);
const BELL_KNOB = lathe([[0.42, 3.5], [0.5, 3.9], [0.42, 4.25], [0.02, 4.35]], 14);
const POT = lathe([[1.9, 0], [2.5, 3.4], [2.8, 3.4], [2.85, 4.3], [2.6, 4.3]]);
const LEAVES: readonly (readonly [angle: number, length: number, bend: number])[] =
  [[-0.9, 8, -1], [0.95, 7.6, 1.2], [-0.45, 10, -0.6], [0.5, 10.4, 0.6], [0.02, 11.6, 0]];

/** The shelf is this thick, and the cloth hangs over its front edge down to `CLOTH.end`. */
const SHELF_THICKNESS = 2.2;
const CLOTH = { left: -18, right: 18, back: -9.4, end: -6.4, check: 1.5 };

/** The wall, the shelf and the small things around the toaster. */
export class Kitchen {
  /** The kitchen moves away as a whole when the toaster comes apart. */
  offset: Vec3 = [0, 0, 0];

  constructor(private readonly layout: SceneLayout) {}

  place(x: number, y: number, z: number): Vec3 {
    return [x + this.offset[0], y + this.offset[1], z + this.offset[2]];
  }

  /** The four corners of the window, clockwise from the lower left one. */
  windowCorners(): Vec3[] {
    const { left, right, bottom, top } = this.layout.window;
    return [this.place(left, bottom, WALL_Z), this.place(right, bottom, WALL_Z), this.place(right, top, WALL_Z), this.place(left, top, WALL_Z)];
  }

  /** `view` draws what the window looks out on. */
  drawWall(brush: Brush, time: number, view: () => void): void {
    const { ctx, camera, light } = brush;
    const { width, height, shelf, window } = this.layout;
    const wall = colorAt(time, WALL);
    ctx.fillStyle = css(wall);
    ctx.fillRect(0, 0, width, height);
    const middle = camera.project(this.place((window.left + window.right) / 2, (window.bottom + window.top) / 2, WALL_Z));
    const halo = ctx.createRadialGradient(middle[0], middle[1], 60, middle[0], middle[1], width * 0.62);
    halo.addColorStop(0, css(blend(wall, WHITE, 0.3 - 0.22 * light.night), 0.9));
    halo.addColorStop(1, css(wall, 0.01));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    const underShelf = camera.clip([
      this.place(shelf.left, -1, WALL_Z), this.place(shelf.right, -1, WALL_Z),
      this.place(shelf.right - 3, -9, WALL_Z), this.place(shelf.left + 3, -9, WALL_Z),
    ]).map((point) => camera.project(point));
    if (underShelf.length > 2) {
      const heights = underShelf.map((point) => point[1]);
      const shade = ctx.createLinearGradient(0, Math.min(...heights), 0, Math.max(...heights));
      shade.addColorStop(0, css(blend(wall, WALL_SHADE, 0.42), 0.8));
      shade.addColorStop(1, css(wall, 0.01));
      brush.trace(underShelf);
      ctx.fillStyle = shade;
      ctx.fill();
    }
    const glass = roundRect((x, y) => this.place(x, y, WALL_Z), window.left, window.bottom, window.right, window.top, 1.1);
    brush.within(camera.clip(glass).map((point) => camera.project(point)), view);
  }

  drawShelf(brush: Brush, time: number): void {
    const { camera, light } = brush;
    const { shelf: { left, right, front }, window } = this.layout;
    const wood = light.tint(WOOD, 0, 1, 0);
    const under = -SHELF_THICKNESS;
    brush.shape(this.shelfTop(), css(wood));
    for (let z = WALL_Z + 4; z < front; z += 5) {
      brush.line([this.place(left, 0, z), this.place(right, 0, z)], css(blend(wood, WOOD_LINE, 0.16)), 1);
    }
    brush.shape(
      [this.place(left, 0, front), this.place(right, 0, front), this.place(right, under, front), this.place(left, under, front)],
      brush.tint(WOOD_FRONT, 0, 0, 1),
    );
    for (const [x, side] of [[right, 1], [left, -1]]) {
      if ((camera.x - x - this.offset[0]) * side <= 0) continue;
      brush.shape(
        [this.place(x, 0, front), this.place(x, 0, WALL_Z), this.place(x, under, WALL_Z), this.place(x, under, front)],
        brush.tint(WOOD_FRONT, side, 0, 0),
      );
    }
    this.drawCloth(brush);

    // The sunlight that comes through the window lies on the shelf.
    const lightY = Math.max(0.2, light.y);
    const fallen = (x: number, y: number) => this.place(x - (light.x * y) / lightY, 0, WALL_Z - (light.z * y) / lightY);
    const strength = keyframe(time, [[0, 0.34], [3.4, 0.3], [6.1, 0.42], [6.9, 0.08], [7.6, 0.14]]);
    this.onShelf(brush, () => brush.shape(
      [fallen(window.left, window.bottom), fallen(window.right, window.bottom), fallen(window.right, window.top), fallen(window.left, window.top)],
      css(colorAt(time, WINDOW_LIGHT), strength),
    ));
  }

  /** The shadow of a thing on the shelf, from the points at its corners. */
  drawShadow(brush: Brush, points: readonly Vec3[], strength: number): void {
    const { camera, light, ctx } = brush;
    const lightY = Math.max(0.26, light.y);
    const outline = outlineOf(points.map(([x, y, z]) => camera.project(
      this.place(x - (light.x * y) / lightY, 0, clamp(z - (light.z * y) / lightY, -40, 60)),
    )));
    this.onShelf(brush, () => {
      brush.trace(outline);
      ctx.fillStyle = `rgba(48,16,60,${strength})`;
      ctx.fill();
    });
  }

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

  drawPlant(brush: Brush, x: number, z: number): void {
    const place = (dx: number, y: number, dz: number) => this.place(x + dx, y, z + dz);
    brush.mesh(POT, place, CLAY);
    brush.shape(oval((dx, dz) => place(dx, 4.1, dz), 0, 0, 2.62, 2.62, 24), brush.tint(EARTH, 0, 1, 0));
    LEAVES.forEach(([angle, length, bend], i) => {
      const edge = (side: 1 | -1) => Array.from({ length: 9 }, (_, step): Vec3 => {
        const share = step / 8;
        const half = 1.15 * Math.sin(Math.PI * share) ** 0.8 * side;
        return place(
          Math.sin(angle) * length * share + bend * share * share + half * Math.cos(angle),
          4.2 + Math.cos(angle) * length * share - half * Math.sin(angle),
          i * 0.1,
        );
      });
      brush.shape([...edge(-1), ...edge(1).reverse()], brush.tint(blend(LEAF, LEAF_LIGHT, i * 0.06), 0, 0.3, 0.9));
    });
  }

  private drawCloth(brush: Brush): void {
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

  private shelfTop(): Vec3[] {
    const { left, right, front } = this.layout.shelf;
    return [this.place(left, 0, WALL_Z), this.place(right, 0, WALL_Z), this.place(right, 0, front), this.place(left, 0, front)];
  }

  private onShelf(brush: Brush, draw: () => void): void {
    brush.within(this.shelfTop().map((point) => brush.camera.project(point)), draw);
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
