// Wrong: adds a fish for every pointer that goes up on the water, also when it went down somewhere else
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
  return fish.map((one) => {
    const [left, speedX] = between(one.left, one.speedX, water.width - one.width, ms);
    const [top, speedY] = between(one.top, one.speedY, water.height - one.height, ms);
    return { ...one, left, top, speedX, speedY };
  });
}

export function setUpTank(tank: HTMLElement, firstFish: Fish[]): () => void {
  const water = tank.querySelector<HTMLElement>('.water')!;
  const listeners = new AbortController();
  const { signal } = listeners;
  let fish: Fish[] = [];
  const pictures: HTMLElement[] = [];
  let waiting: number | null = null;
  let last: number | null = null;

  function show(one: Fish, picture: HTMLElement) {
    picture.style.transform = `translate(${one.left}px, ${one.top}px) scaleX(${one.speedX < 0 ? -1 : 1})`;
  }
  function add(one: Fish) {
    const picture = fishPicture(one);
    show(one, picture);
    water.append(picture);
    pictures.push(picture);
    fish = [...fish, one];
  }
  function run(time: number) {
    const ms = last === null ? 0 : Math.min(time - last, LONGEST_STEP);
    last = time;
    fish = swim(fish, { width: water.clientWidth, height: water.clientHeight }, ms);
    fish.forEach((one, i) => show(one, pictures[i]));
    waiting = nextFrame(run);
  }
  function go() {
    if (waiting !== null) return;
    last = null;
    waiting = nextFrame(run);
  }
  function stop() {
    if (waiting !== null) cancelFrame(waiting);
    waiting = null;
  }
  function release(event: PointerEvent) {
    const glass = water.getBoundingClientRect();
    add({
      ...NEW_FISH,
      left: Math.max(0, Math.min(event.clientX - glass.left - NEW_FISH.width / 2, glass.width - NEW_FISH.width)),
      top: Math.max(0, Math.min(event.clientY - glass.top - NEW_FISH.height / 2, glass.height - NEW_FISH.height)),
    });
  }

  firstFish.forEach(add);
  if (!wantsLessMotion()) go();
  tank.querySelector('.stop')!.addEventListener('click', stop, { signal });
  tank.querySelector('.go')!.addEventListener('click', go, { signal });
  water.addEventListener('pointerup', release, { signal });

  return () => {
    stop();
    listeners.abort();
  };
}