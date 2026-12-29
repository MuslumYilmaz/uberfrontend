import { Camera, NEAR, Projected } from './camera';
import { Rgb, css } from './colors';
import { Light } from './light';
import { Vec3, cross, normalize, subtract } from './math';
import { Mesh, Place, Plane } from './shapes';

type Paint = string | CanvasGradient;

/** Draws things that stand in the room on a flat canvas. */
export class Brush {
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly camera: Camera,
    readonly light: Light,
    private readonly font: string,
  ) {}

  /** A solid thing. Only the faces turned to the eye are drawn. */
  mesh(mesh: Mesh, place: Place, color: Rgb, shine = 0): void {
    const { ctx } = this;
    const vertices = mesh.vertices.map(([x, y, z]) => place(x, y, z));
    const screen = vertices.map((vertex) => this.camera.project(vertex));
    if (screen.some((point) => point[2] < NEAR)) return;
    const visible: { corners: Projected[]; paint: string }[] = [];
    for (const [a, b, c, d] of mesh.faces) {
      const [A, B, C, D] = [screen[a], screen[b], screen[c], screen[d]];
      if ((C[0] - A[0]) * (D[1] - B[1]) - (C[1] - A[1]) * (D[0] - B[0]) >= -0.02) continue;
      const [x, y, z] = normalize(cross(subtract(vertices[c], vertices[a]), subtract(vertices[d], vertices[b])));
      visible.push({ corners: [A, B, C, D], paint: css(this.light.tint(color, x, y, z, shine)) });
    }
    ctx.lineWidth = 1.4;
    ctx.lineJoin = 'round';
    // The outlines lie under the faces: they close the thin gaps between neighbours.
    for (const { corners, paint } of visible) {
      this.trace(corners);
      ctx.strokeStyle = paint;
      ctx.stroke();
    }
    for (const { corners, paint } of visible) {
      this.trace(corners);
      ctx.fillStyle = paint;
      ctx.fill();
    }
  }

  /** A flat shape. */
  shape(points: readonly Vec3[], paint: Paint): void {
    const inFront = this.camera.clip(points);
    if (inFront.length < 3) return;
    this.trace(inFront.map((point) => this.camera.project(point)));
    this.ctx.fillStyle = paint;
    this.ctx.fill();
  }

  line(points: readonly Vec3[], paint: Paint, width: number, closed = false): void {
    if (points.some((point) => this.camera.depth(point) < NEAR)) return;
    const { ctx } = this;
    this.trace(points.map((point) => this.camera.project(point)), closed);
    ctx.strokeStyle = paint;
    ctx.lineWidth = width;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.stroke();
  }

  /** A path through points on the screen, ready to fill, stroke or clip. */
  trace(points: readonly (readonly [number, number, ...unknown[]])[], closed = true): void {
    const { ctx } = this;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (closed) ctx.closePath();
  }

  /** Text that lies on a flat side of a thing. */
  text(plane: Plane, x: number, y: number, size: number, text: string, color: string): void {
    const { ctx } = this;
    const origin = this.camera.project(plane(x, y));
    const right = this.camera.project(plane(x + 1, y));
    const up = this.camera.project(plane(x, y + 1));
    const scale = size / 100;
    ctx.save();
    ctx.transform(
      (right[0] - origin[0]) * scale, (right[1] - origin[1]) * scale,
      -(up[0] - origin[0]) * scale, -(up[1] - origin[1]) * scale,
      origin[0], origin[1],
    );
    ctx.font = `700 100px ${this.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 6);
    ctx.restore();
  }

  /** The colour of a surface that faces the direction x, y, z. */
  tint(color: Rgb, x: number, y: number, z: number, shine = 0): string {
    return css(this.light.tint(color, x, y, z, shine));
  }

  /** Everything `draw` paints stays inside the given outline on the screen. */
  within(outline: readonly (readonly [number, number, ...unknown[]])[], draw: () => void): void {
    this.ctx.save();
    this.trace(outline);
    this.ctx.clip();
    draw();
    this.ctx.restore();
  }
}
