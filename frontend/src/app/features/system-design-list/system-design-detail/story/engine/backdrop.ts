import { Brush } from './brush';
import { WHITE, blend, colorAt, css, hex, ramp } from './colors';
import { Vec3, clamp, keyframe } from './math';
import { WALL_Z, WindowRect } from './room';
import { lathe, outlineOf, oval, roundRect } from './shapes';

const WALL = ramp([0, '#ffcdb6'], [1.4, '#ffdfb8'], [3.4, '#ffeac2'], [5, '#ffd89c'], [6.34, '#f59c6c'], [6.7, '#74457a'], [7.5, '#2b2358'], [10.2, '#1b1842'], [11.7, '#1b1842'], [12.1, '#ffcdb6']);
const WINDOW_LIGHT = ramp([0, '#ffb36b'], [3.4, '#fff3c4'], [6.1, '#ff8a3c'], [6.8, '#b45a8c'], [7.6, '#7f8cff']);
const WALL_SHADE = hex('#3c143c');
const WOOD = hex('#e0a468');
const WOOD_LINE = hex('#783c14');
const WOOD_FRONT = hex('#c98a50');
const CLAY = hex('#e8694f');
const EARTH = hex('#5a3426');
const LEAF = hex('#3fa06a');
const LEAF_LIGHT = hex('#ffffa0');

const POT = lathe([[1.9, 0], [2.5, 3.4], [2.8, 3.4], [2.85, 4.3], [2.6, 4.3]]);
const LEAVES: readonly (readonly [angle: number, length: number, bend: number])[] =
  [[-0.9, 8, -1], [0.95, 7.6, 1.2], [-0.45, 10, -0.6], [0.5, 10.4, 0.6], [0.02, 11.6, 0]];

const SHELF_THICKNESS = 2.2;

export interface BackdropLayout {
  readonly width: number;
  readonly height: number;
  readonly window: WindowRect;
  readonly shelf: { readonly left: number; readonly right: number; readonly front: number };
}

/** The room of every story: a wall with a window, and a wooden shelf in front of it where the things stand. */
export class Backdrop<Layout extends BackdropLayout = BackdropLayout> {
  /** The room can move away as a whole. */
  offset: Vec3 = [0, 0, 0];
  /** A low sun would make the shadows endless, so for them it never stands lower than this. */
  protected readonly lowestSun: number = 0.26;

  constructor(protected readonly layout: Layout) {}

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
    const lightY = Math.max(this.lowestSun, light.y);
    const outline = outlineOf(points.map(([x, y, z]) => camera.project(
      this.place(x - (light.x * y) / lightY, 0, clamp(z - (light.z * y) / lightY, -40, 60)),
    )));
    this.onShelf(brush, () => {
      brush.trace(outline);
      ctx.fillStyle = `rgba(48,16,60,${strength})`;
      ctx.fill();
    });
  }

  drawPlant(brush: Brush, x: number, z: number, size = 1): void {
    const place = (dx: number, y: number, dz: number) => this.place(x + dx * size, y * size, z + dz * size);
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

  /** What lies on the shelf, under everything that stands on it. */
  protected drawCloth(_brush: Brush): void {}

  private shelfTop(): Vec3[] {
    const { left, right, front } = this.layout.shelf;
    return [this.place(left, 0, WALL_Z), this.place(right, 0, WALL_Z), this.place(right, 0, front), this.place(left, 0, front)];
  }

  private onShelf(brush: Brush, draw: () => void): void {
    brush.within(this.shelfTop().map((point) => brush.camera.project(point)), draw);
  }
}
