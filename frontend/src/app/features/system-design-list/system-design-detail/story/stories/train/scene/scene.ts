import { Backdrop } from '../../../engine/backdrop';
import { Brush } from '../../../engine/brush';
import { Camera } from '../../../engine/camera';
import { hex } from '../../../engine/colors';
import { LabelPlace, Labels } from '../../../engine/labels';
import { Landscape } from '../../../engine/landscape';
import { Light } from '../../../engine/light';
import { Vec3, clamp, mix } from '../../../engine/math';
import { roundRect } from '../../../engine/shapes';
import { cameraAt, cameraPlace } from '../../../engine/shots';
import type { Moment } from '../../../story.model';
import type { LabelId } from './labels';
import type { SceneLayout } from './layout';
import { Page, PageElements } from './page';
import { toneOf } from './shop';
import {
  BOARD, SHED, SHED_CORNERS, TOWER, TOWER_CORNERS, bayPlace, drawBoard, drawPlatform, drawShed, drawTower,
} from './station';
import { BACK_Z, FRONT_Z, HILL_CORNERS, PORTAL_X, SIGNAL, drawHill, drawPortal, drawPuff, drawSignal, drawTrack } from './track';
import { Car, PLATFORM_PARCELS, carCorners, carsOf, drawCar, drawParcel } from './train';
import type { RailwayView } from './view';

export interface SceneElements extends PageElements {
  /** The wall and the view. The page on the glass lies between the two canvases. */
  readonly back: HTMLCanvasElement;
  readonly front: HTMLCanvasElement;
  readonly labels: ReadonlyMap<LabelId, HTMLElement>;
}

/** The small scene in the guide shows one evening, with the lamp on. */
const BAND_DAY = 6.74;
const BAND_LIGHT = 0.9;

const MAT = hex('#8fcbb0');
const MAT_EDGE = hex('#6fb197');
const MAT_BACK = -9.6;

/** The room of the railway. */
class PlayRoom extends Backdrop<SceneLayout> {
  protected override readonly lowestSun = 0.42;

  protected override drawCloth(brush: Brush): void {
    const { left, right, front } = this.layout.mat;
    brush.shape(roundRect((x, z) => [x, 0.02, z], left, MAT_BACK, right, front, 4), brush.tint(MAT_EDGE, 0, 1, 0));
    brush.shape(roundRect((x, z) => [x, 0.12, z], left + 0.35, MAT_BACK + 0.3, right - 0.35, front - 0.45, 3.8), brush.tint(MAT, 0, 1, 0));
  }
}

/** Draws one moment: a toy railway in front of a window. Everything here follows from the view. */
export class RailwayScene {
  private readonly camera = new Camera();
  private readonly light = new Light();
  private readonly landscape = new Landscape();
  private readonly back: Brush;
  private readonly front: Brush;
  private readonly room: PlayRoom;
  private readonly page: Page;
  private readonly labels: Labels<LabelId>;

  constructor(
    private readonly elements: SceneElements,
    private readonly layout: SceneLayout,
    pixelRatio: number,
    font: string,
  ) {
    const brush = (canvas: HTMLCanvasElement): Brush => {
      canvas.width = Math.round(layout.width * pixelRatio);
      canvas.height = Math.round(layout.height * pixelRatio);
      const ctx = canvas.getContext('2d')!;
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      return new Brush(ctx, this.camera, this.light, font);
    };
    this.back = brush(elements.back);
    this.front = brush(elements.front);
    this.room = new PlayRoom(layout);
    this.page = new Page(elements, layout, this.camera);
    this.labels = new Labels(elements.labels, layout.width, layout.height);
  }

  /** `small` is the scene in the guide. */
  draw({ time, seconds, sway, still }: Moment, view: RailwayView, small: boolean): void {
    const { layout, camera, light, room, page, front: brush } = this;
    const place = cameraPlace(cameraAt(time, layout.camera), layout, 1, sway);
    const unit = place.focal / place.distance;
    const day = small ? BAND_DAY : time;
    camera.look(place);
    light.set(small ? BAND_LIGHT : time, camera);

    room.drawWall(this.back, day, () => this.landscape.draw(this.back.ctx, day, layout, camera, false));
    brush.ctx.clearRect(0, 0, layout.width, layout.height);
    room.drawShelf(brush, day);

    const cars = view.trains.flatMap(carsOf);
    const shade = 0.2 - 0.06 * light.night;
    for (const corners of [HILL_CORNERS, TOWER_CORNERS, SHED_CORNERS]) room.drawShadow(brush, corners, shade);
    drawTrack(brush, unit, view.branch);
    for (const car of cars) if (car.lift < 24) room.drawShadow(brush, carCorners(car), shade * (1 - car.lift / 24));

    // Steam stands still when the reader asked for less motion.
    this.drawThings(view, cars, still ? 1 : seconds, unit);

    page.follow(light);
    page.moveRows(view.page, view.page.from === 'shed' ? this.parcelsInShed(view) : PLATFORM_PARCELS);
    page.movePointer(view.pointer);
    if (!small) this.showLabels(view);
  }

