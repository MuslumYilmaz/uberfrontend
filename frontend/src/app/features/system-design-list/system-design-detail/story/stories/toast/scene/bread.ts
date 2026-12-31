import { Brush } from '../../../engine/brush';
import { Rgb, WHITE, blend, css, hex } from '../../../engine/colors';
import { Point, Vec3, cross, mix, normalize, seededRandom, smooth, subtract } from '../../../engine/math';
import { Place, oval, roundRect } from '../../../engine/shapes';
import { SLICE_UP, Slice } from './poses';

const CRUST = [hex('#f6cf98'), hex('#cd7c34')] as const;
const CRUMB = [hex('#fff4dd'), hex('#ffdc9f')] as const;
const BUTTER = hex('#ffd65c');
const CRUMBS = hex('#e8a85c');

/** Half of a slice's thickness. */
const HALF = 0.62;
/** The middle of a slice, above its lower edge. It turns around this point. */
const MIDDLE_Y = 3.65;

/** The outline of a slice of bread, from the middle of its lower edge around to it again. */
const LOAF: readonly Point[] = (() => {
  const points: Point[] = [[2.4, 0]];
  const curve = (a: Point, b: Point, c: Point, d: Point, steps: number) => {
    for (let i = 1; i <= steps; i++) {
      const p = i / steps;
      const q = 1 - p;
      const axis = (k: 0 | 1) => q * q * q * a[k] + 3 * q * q * p * b[k] + 3 * q * p * p * c[k] + p * p * p * d[k];
      points.push([axis(0), axis(1)]);
    }
  };
  curve([2.4, 0], [2.8, 0], [2.95, 0.2], [2.95, 0.6], 3);
  points.push([2.88, 4.1]);
  curve([2.88, 4.1], [2.88, 4.5], [3.14, 4.6], [3.28, 4.95], 3);
  curve([3.28, 4.95], [3.62, 5.8], [3.3, 7], [2.3, 7.2], 6);
  curve([2.3, 7.2], [1.5, 7.36], [0.8, 7.3], [0, 7.3], 3);
  return [...points, ...points.slice(0, -1).reverse().map(([x, y]): Point => [-x, y])];
})();

/** The soft inside, a bit smaller than the crust. */
const INSIDE: readonly Point[] = LOAF.map(([x, y]) => [
  x * (1 - 0.42 / 3.3),
  MIDDLE_Y + (y - MIDDLE_Y) * (1 - 0.42 / MIDDLE_Y),
]);

/** A blob of jam in the colour of the toast's card. */
const JAM: readonly Point[] = (() => {
  const radii = [2.25, 2.1, 1.75, 2.15, 2.35, 2.05, 1.8, 2.2, 2.4, 2.1, 1.85, 2.2];
  return Array.from({ length: 48 }, (_, i): Point => {
    const place = (i / 48) * radii.length;
    const index = Math.floor(place);
    const radius = mix(radii[index % radii.length], radii[(index + 1) % radii.length], smooth(place - index));
    const angle = (i / 48) * 2 * Math.PI;
    return [radius * 1.12 * Math.cos(angle), 4.95 + radius * 0.86 * Math.sin(angle)];
  });
})();

function placeOf(slice: Slice, lift: number): Place {
  const { tilt = 0, roll = 0, scale = 1 } = slice;
  const [cosTilt, sinTilt, cosRoll, sinRoll] = [Math.cos(tilt), Math.sin(tilt), Math.cos(roll), Math.sin(roll)];
  return (x, y, z) => {
    const left = x * scale;
    const high = (y - MIDDLE_Y) * scale;
    const deep = z * scale;
    const turned = left * sinRoll + high * cosRoll;
    return [
      slice.x + left * cosRoll - high * sinRoll,
      slice.y + lift + MIDDLE_Y + turned * cosTilt - deep * sinTilt,
      slice.z + turned * sinTilt + deep * cosTilt,
    ];
  };
}

