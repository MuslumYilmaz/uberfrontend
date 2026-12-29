import { Vec3, mix } from './math';

/** A point on the screen, and how far away from the eye it is. */
export type Projected = readonly [x: number, y: number, depth: number];

export interface CameraPlace {
  /** Both in radians. */
  readonly yaw: number;
  readonly pitch: number;
  readonly distance: number;
  /** The point the camera looks at, above the middle of the toaster. */
  readonly x: number;
  readonly y: number;
  /** Where that point is on the screen. */
  readonly centerX: number;
  readonly centerY: number;
  readonly focal: number;
}

/** Things that come nearer to the eye than this are cut off. */
export const NEAR = 5;

export class Camera {
  yaw = 0;
  pitch = 0;
  x = 0;
  y = 0;
  z = 0;
  centerX = 0;
  centerY = 0;
  focal = 1;
  // The three directions of the picture: to the right, up, and away from the eye.
  rightX = 1;
  rightZ = 0;
  upX = 0;
  upY = 1;
  upZ = 0;
  forwardX = 0;
  forwardY = 0;
  forwardZ = -1;

  look(place: CameraPlace): void {
    const sinYaw = Math.sin(place.yaw);
    const cosYaw = Math.cos(place.yaw);
    const sinPitch = Math.sin(place.pitch);
    const cosPitch = Math.cos(place.pitch);
    this.yaw = place.yaw;
    this.pitch = place.pitch;
    this.x = place.x + sinYaw * cosPitch * place.distance;
    this.y = place.y + sinPitch * place.distance;
    this.z = cosYaw * cosPitch * place.distance;
    this.rightX = cosYaw;
    this.rightZ = -sinYaw;
    this.upX = -sinYaw * sinPitch;
    this.upY = cosPitch;
    this.upZ = -cosYaw * sinPitch;
    this.forwardX = -sinYaw * cosPitch;
    this.forwardY = -sinPitch;
    this.forwardZ = -cosYaw * cosPitch;
    this.centerX = place.centerX;
    this.centerY = place.centerY;
    this.focal = place.focal;
  }

  project(point: Vec3): Projected {
    const x = point[0] - this.x;
    const y = point[1] - this.y;
    const z = point[2] - this.z;
    const depth = x * this.forwardX + y * this.forwardY + z * this.forwardZ;
    const scale = this.focal / depth;
    return [
      this.centerX + (x * this.rightX + z * this.rightZ) * scale,
      this.centerY - (x * this.upX + y * this.upY + z * this.upZ) * scale,
      depth,
    ];
  }

  depth(point: Vec3): number {
    return (point[0] - this.x) * this.forwardX + (point[1] - this.y) * this.forwardY + (point[2] - this.z) * this.forwardZ;
  }

  /** The part of a flat shape that lies in front of the eye. */
  clip(points: readonly Vec3[]): readonly Vec3[] {
    const depths = points.map((point) => this.depth(point));
    if (depths.every((depth) => depth > NEAR)) return points;
    const kept: Vec3[] = [];
    points.forEach((point, i) => {
      const next = (i + 1) % points.length;
      const inFront = depths[i] > NEAR;
      if (inFront) kept.push(point);
      if (inFront !== depths[next] > NEAR) {
        const share = (NEAR - depths[i]) / (depths[next] - depths[i]);
        const end = points[next];
        kept.push([mix(point[0], end[0], share), mix(point[1], end[1], share), mix(point[2], end[2], share)]);
      }
    });
    return kept;
  }
}
