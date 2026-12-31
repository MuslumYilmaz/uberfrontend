import type { Camera } from '../../../engine/camera';
import type { Light } from '../../../engine/light';
import { Point, Vec3, mix } from '../../../engine/math';
import { framePaint, pageTransform, seenThrough } from '../../../engine/page';
import { WALL_Z } from '../../../engine/room';
import type { SceneLayout } from './layout';
import type { SearchLocale } from './rules';
import { PageView, RailwayView, flownOf } from './view';

export interface PageElements {
  readonly glass: HTMLElement;
  readonly field: HTMLElement;
  readonly list: HTMLElement;
  /** The two buttons for the language of the page. */
  readonly locales: Readonly<Record<SearchLocale, HTMLElement>>;
  readonly rows: readonly HTMLElement[];
  readonly pointer: Element & ElementCSSInlineStyle;
}

/** The page on the window: real elements, turned so that they lie on the glass while the camera moves. */
export class Page {
  /** The points of the room under the middle of the box and of the list. */
  readonly fieldPlace: Vec3;
  readonly listPlace: Vec3;
  /** The upper left corner of the page in the room. */
  private readonly corner: Vec3;
  /** The middle of each row, in pixels from the corner. */
  private readonly rowPlaces: readonly Point[];
  private readonly localePlaces: Readonly<Record<SearchLocale, Point>>;

  constructor(private readonly elements: PageElements, private readonly layout: SceneLayout, private readonly camera: Camera) {
    const { glass: size, window } = layout;
    const { glass, field, list, rows, locales } = elements;
    glass.style.width = `${size.width}px`;
    glass.style.height = `${size.height}px`;
    const sizes = { radius: 1.1 * size.scale, frame: size.frame, bar: size.bar, text: size.fontSize, shop: size.shop };
    for (const [name, value] of Object.entries(sizes)) glass.style.setProperty(`--glass-${name}`, `${value.toFixed(1)}px`);

    this.corner = [window.left, window.top, WALL_Z];
    this.fieldPlace = this.pointAt(this.middleOf(field));
    this.listPlace = this.pointAt(this.middleOf(list));
    this.rowPlaces = rows.map((row) => this.middleOf(row));
    this.localePlaces = { en: this.middleOf(locales.en), fr: this.middleOf(locales.fr) };
  }

  /** Turns the page with the camera. */
  follow(light: Light): void {
    const { style } = this.elements.glass;
    style.transform = pageTransform(this.camera, this.corner, this.layout.glass.scale);
    style.setProperty('--glass-paint', framePaint(light));
  }

  /** The rows fly from these places in the room to the list. */
  moveRows({ status, rows, share }: PageView, starts: readonly Vec3[]): void {
    this.elements.rows.forEach(({ style }, i) => {
      const flown = status === 'success' && rows[i] ? flownOf(share, i) : 0;
      style.visibility = flown > 0 ? 'visible' : 'hidden';
      if (flown <= 0) return;
      const moved = 1 - (1 - flown) ** 3;
      const [x, y] = this.rowPlaces[i];
      const [startX, startY] = seenThrough(this.camera, this.corner, this.layout.glass.scale, starts[i]);
      const [left, top] = [mix(startX - x, 0, moved), mix(startY - y, 0, Math.min(1.03, moved + Math.sin(flown * Math.PI) * 0.03))];
      style.transform = flown < 1 ? `translate(${left.toFixed(1)}px,${top.toFixed(1)}px) scale(${mix(0.3, 1, moved).toFixed(3)})` : '';
    });
  }

  /** The hand of the story chooses a language. */
  movePointer(pointer: RailwayView['pointer']): void {
    const { style } = this.elements.pointer;
    style.visibility = pointer?.opacity ? 'visible' : 'hidden';
    if (!pointer?.opacity) return;
    const { fontSize } = this.layout.glass;
    const [x, y] = this.localePlaces[pointer.locale];
    const size = (fontSize / 17) * (1 - pointer.press * 0.12);
    style.opacity = pointer.opacity.toFixed(2);
    style.transform = `translate(${mix(x - fontSize * 6, x, pointer.share).toFixed(1)}px,${mix(y + fontSize * 6, y, pointer.share).toFixed(1)}px) scale(${size.toFixed(3)})`;
  }

  /** In pixels from the corner of the page, before it is turned. */
  private middleOf(part: HTMLElement): Point {
    let [x, y] = [part.offsetWidth / 2, part.offsetHeight / 2];
    for (let at: Element | null = part; at instanceof HTMLElement && at !== this.elements.glass; at = at.offsetParent) {
      x += at.offsetLeft;
      y += at.offsetTop;
    }
    return [x, y];
  }

  private pointAt([x, y]: Point): Vec3 {
    const { scale } = this.layout.glass;
    return [this.corner[0] + x / scale, this.corner[1] - y / scale, WALL_Z];
  }
}
