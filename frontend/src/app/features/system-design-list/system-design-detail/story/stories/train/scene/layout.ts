import type { BackdropLayout } from '../../../engine/backdrop';
import { layoutSmallScene } from '../../../engine/band';
import { Camera } from '../../../engine/camera';
import type { ViewLayout } from '../../../engine/landscape';
import { Keyframes, clamp } from '../../../engine/math';
import { WALL_Z, isShort, isSlim, sizeOnWall, spanOf, wallScale } from '../../../engine/room';
import { CameraFrame, CameraPath, CameraShot, PictureFrame, cameraPath, cameraPlace, stillCamera } from '../../../engine/shots';
import type { WordSizes } from '../../../story.model';
import { SLIM_SHOTS, WIDE_SHOTS } from './timeline';
import { FRONT_Z } from './track';

/** The page on the window's glass, in pixels. */
export interface GlassLayout {
  readonly width: number;
  readonly height: number;
  /** Pixels for one unit of the room. */
  readonly scale: number;
  readonly frame: number;
  readonly bar: number;
  readonly fontSize: number;
  /** The width of the box and its list. */
  readonly shop: number;
}

/** Where everything stands for one size of the scene. */
export interface SceneLayout extends PictureFrame, ViewLayout, BackdropLayout {
  readonly short: boolean;
  /** The green mat under the track. */
  readonly mat: { readonly left: number; readonly right: number; readonly front: number };
  readonly glass: GlassLayout;
  readonly camera: CameraPath;
  /** Only in a slim scene: the height of the words. */
  readonly panel?: Keyframes;
}

export interface TrainWordSizes extends WordSizes {
  /** The height of the box with the state of the search. */
  readonly state: number;
}

const SHELF_FRONT = 13.4;
const MAT_FRONT = 12.6;
/** The words of these scenes need the place of the state: the parts, and on a low screen the last one. */
const PARTS_CAPTION = 8;
const TRY_OUT_CAPTION = 9;

/** The lowest value between two others for which `enough` is true. */
function lowest(low: number, high: number, enough: (value: number) => boolean): number {
  for (let step = 0; step < 24; step++) {
    const middle = (low + high) / 2;
    if (enough(middle)) high = middle;
    else low = middle;
  }
  return high;
}

/** The camera looks at such a height that the front track stands just above `bottom`. */
function standOn(shot: CameraShot, room: PictureFrame, bottom: number): CameraShot {
  const camera = new Camera();
  const y = lowest(-10, 40, (height) => {
    camera.look(cameraPlace({ ...shot, y: height }, room));
    return camera.project([-6, 0, FRONT_Z + 2.4])[1] >= bottom;
  });
  return { ...shot, y };
}

/** The highest window whose upper edge is in the picture during all shots. `half` is half its width. */
function windowTop(shots: readonly CameraShot[], room: PictureFrame, half: number): number {
  const camera = new Camera();
  return Math.min(...shots.map((shot) => {
    camera.look(cameraPlace(shot, room));
    return lowest(10, 80, (top) => [-half, half].some((x) => camera.project([x, top + 0.8, WALL_Z])[1] <= 8));
  }));
}

/** The words of the story stand to the left of the picture. */
function layoutWide(width: number, height: number): SceneLayout {
  const short = isShort(width, height);
  const scale = short ? height / 47 : Math.min((width * 0.59) / 62, height / 50);
  const [centerX, centerY] = [width * (short ? 0.72 : 0.668), height * 0.575];
  const room = { scale, centerX, centerY };
  const wall = wallScale(scale);
  const shots = WIDE_SHOTS.map((shot) => ({ ...shot, y: Math.min(shot.y, standOn(shot, room, height - 14).y) }));
  const window = { left: -25, right: 26, bottom: 3, top: Math.min(41, windowTop(shots, room, 26)) };
  const fontSize = clamp(wall * 1.42, short ? 11.5 : 13.5, 23);
  return {
    width, height, slim: false, short, ...room, window,
    shelf: { left: -31.5, right: 35.5, front: SHELF_FRONT },
    mat: { left: -24.5, right: 34.4, front: MAT_FRONT },
    landscape: { x: centerX, y: centerY - scale * 6, span: spanOf(width * 0.17, width, height) },
    glass: { ...sizeOnWall(window, wall), frame: 0.8 * wall, bar: clamp(wall * 2.6, short ? 18 : 26, 44), fontSize, shop: fontSize * 23 },
    camera: cameraPath(shots),
  };
}

/** The words stand under the picture. */
function layoutSlim(width: number, height: number, words: TrainWordSizes): SceneLayout {
  const short = isShort(width, height);
  const captions = words.captions.map((caption, i) =>
    caption + 34 + (i === PARTS_CAPTION || (short && i === TRY_OUT_CAPTION) ? 0 : words.state + 14));
  const panel = clamp(Math.max(words.hero + 40, ...captions), height * 0.3, height * 0.6);
  const picture = height - panel + 20;
  const scale = Math.min(width / 33, picture / 37);
  const [centerX, centerY] = [width / 2, picture * 0.63];
  const room = { scale, centerX, centerY };
  const wall = wallScale(scale);
  const half = (width / 2 - 10) / wall / 0.88;
  const shots = SLIM_SHOTS.map((shot) => standOn(shot, room, picture - 30));
  const window = { left: -half, right: half, bottom: 3, top: windowTop(shots, room, half) };
  const bar = short ? 22 : 28;
  const onWall = sizeOnWall(window, wall);
  const shop = Math.min(onWall.width - 28, width * 0.8);
  // The list ends above the roofs of the railway, and the words in the box have room beside the languages.
  const fontSize = clamp(Math.min(((window.top - 13.5) * wall - bar - 12) / 10.6, shop / 19), 13, 26);
  return {
    width, height, slim: true, short, ...room, window,
    shelf: { left: -46, right: 46, front: SHELF_FRONT },
    mat: { left: -24, right: 34, front: MAT_FRONT },
    landscape: { x: width / 2, y: centerY - scale * 6, span: spanOf(width * 0.32, width, height) },
    glass: { ...onWall, frame: 7, bar, fontSize, shop: Math.min(shop, fontSize * 21) },
    camera: cameraPath(shots),
    panel: [[0, panel]],
  };
}

export const layoutStory = (width: number, height: number, words: TrainWordSizes): SceneLayout =>
  isSlim(width, height) ? layoutSlim(width, height, words) : layoutWide(width, height);

/** The camera of the small scene in the guide. */
const BAND_SHOT: CameraFrame = { yaw: -12, pitch: 16, zoom: 0.94, x: 1, y: 13 };

export function layoutBand(width: number, height: number): SceneLayout {
  const { half, ...room } = layoutSmallScene(width, height, BAND_SHOT);
  const { scale, centerX, centerY, window } = room;
  const wall = wallScale(scale);
  const onWall = sizeOnWall(window, wall);
  const fontSize = clamp(wall * 1.5, 10, 14);
  return {
    width, height, slim: false, short: false, ...room,
    shelf: { left: -(half + 6) / scale, right: (half + 14) / scale, front: SHELF_FRONT },
    mat: { left: -24, right: 34, front: MAT_FRONT },
    landscape: { x: centerX, y: centerY - scale * 6, span: spanOf(half * 0.55, width, height) },
    glass: { ...onWall, frame: 0.8 * wall, bar: clamp(wall * 2.6, 16, 26), fontSize, shop: Math.min(onWall.width - 24, fontSize * 21) },
    camera: stillCamera(BAND_SHOT),
  };
}
