// Wrong: uses the height that the water had at the start for every click
import { cancelFrame, nextFrame, wantsLessMotion } from './clock';
import { fishPicture, LONGEST_STEP, NEW_FISH, type Fish, type WaterSize } from './tank';

function between(place: number, speed: number, end: number, ms: number): [number, number] {
  if (end <= 0) return [place, speed];
  let p = Math.min(place, end) + (speed * ms) / 1000;
  let v = speed;
  while (p < 0 || p > end) {
    p = p < 0 ? -p : 2 * end - p;
    v = -v;
  }
  return [p, v];
}

export function swim(fish: readonly Fish[], water: WaterSize, ms: number): Fish[] {
  return fish.map((f) => {
    const [left, speedX] = between(f.left, f.speedX, water.width - f.width, ms);
    const [top, speedY] = between(f.top, f.speedY, water.height - f.height, ms);
    return { ...f, left, top, speedX, speedY };
  });
}

export function setUpTank(tank: HTMLElement, firstFish: Fish[]): () => void {
  const water = tank.querySelector<HTMLElement>('.water')!;
  const startHeight = water.clientHeight;
  const listeners = new AbortController();
  const { signal } = listeners;
  let fish: Fish[] = [];
  const pictures: HTMLElement[] = [];
  let waiting: number | null = null;
  let last: number | null = null;

  const show = (f: Fish, picture: HTMLElement) => {
    picture.style.transform = `translate(${f.left}px, ${f.top}px) scaleX(${f.speedX < 0 ? -1 : 1})`;
  };
  const add = (f: Fish) => {
    const picture = fishPicture(f);
    show(f, picture);
    water.append(picture);
    pictures.push(picture);
    fish = [...fish, f];
  };
  const run = (time: number) => {
    const ms = last === null ? 0 : Math.min(time - last, LONGEST_STEP);
    last = time;
    fish = swim(fish, { width: water.clientWidth, height: water.clientHeight }, ms);
    fish.forEach((f, i) => show(f, pictures[i]));
    waiting = nextFrame(run);
  };
  const go = () => {
    if (waiting !== null) return;
    last = null;
    waiting = nextFrame(run);
  };
  const stop = () => {
    if (waiting !== null) cancelFrame(waiting);
    waiting = null;
  };

  firstFish.forEach(add);
  if (!wantsLessMotion()) go();
  tank.querySelector('.stop')!.addEventListener('click', stop, { signal });
  tank.querySelector('.go')!.addEventListener('click', go, { signal });
  water.addEventListener(
    'click',
    (event) => {
      const box = water.getBoundingClientRect();
      const x = event.clientX - box.left - NEW_FISH.width / 2;
      const y = event.clientY - box.top - NEW_FISH.height / 2;
      add({
        ...NEW_FISH,
        left: Math.max(0, Math.min(x, water.clientWidth - NEW_FISH.width)),
        top: Math.max(0, Math.min(y, startHeight - NEW_FISH.height)),
      });
    },
    { signal },
  );

  return () => {
    stop();
    listeners.abort();
  };
}
