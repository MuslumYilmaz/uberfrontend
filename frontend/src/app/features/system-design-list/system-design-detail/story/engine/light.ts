import { Camera } from './camera';
import { ColorRamp, Rgb, colorAt } from './colors';
import { keyframe, linear, mix, progress, radians } from './math';

// How bright each light is over the day, in red, green and blue. The day starts again at 12.
const SKY: ColorRamp = [
  [0, [0.66, 0.58, 0.66]], [1.4, [0.72, 0.69, 0.7]], [3.4, [0.74, 0.75, 0.78]], [5, [0.74, 0.69, 0.64]],
  [6.1, [0.68, 0.47, 0.46]], [6.75, [0.46, 0.34, 0.55]], [7.6, [0.32, 0.31, 0.58]], [10.2, [0.32, 0.31, 0.58]],
  [10.8, [0.44, 0.42, 0.66]], [11.7, [0.44, 0.42, 0.66]], [12.1, [0.66, 0.58, 0.66]],
];
const SUN: ColorRamp = [
  [0, [0.62, 0.4, 0.26]], [1.4, [0.52, 0.44, 0.3]], [3.4, [0.46, 0.42, 0.34]], [5, [0.6, 0.44, 0.24]],
  [6.1, [0.85, 0.4, 0.16]], [6.75, [0.32, 0.12, 0.16]], [7.6, [0.16, 0.18, 0.34]], [11.7, [0.16, 0.18, 0.34]],
  [12.1, [0.62, 0.4, 0.26]],
];
const ROOM: ColorRamp = [
  [0, [0.64, 0.56, 0.51]], [1.4, [0.63, 0.6, 0.55]], [3.4, [0.62, 0.61, 0.57]], [5, [0.6, 0.55, 0.48]],
  [6.3, [0.56, 0.4, 0.34]], [6.75, [0.4, 0.31, 0.42]], [7.6, [0.38, 0.35, 0.52]], [10.2, [0.38, 0.35, 0.52]],
  [10.8, [0.6, 0.56, 0.68]], [11.7, [0.6, 0.56, 0.68]], [12.1, [0.64, 0.56, 0.51]],
];

export interface SunPlace {
  /** In degrees, seen from the kitchen. */
  readonly azimuth: number;
  readonly elevation: number;
  /** From the left side of the window (0) to the right (1). */
  readonly across: number;
}

export const sunAt = (time: number): SunPlace => ({
  azimuth: keyframe(time, [[0, -24], [6.7, 44]], linear),
  elevation: keyframe(time, [[0, 7], [1.4, 26], [3.4, 50], [5, 30], [6.2, 9], [6.9, -9]]),
  across: keyframe(time, [[0, -0.05], [3.4, 0.3], [6.7, 1]], linear),
});

/** The lamp of the kitchen: from the front, a bit from the left. */
const LAMP_LENGTH = Math.hypot(-0.42, 0.34, 0.84);
const LAMP_X = -0.42 / LAMP_LENGTH;
const LAMP_Y = 0.34 / LAMP_LENGTH;
const LAMP_Z = 0.84 / LAMP_LENGTH;

/** Sunlight through the window (moonlight at night), the light of the sky, and a lamp in the room. */
export class Light {
  /** 0 by day, 1 at night. */
  night = 0;
  /** Where the sun or the moon is. */
  x = 0;
  y = 1;
  z = 0;
  private sky: Rgb = [1, 1, 1];
  private sun: Rgb = [1, 1, 1];
  private room: Rgb = [1, 1, 1];
  // A shiny surface that faces halfway between a light and the eye mirrors that light.
  private sunShineX = 0;
  private sunShineY = 0;
  private sunShineZ = 0;
  private lampShineX = 0;
  private lampShineY = 0;
  private lampShineZ = 0;

  set(time: number, camera: Camera): void {
    const sun = sunAt(time);
    this.night = progress(time, 6.6, 7.3) * (1 - progress(time, 11.7, 12));
    const azimuth = radians(mix(sun.azimuth, -24, this.night));
    const elevation = radians(mix(Math.max(9, sun.elevation), 48, this.night));
    this.x = Math.sin(azimuth) * Math.cos(elevation);
    this.y = Math.sin(elevation);
    this.z = -Math.cos(azimuth) * Math.cos(elevation);
    this.sky = colorAt(time, SKY);
    this.sun = colorAt(time, SUN);
    this.room = colorAt(time, ROOM);

    let x = this.x - camera.forwardX;
    let y = this.y - camera.forwardY;
    let z = this.z - camera.forwardZ;
    let length = Math.hypot(x, y, z);
    this.sunShineX = x / length;
    this.sunShineY = y / length;
    this.sunShineZ = z / length;
    x = LAMP_X - camera.forwardX;
    y = LAMP_Y - camera.forwardY;
    z = LAMP_Z - camera.forwardZ;
    length = Math.hypot(x, y, z);
    this.lampShineX = x / length;
    this.lampShineY = y / length;
    this.lampShineZ = z / length;
  }

  /** The colour of a surface that faces the direction x, y, z. */
  tint(color: Rgb, x: number, y: number, z: number, shine = 0): Rgb {
    const sky = 0.5 + 0.5 * y;
    const sun = Math.max(0, x * this.x + y * this.y + z * this.z) * 1.25;
    const lamp = Math.max(0, x * LAMP_X + y * LAMP_Y + z * LAMP_Z);
    let glint = 0;
    if (shine) {
      const sunGlint = Math.max(0, x * this.sunShineX + y * this.sunShineY + z * this.sunShineZ) ** 26 * 150;
      const lampGlint = Math.max(0, x * this.lampShineX + y * this.lampShineY + z * this.lampShineZ) ** 40 * 90;
      glint = shine * (sunGlint + lampGlint * (1 - this.night * 0.5));
    }
    const channel = (i: 0 | 1 | 2) =>
      Math.min(255, color[i] * (this.sky[i] * sky + this.sun[i] * sun + this.room[i] * lamp) + glint);
    return [channel(0), channel(1), channel(2)];
  }
}