  /** From the back of the room to the front. */
  private drawThings(view: RailwayView, cars: readonly Car[], seconds: number, unit: number): void {
    const { camera, layout, front: brush } = this;
    drawHill(brush);
    const far = (x: number, z: number) => camera.depth([x, 2, z]);
    // Seen from the left, a car stands in front of the mouth that it comes out of.
    const mouth = camera.x < PORTAL_X ? 9 : -9;
    const things: (readonly [depth: number, draw: () => void])[] = [
      [far(PORTAL_X, BACK_Z) + mouth, () => drawPortal(brush, BACK_Z)],
      [far(PORTAL_X, FRONT_Z) + mouth, () => drawPortal(brush, FRONT_Z)],
      [far(...TOWER), () => drawTower(brush, view.tower, unit)],
      [far(BOARD[0], BOARD[2]), () => drawBoard(brush, view.board.number, view.board.flip)],
      [far(SHED.x, SHED.z), () => drawShed(brush, view.bays)],
      [far(...SIGNAL), () => drawSignal(brush, view.red, view.green, unit)],
      [far(-5, 5.3), () => drawPlatform(brush)],
      [far(PORTAL_X, BACK_Z) - 0.5, () => drawPuff(brush, view.puff, unit)],
      ...cars.map((car) => [far(car.pose.x, car.pose.z), () => drawCar(brush, car, seconds, unit)] as const),
    ];
    if (!layout.slim) things.push([far(-27.6, 9), () => this.room.drawPlant(brush, -27.6, 9, 0.56)]);
    for (const [, draw] of things.sort((a, b) => b[0] - a[0])) draw();

    for (const { n, bay, share } of view.copies) {
      const [from, to] = [PLATFORM_PARCELS[1], bayPlace(bay)];
      const [x, y, z] = [mix(from[0], to[0], share), mix(from[1], to[1], share) + Math.sin(share * Math.PI) * 9, mix(from[2], to[2], share)];
      drawParcel(brush, (dx, dy, dz) => [x + dx, y + dy, z + dz], toneOf(n), mix(1, 0.7, share));
    }
  }

  private parcelsInShed({ bays, state }: RailwayView): readonly Vec3[] {
    const [x, y, z] = bayPlace(Math.max(0, bays.findIndex((entry) => entry?.label === state.shownKey)));
    return [[x - 0.8, y, z], [x + 0.8, y, z], [x, y + 1.4, z]];
  }

  private showLabels({ labels: shown, tower: { wait } }: RailwayView): void {
    const { camera, page, layout: { slim, short } } = this;
    const narrow = slim || short;
    const at = (x: number, y: number, z: number) => camera.project([x, y, z]);
    const places: Readonly<Record<LabelId, readonly [place: ReturnType<typeof at>, how?: LabelPlace]>> = {
      wait: [at(TOWER[0] - 4.4, 11.6, 2), { anchor: [1, 0.5], offset: [-4, 0], text: wait === null ? undefined : `wait ${Math.ceil(clamp(wait) * 300)} ms` }],
      server: [at(23, 14.6, 2)],
      abort: [at(SIGNAL[0], 10.8, SIGNAL[1]), { anchor: [narrow ? 0.2 : 0.5, 1], offset: [0, -4] }],
      late: [at(-13, 11.6, BACK_Z), { anchor: [slim ? 0.35 : 0.5, 1] }],
      away: [at(-19, 10.5, BACK_Z), { anchor: [0.4, 1] }],
      copy: [at(SHED.x - 2, 14, 2)],
      misfit: [at(SHED.x - 0.4, 9.6, 1), { anchor: [0, 1] }],
      fit: [at(SHED.x - 0.4, 9.6, 1), { anchor: [0, 1], text: slim ? 'it fits' : undefined }],
      missing: [at(PORTAL_X - 3, 9.4, BACK_Z), { anchor: [0.7, 1] }],
      box: [camera.project(page.fieldPlace), { anchor: [0.5, 0.5] }],
      list: [camera.project(page.listPlace), { anchor: [0.5, 0.3] }],
      controller: [at(TOWER[0], 5.4, 5), { anchor: [narrow ? 0.85 : 0.62, 0.5] }],
      cache: [at(SHED.x, 2.6, 4), { anchor: [0.4, 0.5] }],
      search: [at(22.5, narrow ? 13 : 8, narrow ? 2 : 8), { anchor: [slim ? 0.7 : 0.5, 0.5] }],
    };
    for (const id of this.elements.labels.keys()) this.labels.show(id, places[id][0], shown[id] ?? 0, places[id][1]);
  }
}
