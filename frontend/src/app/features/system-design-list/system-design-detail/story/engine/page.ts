import { Camera } from './camera';
import { css } from './colors';
import { Light } from './light';
import { Point, Vec3 } from './math';

/**
 * The transform that lays an element on the wall, seen by the camera. `corner` is its upper left corner in the room, and
 * `scale` the pixels of the element for one unit.
 */
export function pageTransform(camera: Camera, [x, y, z]: Vec3, scale: number): string {
  const [dx, dy, dz] = [x - camera.x, y - camera.y, z - camera.z];
  const unit = 1 / scale;
  const originX = dx * camera.rightX + dz * camera.rightZ;
  const originY = dx * camera.upX + dy * camera.upY + dz * camera.upZ;
  const depth = dx * camera.forwardX + dy * camera.forwardY + dz * camera.forwardZ;
  const acrossDepth = camera.forwardX * unit;
  const downDepth = -camera.forwardY * unit;
  const matrix = [
    camera.centerX * acrossDepth + camera.focal * camera.rightX * unit,
    camera.centerY * acrossDepth - camera.focal * camera.upX * unit,
    0, acrossDepth,
    camera.centerX * downDepth,
    camera.centerY * downDepth + camera.focal * camera.upY * unit,
    0, downDepth,
    0, 0, depth, 0,
    camera.centerX * depth + camera.focal * originX,
    camera.centerY * depth - camera.focal * originY,
    0, depth,
  ];
  return `matrix3d(${matrix.map((value) => (value / depth).toFixed(7)).join(',')})`;
}

/** The pixel of such an element behind which the eye sees a point of the room. */
export function seenThrough(camera: Camera, [x, y, z]: Vec3, scale: number, point: Vec3): Point {
  const share = (z - camera.z) / (point[2] - camera.z);
  return [
    (camera.x + (point[0] - camera.x) * share - x) * scale,
    (y - camera.y - (point[1] - camera.y) * share) * scale,
  ];
}

/** The paint of the window's frame in the light of the room. */
export function framePaint(light: Light): string {
  const [red, green, blue] = light.tint([255, 252, 245], 0, 0.12, 0.95);
  return css([Math.min(255, red * 1.08), Math.min(255, green * 1.08), Math.min(255, blue * 1.08)]);
}
