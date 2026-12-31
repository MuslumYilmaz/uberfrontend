import { CameraPlace } from './camera';
import { Keyframes, Point, keyframe, radians } from './math';

/** How far the camera stands from the middle of the room. */
export const DISTANCE = 72;

/** Where the camera stands between two moments. Angles in degrees. */
export interface CameraShot {
  readonly from: number;
  readonly to: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly zoom: number;
  readonly x: number;
  readonly y: number;
}

export const shot = (from: number, to: number, yaw: number, pitch: number, zoom: number, x: number, y: number): CameraShot =>
  ({ from, to, yaw, pitch, zoom, x, y });

/** The way of the camera through the story, one list of keyframes for each number. */
export interface CameraPath {
  readonly yaw: Keyframes;
  readonly pitch: Keyframes;
  readonly zoom: Keyframes;
  readonly x: Keyframes;
  readonly y: Keyframes;
}
export type CameraFrame = Readonly<Record<keyof CameraPath, number>>;

/** How the room lies on the screen. */
export interface PictureFrame {
  /** Pixels for one unit in the middle of the room, seen from the front. */
  readonly scale: number;
  /** The middle of the picture on the screen. */
  readonly centerX: number;
  readonly centerY: number;
}

/** `sway` turns the camera a little towards the pointer. */
export function cameraPlace(
  frame: CameraFrame,
  { scale, centerX, centerY }: PictureFrame,
  zoom = 1,
  sway: Point = [0, 0],
): CameraPlace {
  return {
    yaw: radians(frame.yaw + sway[0] * 5),
    pitch: radians(frame.pitch + sway[1] * 3),
    distance: DISTANCE / (frame.zoom * zoom),
    x: frame.x,
    y: frame.y,
    centerX,
    centerY,
    focal: scale * DISTANCE,
  };
}

export const cameraAt = (time: number, path: CameraPath): CameraFrame => ({
  yaw: keyframe(time, path.yaw),
  pitch: keyframe(time, path.pitch),
  zoom: keyframe(time, path.zoom),
  x: keyframe(time, path.x),
  y: keyframe(time, path.y),
});

export function cameraPath(shots: readonly CameraShot[]): CameraPath {
  const frames = (key: keyof CameraPath, drift = 0): Keyframes =>
    shots.flatMap((place) => [[place.from, place[key]] as const, [place.to, place[key] + drift] as const]);
  // During a shot the camera still turns a little.
  return { yaw: frames('yaw', 3), pitch: frames('pitch'), zoom: frames('zoom'), x: frames('x'), y: frames('y') };
}

export const stillCamera = ({ yaw, pitch, zoom, x, y }: CameraFrame): CameraPath =>
  ({ yaw: [[0, yaw]], pitch: [[0, pitch]], zoom: [[0, zoom]], x: [[0, x]], y: [[0, y]] });
