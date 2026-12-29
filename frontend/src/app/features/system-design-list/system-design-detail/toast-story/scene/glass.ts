import { Camera } from './camera';
import { css } from './colors';
import { Kitchen } from './kitchen';
import { SceneLayout } from './layout';
import { Light } from './light';
import { Point, Vec3, clamp, mix } from './math';
import { WALL_Z, slotX } from './sizes';

export interface GlassElements {
  readonly glass: HTMLElement;
  readonly form: HTMLElement;
  readonly save: HTMLElement;
  readonly pointer: Element & ElementCSSInlineStyle;
  readonly spots: readonly HTMLElement[];
}

/** How a card comes and goes. */
export interface CardMove {
  readonly slot: number;
  /** Its place on the page, from the top. */
  readonly place: number;
  readonly wide: boolean;
  /** 0 before it comes up, 1 when it is in its place. */
  readonly arrived: number;
  /** 1 when it is gone. */
  readonly gone: number;
  /** Pixels below its place. */
  readonly shift?: number;
}

/** Cards rise from this height above the slots. */
const CARD_START_Y = 27;

/** The page on the window: real elements, turned so that they lie on the glass while the camera moves. */
export class Glass {
  visible = false;
  /** The middle of the button of the form, in pixels from the corner of the glass. */
  save: Point = [0, 0];

  constructor(
    private readonly elements: GlassElements,
    private readonly layout: SceneLayout,
    private readonly camera: Camera,
    private readonly kitchen: Kitchen,
  ) {
    const { glass, slim } = layout;
    const { style, classList } = elements.glass;
    style.width = `${glass.width}px`;
    style.height = `${glass.height}px`;
    const sizes = {
      radius: 1.1 * glass.scale, frame: glass.frame, bar: glass.bar, text: glass.fontSize,
      'card-width': glass.cardWidth, 'card-height': glass.cardHeight, 'wide-card-width': glass.wideCardWidth,
    };
    for (const [name, size] of Object.entries(sizes)) style.setProperty(`--glass-${name}`, `${size.toFixed(1)}px`);
    style.setProperty('--glass-form', glass.form.toFixed(3));
    classList.toggle('glass--short-form', glass.shortForm);

    const { form, save } = elements;
    // A slim form is scaled around its middle, the other one around its left corner.
    const origin = slim ? form.offsetWidth / 2 : 0;
    this.save = [
      form.offsetLeft + origin + (save.offsetLeft + save.offsetWidth / 2 - origin) * glass.form,
      form.offsetTop + (save.offsetTop + save.offsetHeight / 2) * glass.form,
    ];
  }

  /** The place of a card on the page. */
  spot(place: number): Point {
    const { slim, glass } = this.layout;
    return slim
      ? [(glass.width - glass.cardWidth) / 2, glass.bar + 10 + place * (glass.cardHeight + 8)]
      : [glass.width - glass.cardWidth - glass.scale * 1.5, glass.bar + glass.scale * 1.4 + place * (glass.cardHeight + glass.scale * 0.95)];
  }

  /** The point of the room that lies under a pixel of the page. */
  pointAt(x: number, y: number): Vec3 {
    const { window, glass } = this.layout;
    return this.kitchen.place(window.left + x / glass.scale, window.top - y / glass.scale, WALL_Z + 0.05);
  }

  /** Turns the page with the camera. `inSight` is false while the kitchen is gone. */
  follow(inSight: boolean, light: Light): void {
    const { camera, elements: { glass } } = this;
    const { window, glass: { scale } } = this.layout;
    const corners = this.kitchen.windowCorners();
    this.visible = inSight && corners.every((corner) => camera.depth(corner) >= 22);
    glass.style.visibility = this.visible ? 'visible' : 'hidden';
    if (!this.visible) return;

    const [x, y, z] = this.kitchen.place(window.left, window.top, WALL_Z);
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
    glass.style.transform = `matrix3d(${matrix.map((value) => (value / depth).toFixed(7)).join(',')})`;
    const [red, green, blue] = light.tint([255, 252, 245], 0, 0.12, 0.95);
    glass.style.setProperty('--glass-paint', css([Math.min(255, red * 1.08), Math.min(255, green * 1.08), Math.min(255, blue * 1.08)]));
  }

  /** `form` and `spots` are opacities. */
  showPage(form: number, spots: number): void {
    this.elements.form.style.opacity = String(form);
    this.elements.spots.forEach((spot, place) => {
      const [x, y] = this.spot(place);
      spot.style.opacity = String(spots);
      spot.style.transform = `translate(${x}px,${y}px)`;
    });
  }

  /** A card flies from its slice to its place on the page. */
  moveCard(card: HTMLElement, { slot, place, wide, arrived, gone, shift = 0 }: CardMove): void {
    if (arrived <= 0 || gone >= 1) {
      card.style.visibility = 'hidden';
      return;
    }
    const { slim, glass } = this.layout;
    const [startX, startY] = this.seenThrough([slotX(slot), CARD_START_Y, 0]);
    const [x, y] = this.spot(place);
    const moved = 1 - (1 - arrived) ** 3;
    const bounce = moved + Math.sin(arrived * Math.PI) * 0.12;
    const wider = wide ? (glass.wideCardWidth - glass.cardWidth) * (slim ? 0.5 : 1) : 0;
    const left = mix(startX - glass.cardWidth / 2, x - wider, moved) + gone * 46;
    const top = mix(startY - glass.cardHeight / 2, y + shift, bounce);
    card.style.visibility = 'visible';
    card.style.opacity = String(Math.min(1, arrived * 4) * (1 - gone));
    card.style.transform = `translate(${left.toFixed(1)}px,${top.toFixed(1)}px) scale(${mix(0.4, 1, moved).toFixed(3)}) rotate(${((1 - moved) * -12).toFixed(1)}deg)`;
  }

  /** The hand of the story: first it presses Save, later it closes toast 2. `press` goes to 1 while it holds the button. */
  movePointer(at: Point, opacity: number, press: number): void {
    const { pointer, save } = this.elements;
    save.style.transform = `scale(${1 - 0.08 * press})`;
    pointer.style.visibility = opacity > 0 && this.visible ? 'visible' : 'hidden';
    if (opacity <= 0) return;
    const size = this.layout.slim ? 1 : clamp(this.layout.glass.scale / 12, 0.9, 1.4);
    pointer.style.opacity = String(opacity);
    pointer.style.transform = `translate(${at[0]}px,${at[1]}px) scale(${size})`;
  }

  /** The pixel of the page behind which the eye sees a point of the room. */
  private seenThrough(point: Vec3): Point {
    const { camera, kitchen: { offset } } = this;
    const { window, glass } = this.layout;
    const share = (WALL_Z + offset[2] - camera.z) / (point[2] - camera.z);
    const x = camera.x + (point[0] - camera.x) * share - offset[0];
    const y = camera.y + (point[1] - camera.y) * share - offset[1];
    return [(x - window.left) * glass.scale, (window.top - y) * glass.scale];
  }
}
