import { Point, Vec3, clamp, mix, normalize } from './math';

/** Puts a shape somewhere in the room. */
export type Place = (x: number, y: number, z: number) => Vec3;
/** Puts a flat shape somewhere in the room. */
export type Plane = (x: number, y: number) => Vec3;

type Face = readonly [number, number, number, number];
export interface Mesh {
  readonly vertices: readonly Vec3[];
  readonly faces: readonly Face[];
}

/** A box with round edges, around 0. */
export function roundBox(size: Vec3, radius: Vec3, steps = 3): Mesh {
  const half = size.map((length) => length / 2);
  const inner = half.map((length, axis) => length - radius[axis]);
  // The lines that cut one side of the box into faces: close together where it bends.
  const lines = (axis: number): number[] => {
    const bend = Array.from({ length: steps + 1 }, (_, i) => radius[axis] * Math.tan(((i / steps) * Math.PI) / 4));
    return [...bend.map((offset) => -inner[axis] - offset).reverse(), ...bend.map((offset) => inner[axis] + offset)];
  };
  const vertices: Vec3[] = [];
  const faces: Face[] = [];
  for (let axis = 0; axis < 3; axis++) {
    const across = (axis + 1) % 3;
    const along = (axis + 2) % 3;
    const rows = lines(across);
    const columns = lines(along);
    for (const side of [-1, 1]) {
      const first = vertices.length;
      for (const row of rows) {
        for (const column of columns) {
          const flat = [0, 0, 0];
          flat[axis] = side * half[axis];
          flat[across] = row;
          flat[along] = column;
          const core = flat.map((value, i) => clamp(value, -inner[i], inner[i]));
          const out = normalize(flat.map((value, i) => (value - core[i]) / radius[i]) as unknown as Vec3);
          vertices.push(core.map((value, i) => value + out[i] * radius[i]) as unknown as Vec3);
        }
      }
      for (let i = 0; i < rows.length - 1; i++) {
        for (let j = 0; j < columns.length - 1; j++) {
          const a = first + i * columns.length + j;
          const b = a + columns.length;
          faces.push(side > 0 ? [a, b, b + 1, a + 1] : [a + 1, b + 1, b, a]);
        }
      }
    }
  }
  return { vertices, faces };
}

/** A round thing, such as a pot: its outline from bottom to top, turned around the middle. */
export function lathe(outline: readonly (readonly [radius: number, y: number])[], sides = 22): Mesh {
  const vertices: Vec3[] = [];
  const faces: Face[] = [];
  for (const [radius, y] of outline) {
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * 2 * Math.PI;
      vertices.push([radius * Math.cos(angle), y, radius * Math.sin(angle)]);
    }
  }
  for (let ring = 0; ring < outline.length - 1; ring++) {
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      faces.push([ring * sides + i, (ring + 1) * sides + i, (ring + 1) * sides + next, ring * sides + next]);
    }
  }
  return { vertices, faces };
}

/** An oval, or the part of it between two angles. */
export function oval(plane: Plane, x: number, y: number, radiusX: number, radiusY: number, steps = 26, from = 0, to = 2 * Math.PI): Vec3[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = mix(from, to, i / steps);
    return plane(x + radiusX * Math.cos(angle), y + radiusY * Math.sin(angle));
  });
}

export function roundRect(plane: Plane, left: number, bottom: number, right: number, top: number, radius: number): Vec3[] {
  const steps = 5;
  const corners: readonly (readonly [x: number, y: number, angle: number])[] = [
    [right - radius, top - radius, 0],
    [left + radius, top - radius, Math.PI / 2],
    [left + radius, bottom + radius, Math.PI],
    [right - radius, bottom + radius, Math.PI * 1.5],
  ];
  return corners.flatMap(([x, y, start]) => Array.from({ length: steps + 1 }, (_, i) => {
    const angle = start + ((i / steps) * Math.PI) / 2;
    return plane(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
  }));
}

/** The outline around a set of points on the screen. The points may carry more than x and y. */
export function outlineOf<T extends readonly [number, number, ...unknown[]]>(points: readonly T[]): T[] {
  const turn = (a: Point | T, b: Point | T, c: Point | T) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const half = (list: readonly T[]): T[] => {
    const line: T[] = [];
    for (const point of list) {
      while (line.length > 1 && turn(line[line.length - 2], line[line.length - 1], point) <= 0) line.pop();
      line.push(point);
    }
    line.pop();
    return line;
  };
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return [...half(sorted), ...half(sorted.reverse())];
}

/** Rounds the corners of a line through the given points. */
export function smoothLine(points: readonly Vec3[]): Vec3[] {
  const line: Vec3[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    for (let step = 0; step < 8; step++) {
      const u = step / 8;
      const axis = (k: 0 | 1 | 2) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u
        + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
      line.push([axis(0), axis(1), axis(2)]);
    }
  }
  line.push(points[points.length - 1]);
  return line;
}

/** The point that lies at a share of a line's length, and the number of the piece it is on. */
export function pointAlong(line: readonly Vec3[], share: number): { readonly point: Vec3; readonly piece: number } {
  const lengths = [0];
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  const goal = clamp(share) * lengths[lengths.length - 1];
  let piece = 1;
  while (piece < lengths.length - 1 && lengths[piece] < goal) piece++;
  const [start, end] = [line[piece - 1], line[piece]];
  const rest = clamp((goal - lengths[piece - 1]) / (lengths[piece] - lengths[piece - 1] || 1));
  return { point: [mix(start[0], end[0], rest), mix(start[1], end[1], rest), mix(start[2], end[2], rest)], piece };
}
