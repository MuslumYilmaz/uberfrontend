import { Camera } from './camera';
import { ColorRamp, blend, colorAt, css, ramp } from './colors';
import { sunAt } from './light';
import { mix, progress, radians, seededRandom, smooth } from './math';

const SKY_TOP = ramp([0, '#86aee6'], [1.4, '#6fb7ec'], [3.4, '#4aa5ea'], [5, '#62aee2'], [6.1, '#6b5aa6'], [6.75, '#392d70'], [7.6, '#12133b'], [11.7, '#12133b'], [12.1, '#86aee6']);
const SKY_MIDDLE = ramp([0, '#ffc6a8'], [1.4, '#bfe0f2'], [3.4, '#98d4f6'], [5, '#ffe2ac'], [6.1, '#f5795a'], [6.75, '#a24c80'], [7.6, '#26245f'], [11.7, '#26245f'], [12.1, '#ffc6a8']);
const SKY_LOW = ramp([0, '#ffe3ae'], [1.4, '#fdeecb'], [3.4, '#e4f6fb'], [5, '#ffeec2'], [6.1, '#ffc868'], [6.75, '#f0805a'], [7.6, '#5a4596'], [11.7, '#5a4596'], [12.1, '#ffe3ae']);
const MOUNTAINS = ramp([0, '#b99fd0'], [1.4, '#a9c3df'], [3.4, '#93c4e2'], [5, '#a9b6c9'], [6.1, '#a85f86'], [6.75, '#5b3777'], [7.6, '#332b69'], [11.7, '#332b69'], [12.1, '#b99fd0']);
const HILLS = ramp([0, '#8fb79b'], [1.4, '#8ccc95'], [3.4, '#7fd08c'], [5, '#a3c66f'], [6.1, '#9a5a5d'], [6.75, '#472d62'], [7.6, '#221f51'], [11.7, '#221f51'], [12.1, '#8fb79b']);
const WOODS = ramp([0, '#5f9582'], [1.4, '#4fa57a'], [3.4, '#43ab72'], [5, '#6b9b4e'], [6.1, '#6b3f55'], [6.75, '#332350'], [7.6, '#181740'], [11.7, '#181740'], [12.1, '#5f9582']);
const GARDEN = ramp([0, '#437a70'], [1.4, '#37875f'], [3.4, '#2f8f5d'], [5, '#4f8140'], [6.1, '#4d2d48'], [6.75, '#251a40'], [7.6, '#0f1030'], [11.7, '#0f1030'], [12.1, '#437a70']);
const CLOUDS = ramp([0, '#fff1e4'], [1.4, '#ffffff'], [3.4, '#ffffff'], [5, '#fff3dc'], [6.1, '#ffb48f'], [6.75, '#8c5a8c'], [7.6, '#322d66'], [11.7, '#322d66'], [12.1, '#fff1e4']);
const SUN_DISC: ColorRamp = ramp([0, '#fff2c4'], [3.4, '#fffdf0'], [5, '#fff0b0'], [6.2, '#ffd667']);

/** The view is drawn on a sheet of 1600 by 900 with room to spare on every side. */
const SHEET_WIDTH = 1600;
const SHEET_HEIGHT = 900;
const HORIZON = 500;
const LEFT = -900;
const RIGHT = 2500;
const BOTTOM = 1400;

const hillAt = (x: number) => HORIZON + 34 - 34 * Math.sin(x / 210 + 0.6) - 20 * Math.sin(x / 97 + 2);
const woodAt = (x: number) => HORIZON + 92 - 30 * Math.sin(x / 260 + 2.4) - 13 * Math.sin(x / 120);
const gardenAt = (x: number) => HORIZON + 168 - 26 * Math.sin(x / 330 + 4.4) - 10 * Math.sin(x / 140 + 1);

function ground(heightAt: (x: number) => number): Path2D {
  const path = new Path2D();
  path.moveTo(LEFT, BOTTOM);
  for (let x = LEFT; x <= RIGHT; x += 14) path.lineTo(x, heightAt(x));
  path.lineTo(RIGHT, BOTTOM);
  path.closePath();
  return path;
}

function mountains(): Path2D {
  const path = new Path2D();
  const random = seededRandom(23);
  path.moveTo(LEFT, BOTTOM);
  let peak = true;
  for (let x = LEFT; x <= RIGHT; x += 70 + random() * 90) {
    path.lineTo(x, peak ? HORIZON - 60 - random() * 120 : HORIZON - 4 - random() * 34);
    peak = !peak;
  }
  path.lineTo(RIGHT, BOTTOM);
  path.closePath();
  return path;
}

