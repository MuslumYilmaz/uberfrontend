import { mix } from './math';

export type Rgb = readonly [red: number, green: number, blue: number];
/** A colour that changes over the day. */
export type ColorRamp = readonly (readonly [time: number, color: Rgb])[];

export const WHITE: Rgb = [255, 255, 255];

export function hex(value: string): Rgb {
  const channel = (start: number) => parseInt(value.slice(start, start + 2), 16);
  return [channel(1), channel(3), channel(5)];
}

export function css([red, green, blue]: Rgb, alpha = 1): string {
  const channels = `${Math.round(red)},${Math.round(green)},${Math.round(blue)}`;
  return alpha >= 1 ? `rgb(${channels})` : `rgba(${channels},${alpha.toFixed(3)})`;
}

export const blend = (from: Rgb, to: Rgb, share: number): Rgb => [
  mix(from[0], to[0], share),
  mix(from[1], to[1], share),
  mix(from[2], to[2], share),
];

export const ramp = (...stops: (readonly [time: number, color: string])[]): ColorRamp =>
  stops.map(([time, color]) => [time, hex(color)]);

export function colorAt(time: number, stops: ColorRamp): Rgb {
  if (time <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [from, start] = stops[i - 1];
    const [to, end] = stops[i];
    if (time <= to) return blend(start, end, (time - from) / (to - from));
  }
  return stops[stops.length - 1][1];
}
