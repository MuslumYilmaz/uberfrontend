import { Camera, CameraPlace } from './camera';
import { Keyframes, Point, Vec3, clamp, keyframe, radians } from './math';
import { WALL_Z } from './sizes';
import { CameraShot, DIAL_SHOT, PARTS_SHOT, SLIM_SHOTS, WIDE_SHOTS } from './timeline';

/** How far the camera stands from the toaster. */
const DISTANCE = 72;

/** In the units of the room, where the toaster is 28 wide. */
export interface WindowRect {
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
  readonly top: number;
}

/** The page on the window's glass, in pixels. */
export interface GlassLayout {
  readonly width: number;
  readonly height: number;
  /** Pixels for one unit of the room. */
  readonly scale: number;
  readonly frame: number;
  readonly bar: number;
  readonly fontSize: number;
  readonly cardWidth: number;
  readonly cardHeight: number;
  /** A card with buttons is wider. */
  readonly wideCardWidth: number;
  /** The size of the form on the page, 1 is its own size. */
  readonly form: number;
  /** The form drops its picture when there is little room. */
  readonly shortForm: boolean;
}

/** Where everything stands for one size of the scene. */
export interface SceneLayout {
  readonly width: number;
  readonly height: number;
  /** The words stand under the picture, for phones and tablets. */
  readonly slim: boolean;
  /** There is little height, so words and cards are small. */
  readonly short: boolean;
  /** Pixels for one unit at the toaster, seen from the front. */
  readonly scale: number;
  /** The middle of the picture on the screen. */
  readonly centerX: number;
  readonly centerY: number;
  /** Makes the tall picture of the parts fit. */
  readonly partsZoom: number;
  readonly window: WindowRect;
  readonly shelf: { readonly left: number; readonly right: number; readonly front: number };
  readonly rack: Vec3;
  readonly bell: Vec3;
  /** Where the cord comes out of the wall. */
  readonly socket: number;
  readonly landscape: { readonly x: number; readonly y: number; readonly span: number };
  readonly glass: GlassLayout;
  readonly camera: CameraPath;
  /** Where the names of the parts start. */
  readonly partNames: number;
  /** Only in a slim scene: the height of the words. */
  readonly panel?: { readonly height: number; readonly partsHeight: number };
}

/** How high the words of the story are, in pixels. A slim scene leaves room for the longest ones. */
export interface WordSizes {
  readonly hero: number;
  readonly captions: readonly number[];
  readonly store: number;
  readonly partNames: number;
}

/** The way of the camera through the story, one list of keyframes for each number. */
export interface CameraPath {
  readonly yaw: Keyframes;
  readonly pitch: Keyframes;
  readonly zoom: Keyframes;
  readonly x: Keyframes;
  readonly y: Keyframes;
}
export type CameraFrame = Readonly<Record<keyof CameraPath, number>>;

const RACK: Vec3 = [-23, 0, 0.4];
const BELL: Vec3 = [20.6, 0, 3.6];
const SOCKET = -17;
const SHELF_FRONT = 13;

/** Pixels for one unit on the wall. */
const wallScale = (scale: number): number => (scale * DISTANCE) / (DISTANCE - WALL_Z);