function trees(heightAt: (x: number) => number, seed: number, count: number, low: number, high: number, tall = false): Path2D {
  const path = new Path2D();
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = -880 + random() * 3340;
    const y = heightAt(x) + 6;
    const size = mix(low, high, random());
    if (tall) {
      path.moveTo(x, y - size * 1.9);
      path.bezierCurveTo(x + size * 0.44, y - size * 1.1, x + size * 0.36, y, x, y);
      path.bezierCurveTo(x - size * 0.36, y, x - size * 0.44, y - size * 1.1, x, y - size * 1.9);
    } else {
      path.moveTo(x + size * 0.5, y - size * 0.9);
      path.arc(x, y - size * 0.9, size * 0.5, 0, 7);
      path.rect(x - size * 0.06, y - size * 0.6, size * 0.12, size * 0.7);
    }
  }
  return path;
}

function cloud(...puffs: (readonly [x: number, radius: number])[]): Path2D {
  const path = new Path2D();
  for (const [x, radius] of puffs) {
    path.moveTo(x + radius, 0);
    path.arc(x, 0, radius, Math.PI, 0);
    path.rect(x - radius, -0.5, radius * 2, 1);
  }
  return path;
}

interface Cloud {
  readonly path: Path2D;
  readonly x: number;
  readonly y: number;
  readonly speed: number;
  readonly scale: number;
}

interface Star {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly light: number;
}

/** The size of the scene, and where in it the view has its middle. */
export interface ViewLayout {
  readonly width: number;
  readonly height: number;
  readonly slim: boolean;
  /** `span` is the way of the sun, from the middle to the side. */
  readonly landscape: { readonly x: number; readonly y: number; readonly span: number };
}

/** What the window looks out on, from sunrise to the next morning. */
export class Landscape {
  private readonly mountains = mountains();
  private readonly hill = ground(hillAt);
  private readonly wood = ground(woodAt);
  private readonly garden = ground(gardenAt);
  private readonly hillTrees = trees(hillAt, 5, 74, 20, 38);
  private readonly woodTrees = trees(woodAt, 11, 90, 30, 62, true);
  private readonly gardenTrees = trees(gardenAt, 41, 46, 50, 92);
  private readonly clouds: readonly Cloud[] = [
    { path: cloud([-70, 26], [-30, 44], [22, 34], [62, 20]), x: 300, y: 190, speed: 0.3, scale: 1 },
    { path: cloud([-46, 20], [-8, 36], [36, 24]), x: 720, y: 120, speed: 0.34, scale: 0.8 },
    { path: cloud([-80, 24], [-36, 40], [20, 52], [74, 28]), x: 1130, y: 215, speed: 0.5, scale: 0.9 },
    { path: cloud([-40, 18], [0, 30], [36, 18]), x: 520, y: 300, speed: 0.22, scale: 0.7 },
    { path: cloud([-46, 20], [-8, 36], [36, 24]), x: 1500, y: 150, speed: 0.4, scale: 1.1 },
  ];
  private readonly stars: readonly Star[] = (() => {
    const random = seededRandom(77);
    return Array.from({ length: 230 }, () => ({
      x: -700 + random() * 3000,
      y: -160 + random() * 640,
      radius: 0.6 + random() ** 3 * 2,
      light: random(),
    }));
  })();