/** `lift` is how far the deck of the toaster stands above its place. */
export function drawSlice(brush: Brush, slice: Slice, lift = 0): void {
  const { ctx, camera } = brush;
  const place = placeOf(slice, lift);
  const crust = blend(CRUST[0], CRUST[1], slice.toasted);
  const crumb = blend(CRUMB[0], CRUMB[1], slice.toasted);
  const front = LOAF.map(([x, y]) => place(x, y, HALF));
  const back = LOAF.map(([x, y]) => place(x, y, -HALF));
  const frontOnScreen = front.map((point) => camera.project(point));
  const backOnScreen = back.map((point) => camera.project(point));

  ctx.lineWidth = 0.9;
  ctx.lineJoin = 'round';
  LOAF.forEach((_, i) => {
    const next = (i + 1) % LOAF.length;
    const [a, b, c, d] = [frontOnScreen[i], backOnScreen[i], backOnScreen[next], frontOnScreen[next]];
    if ((c[0] - a[0]) * (d[1] - b[1]) - (c[1] - a[1]) * (d[0] - b[0]) >= 0) return;
    const [x, y, z] = normalize(cross(subtract(back[next], front[i]), subtract(front[next], back[i])));
    brush.trace([a, b, c, d]);
    ctx.fillStyle = ctx.strokeStyle = brush.tint(crust, x, y, z);
    ctx.fill();
    ctx.stroke();
  });

  const out = normalize(subtract(place(0, 0, 1), place(0, 0, 0)));
  const middle = place(0, MIDDLE_Y, 0);
  const faces = (camera.x - middle[0]) * out[0] + (camera.y - middle[1]) * out[1] + (camera.z - middle[2]) * out[2] > 0;
  const side: Vec3 = faces ? out : [-out[0], -out[1], -out[2]];
  const depth = faces ? HALF + 0.01 : -HALF - 0.01;
  const plane = (x: number, y: number) => place(x, y, depth);
  // The side with the number has to stay easy to read, so it never gets very dark.
  const lit = (color: Rgb): string => {
    const shade = brush.light.tint(color, ...side);
    const channel = (i: 0 | 1 | 2) => Math.min(255, Math.max(shade[i] * 1.1 + color[i] * 0.06, color[i] * 0.5));
    return css([channel(0), channel(1), channel(2)]);
  };
  brush.shape(LOAF.map(([x, y]) => plane(x, y)), lit(crust));
  brush.shape(INSIDE.map(([x, y]) => plane(x, y)), lit(crumb));
  if (faces) {
    brush.shape(JAM.map(([x, y]) => plane(x, y)), lit(slice.tone));
    brush.shape(oval(plane, -1.15, 6, 0.62, 0.2, 12), css(WHITE, 0.4));
    brush.text(plane, 0, 4.86, 2.7, String(slice.n), '#fff');
  } else {
    brush.shape(roundRect(plane, -1.25, 3.4, 1.25, 5.6, 0.3), lit(BUTTER));
    brush.shape(roundRect(plane, -0.9, 4.7, 0.5, 5.25, 0.2), css(WHITE, 0.4));
  }
}

/** A toast that leaves falls into crumbs. `unit` is the number of pixels for one unit of the room. */
export function drawCrumbs(brush: Brush, slice: Slice, unit: number): void {
  const { ctx } = brush;
  const share = Math.min(1, Math.max(0, ((slice.crumbs ?? 0) - 0.3) / 0.7));
  if (share <= 0 || share >= 1) return;
  const random = seededRandom(slice.n * 91 + 7);
  ctx.fillStyle = brush.tint(CRUMBS, 0, 0.4, 0.9);
  for (let i = 0; i < 16; i++) {
    const angle = random() * 6.3;
    const speed = 3 + random() * 6;
    const [x, y] = brush.camera.project([
      slice.x + Math.cos(angle) * speed * share,
      SLICE_UP + 13 + Math.sin(angle) * speed * share * 0.7 - 15 * share * share,
      Math.sin(angle * 3) * 2 * share,
    ]);
    const half = (0.3 + random() * 0.45) * unit * (1 - share * 0.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + share * 6);
    ctx.fillRect(-half, -half, half * 2, half * 1.7);
    ctx.restore();
  }
}

export function drawSteam(brush: Brush, x: number, strength: number, seconds: number, unit: number): void {
  if (strength <= 0) return;
  for (const side of [-1, 1]) {
    for (let puff = 0; puff < 3; puff++) {
      const line = Array.from({ length: 5 }, (_, i): Vec3 => {
        const height = puff * 1.5 + i * 0.375;
        return [x + side * 1.2 + Math.sin(height * 1.5 + seconds * 2.4 + side) * 0.42, SLICE_UP + 8 + height, 0];
      });
      brush.line(line, css(WHITE, strength * (0.5 - puff * 0.15)), 0.34 * unit);
    }
  }
}