/** `sway` turns the camera a little towards the pointer. */
export function cameraPlace(
  frame: CameraFrame,
  { scale, centerX, centerY }: Pick<SceneLayout, 'scale' | 'centerX' | 'centerY'>,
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

function cameraPath(shots: readonly CameraShot[]): CameraPath {
  const frames = (key: keyof CameraPath, drift = 0): Keyframes =>
    shots.flatMap((shot) => [[shot.from, shot[key]] as const, [shot.to, shot[key] + drift] as const]);
  // During a shot the camera still turns a little.
  return { yaw: frames('yaw', 3), pitch: frames('pitch'), zoom: frames('zoom'), x: frames('x'), y: frames('y') };
}

const stillCamera = ({ yaw, pitch, zoom, x, y }: CameraFrame): CameraPath =>
  ({ yaw: [[0, yaw]], pitch: [[0, pitch]], zoom: [[0, zoom]], x: [[0, x]], y: [[0, y]] });

/** The camera looks higher until the top of the window is in the picture. */
function liftToWindow(shot: CameraShot, room: Pick<SceneLayout, 'scale' | 'centerX' | 'centerY' | 'window'>): CameraShot {
  const camera = new Camera();
  let y = shot.y;
  for (let step = 0; step < 14; step++) {
    camera.look(cameraPlace({ ...shot, y }, room));
    const top = room.window.top + 0.8;
    const highest = Math.min(
      camera.project([room.window.left, top, WALL_Z])[1],
      camera.project([room.window.right, top, WALL_Z])[1],
    );
    if (highest > 8) break;
    y += 0.5;
  }
  return { ...shot, y };
}

const liftShots = (shots: readonly CameraShot[], room: Pick<SceneLayout, 'scale' | 'centerX' | 'centerY' | 'window'>) =>
  shots.map((shot, i) => (i === DIAL_SHOT || i === PARTS_SHOT ? shot : liftToWindow(shot, room)));

const spanOf = (pixels: number, width: number, height: number): number => pixels / Math.max(width / 1600, height / 900);

const sizeOnWall = (window: WindowRect, scale: number) => ({
  width: (window.right - window.left) * scale,
  height: (window.top - window.bottom) * scale,
  scale,
});

/** The smallest sizes of the page on the glass, beside the words. */
const LEAST = { fontSize: 13.5, cardWidth: 188, cardHeight: 44, bar: 28, form: 0.7 };
const LEAST_SHORT = { fontSize: 12.5, cardWidth: 178, cardHeight: 28, bar: 20, form: 0.5 };
/** The width of a card with buttons, for its font size. In a short scene they stand in the line of the text. */
const WIDE_CARD = 16.4;
const WIDE_CARD_SHORT = 20;

/** The words of the story stand to the left of the picture. */
function layoutWide(width: number, height: number, words: WordSizes): SceneLayout {
  const short = isShort(width, height);
  const least = short ? LEAST_SHORT : LEAST;
  const scale = short ? height / 46 : Math.min((width * 0.59) / 61, height / 50);
  const [centerX, centerY] = [width * (short ? 0.73 : 0.662), height * 0.565];
  const wall = wallScale(scale);
  const window = { left: -26, right: 26, bottom: 3, top: Math.min(42, 13 + (centerY - 30) / wall) };
  const fontSize = clamp(wall * 1.26, least.fontSize, 21);
  const cardWidth = Math.max(least.cardWidth, wall * 17.8);

  // The names of the parts stand to their right. When they need more room, the parts move to the left.
  const partsZoom = Math.min(1, height / (scale * 57));
  const partsScale = scale * partsZoom * WIDE_SHOTS[PARTS_SHOT].zoom;
  const partNames = Math.min(centerX + 19.6 * partsScale, width - words.partNames - 10);
  const partsShift = (centerX - partNames) / partsScale + 19.6;
  const shots = WIDE_SHOTS.map((shot, i) => (i === PARTS_SHOT ? { ...shot, x: shot.x + partsShift } : shot));
  return {
    width, height, slim: false, short, scale, centerX, centerY, window,
    partsZoom, partNames,
    shelf: { left: -30, right: 31, front: SHELF_FRONT },
    rack: RACK, bell: BELL, socket: SOCKET,
    landscape: { x: centerX, y: centerY - scale * 3, span: spanOf(width * 0.17, width, height) },
    glass: {
      ...sizeOnWall(window, wall),
      frame: 0.8 * wall,
      bar: clamp(wall * 2.7, least.bar, 46),
      fontSize,
      cardWidth,
      cardHeight: clamp(wall * 4.5, least.cardHeight, 74),
      wideCardWidth: Math.max(cardWidth, fontSize * (short ? WIDE_CARD_SHORT : WIDE_CARD)),
      // Its button stays above the toaster.
      form: clamp(Math.min(wall / 11.9, ((window.top - 13) * wall - 62) / 212), least.form, 1.5),
      shortForm: false,
    },
    camera: cameraPath(liftShots(shots, { scale, centerX, centerY, window })),
  };
}

/** The words stand under the picture. */
function layoutSlim(width: number, height: number, words: WordSizes): SceneLayout {
  const short = isShort(width, height);
  const store = words.store + 26;
  const panel = clamp(
    Math.max(words.hero + 40, ...words.captions.map((caption, i) => (i === PARTS_SHOT - 1 ? 0 : caption + 34 + (i ? store : 0)))),
    height * 0.26, height * 0.56,
  );
  const partsPanel = clamp(words.captions[PARTS_SHOT - 1] + 40, panel, height * 0.6);
  const pictureHeight = height - panel + 20;
  const scale = Math.min(width / 33, pictureHeight / 36);
  const [centerX, centerY] = [width / 2, pictureHeight * 0.6];

  // The parts stand on the left, their names in a column beside them.
  const partsRoom = height - partsPanel;
  const partsScale = Math.min((width - words.partNames - 36) / 32.5, (partsRoom - 28) / 52);
  const partsLeft = (width - 32.5 * partsScale - 10 - words.partNames) / 2;
  const shots = SLIM_SHOTS.map((shot, i) => (i !== PARTS_SHOT ? shot : {
    ...shot,
    zoom: partsScale / scale,
    x: (centerX - partsLeft) / partsScale - 14.4,
    y: 19 - (centerY - partsRoom / 2) / partsScale,
  }));

  const wall = wallScale(scale);
  const half = (width / 2 - 14) / wall;
  const window = { left: -half, right: half, bottom: 3, top: 11 + (centerY - 18) / wall };
  const largest = clamp(width / 520, 1, 1.45);
  // Three cards fit above the slices, and the button of the form stays above the toaster.
  const cards = clamp((centerY - 52 - 6.65 * scale) / 160, short ? 0.68 : 0.8, largest);
  const form = (0.86 * (centerY - 18) - 2.675 * scale - 47) / 161;
  const shortForm = form < 0.95;
  const fontSize = 15 * Math.max(short ? 0.9 : 1, cards);
  const onWall = sizeOnWall(window, wall);
  const cardWidth = Math.min(236 * Math.max(0.9, cards), onWall.width - 30);
  return {
    width, height, slim: true, short, scale, centerX, centerY, window,
    partsZoom: 1,
    partNames: partsLeft + 32.5 * partsScale + 10,
    shelf: { left: -44, right: 44, front: SHELF_FRONT },
    rack: RACK, bell: BELL, socket: window.left + 3,
    landscape: { x: width / 2, y: centerY - scale * 3, span: spanOf(width * 0.32, width, height) },
    glass: {
      ...onWall,
      frame: 7,
      bar: 28 * Math.max(0.9, cards),
      fontSize,
      cardWidth,
      cardHeight: 44 * cards,
      wideCardWidth: Math.max(cardWidth, fontSize * (short ? WIDE_CARD_SHORT : WIDE_CARD)),
      form: clamp(shortForm ? (form * 161) / 118 : form, 0.7, largest),
      shortForm,
    },
    camera: cameraPath(liftShots(shots, { scale, centerX, centerY, window })),
    panel: { height: panel, partsHeight: partsPanel },
  };
}

export const layoutStory = (width: number, height: number, words: WordSizes): SceneLayout =>
  isSlim(width, height) ? layoutSlim(width, height, words) : layoutWide(width, height, words);

/** A phone on its side is lower than this. */
const LOW = 440;
/** A phone in the hand is lower than this while the bars of its browser are there. */
const SHORT = 640;

export const isSlim = (width: number, height: number): boolean => width / height < 1.12 || (width < 900 && height >= LOW);
export const isShort = (width: number, height: number): boolean => height < (isSlim(width, height) ? SHORT : LOW);

/** The camera of the small scene in the guide. */
const BAND_SHOT: CameraFrame = { yaw: 20, pitch: 11, zoom: 1, x: 0, y: 13 };
/** Between the window and the edges of the small scene, in pixels. */
const BAND_EDGE = 14;

/** The small scene in the guide. In a wide one the words stand on the wall to the left. */
export function layoutBand(width: number, height: number): SceneLayout {
  const wordsWidth = width > 620 ? clamp(width * 0.41, 300, 480) : 0;
  const half = (width - wordsWidth) / 2;
  const scale = Math.min(height / 41, half / 27);
  const [centerX, centerY] = [wordsWidth + half, height * 0.53];
  const wall = wallScale(scale);

  // The window is as large as the angle of the camera allows.
  const reach = Math.min(37, (half - BAND_EDGE) / wall);
  const window = { left: -reach, right: reach, bottom: 3, top: 13 + (centerY - BAND_EDGE) / wall };
  const camera = new Camera();
  camera.look(cameraPlace(BAND_SHOT, { scale, centerX, centerY }));
  const onScreen = (x: number, y: number) => camera.project([x, y, WALL_Z]);
  for (let n = 0; n < 80 && onScreen(window.right + 1, 20)[0] > width - BAND_EDGE; n++) window.right -= 0.4;
  for (let n = 0; n < 80 && window.left > -46 && onScreen(window.left - 1, 20)[0] > wordsWidth + BAND_EDGE; n++) window.left -= 0.4;
  const top = () => Math.min(onScreen(window.left, window.top + 1)[1], onScreen(window.right, window.top + 1)[1]);
  for (let n = 0; n < 80 && top() < BAND_EDGE; n++) window.top -= 0.3;

  const onWall = sizeOnWall(window, wall);
  const bar = clamp(wall * 3.4, 18, 30);
  const fontSize = 13.5;
  return {
    width, height, slim: false, short: false, scale, centerX, centerY, window,
    partsZoom: 1,
    partNames: width,
    shelf: { left: -(half - 2) / scale, right: (half + 8) / scale, front: SHELF_FRONT },
    rack: RACK, bell: BELL, socket: SOCKET,
    landscape: { x: centerX, y: centerY - scale * 3, span: spanOf(half * 0.55, width, height) },
    glass: {
      ...onWall,
      frame: 0.8 * wall,
      bar,
      fontSize,
      cardWidth: fontSize * 13.6,
      cardHeight: fontSize * 3.15,
      wideCardWidth: fontSize * WIDE_CARD,
      form: clamp((onWall.height - bar - 19) / 213, 0.36, 1),
      shortForm: false,
    },
    camera: stillCamera(BAND_SHOT),
  };
}