  /** `outside` is the moment when the kitchen is gone and the view fills the whole scene. */
  draw(ctx: CanvasRenderingContext2D, time: number, layout: ViewLayout, camera: Camera, outside: boolean): void {
    const { width, height, slim, landscape: { x: centerX, y: centerY, span } } = layout;
    const page = ctx.getTransform();
    const scale = Math.max(width / SHEET_WIDTH, height / SHEET_HEIGHT) * (slim ? 1.05 : 1);
    const turnX = Math.tan(camera.yaw) * 300 * scale;
    const turnY = -(camera.pitch - radians(14)) * 260 * scale;
    // Near things move more than far ones when the camera turns.
    const layer = (depth: number) => {
      ctx.setTransform(page);
      ctx.translate(centerX + turnX * depth - (SHEET_WIDTH / 2) * scale, centerY + turnY * depth - HORIZON * scale);
      ctx.scale(scale, scale);
    };

    const sky = ctx.createLinearGradient(0, centerY - 470 * scale, 0, centerY + 20 * scale);
    sky.addColorStop(0, css(colorAt(time, SKY_TOP)));
    sky.addColorStop(0.62, css(colorAt(time, SKY_MIDDLE)));
    sky.addColorStop(1, css(colorAt(time, SKY_LOW)));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const night = progress(time, 6.7, 7.5) * (1 - progress(time, 11.7, 12));
    if (night > 0) {
      layer(1);
      const left = centerX + turnX - (SHEET_WIDTH / 2) * scale;
      const top = centerY + turnY - HORIZON * scale;
      ctx.fillStyle = '#fff';
      for (const star of this.stars) {
        // A star between the words would read as a full stop.
        const behindWords = outside && !slim && left + star.x * scale < width * 0.36
          && Math.abs(top + star.y * scale - height * 0.4) < height * 0.28;
        if (behindWords) continue;
        ctx.globalAlpha = night * (0.35 + 0.65 * star.light);
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = night;
      this.drawMoon(ctx, SHEET_WIDTH / 2 + span * 0.42, 140);
      ctx.globalAlpha = 1;
    }
    const flight = progress(time, 10.74, 11.1);
    if (flight > 0 && flight < 1) {
      layer(1);
      this.drawShootingStar(ctx, SHEET_WIDTH / 2 + span * 2.3 - flight * 900, -10 + flight * 210, flight);
    }
    if (time < 7 || time > 11.6) {
      layer(1);
      this.drawSun(ctx, time, span);
    }

    ctx.fillStyle = css(colorAt(time, CLOUDS), 0.92);
    for (const { path, x, y, speed, scale: size } of this.clouds) {
      layer(0.96);
      ctx.translate(x + time * 46 * speed, y);
      ctx.scale(size, size);
      ctx.fill(path);
    }
    const hills = colorAt(time, HILLS);
    const woods = colorAt(time, WOODS);
    const rows: readonly (readonly [depth: number, paint: string, ...paths: Path2D[]])[] = [
      [0.9, css(colorAt(time, MOUNTAINS)), this.mountains],
      [0.78, css(hills), this.hill],
      [0.78, css(blend(hills, woods, 0.55)), this.hillTrees],
      [0.62, css(woods), this.woodTrees, this.wood],
      [0.42, css(colorAt(time, GARDEN)), this.gardenTrees, this.garden],
    ];
    for (const [depth, paint, ...paths] of rows) {
      layer(depth);
      ctx.fillStyle = paint;
      for (const path of paths) ctx.fill(path);
    }
    ctx.setTransform(page);
  }

  private drawMoon(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(220,196,150,.5)';
    for (const [dx, dy, radius] of [[-10, -8, 7], [12, 4, 5], [-4, 14, 4]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, radius, 0, 7);
      ctx.fill();
    }
  }

  private drawShootingStar(ctx: CanvasRenderingContext2D, x: number, y: number, flight: number): void {
    const tail = ctx.createLinearGradient(x, y, x + 190, y - 44);
    tail.addColorStop(0, 'rgba(255,255,255,.95)');
    tail.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = Math.min(1, flight * 6, (1 - flight) * 5);
    ctx.strokeStyle = tail;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 190, y - 44);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** The sun sets at 7. The one that comes up at the end is the next day's. */
  private drawSun(ctx: CanvasRenderingContext2D, time: number, span: number): void {
    const nextDay = time > 11.6;
    const hour = nextDay ? 0 : time;
    const { across, elevation } = sunAt(hour);
    const risen = nextDay ? mix(-14, elevation, smooth(progress(time, 11.7, 12.2))) : elevation;
    const x = SHEET_WIDTH / 2 + across * span;
    const y = HORIZON - 14 - (risen / 50) * 380;
    ctx.globalAlpha = nextDay ? progress(time, 11.7, 12) : 1;
    const glow = ctx.createRadialGradient(x, y, 10, x, y, 420);
    glow.addColorStop(0, 'rgba(255,236,180,.85)');
    glow.addColorStop(0.25, 'rgba(255,214,140,.36)');
    glow.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 430, y - 430, 860, 860);
    ctx.fillStyle = css(colorAt(hour, SUN_DISC));
    ctx.beginPath();
    ctx.arc(x, y, mix(46, 78, progress(hour, 4.6, 6.3)), 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
