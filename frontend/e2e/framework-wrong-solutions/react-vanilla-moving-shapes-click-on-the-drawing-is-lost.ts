// Wrong: takes a click on the water or on the box of a fish, but not on the drawing inside it
import { cancelFrame, nextFrame, wantsLessMotion } from './clock';
import { fishPicture, LONGEST_STEP, NEW_FISH, type Fish, type WaterSize } from './tank';

export function swim(fish: readonly Fish[], water: WaterSize, ms: number): Fish[] {
  return fish.map((one) => {
    const [left, speedX] = bounce(one.left, one.speedX, water.width - one.width, ms);
    const [top, speedY] = bounce(one.top, one.speedY, water.height - one.height, ms);
    return { ...one, left, top, speedX, speedY };
  });
}

function bounce(place: number, speed: number, end: number, ms: number): [number, number] {
  if (end <= 0) return [place, speed];
  let next = Math.min(place, end) + (speed * ms) / 1000;
  let v = speed;
  while (next < 0 || next > end) {
    next = next < 0 ? -next : 2 * end - next;
    v = -v;
  }
  return [next, v];
}

export function setUpTank(tank: HTMLElement, firstFish: Fish[]): () => void {
  const water = tank.querySelector<HTMLElement>('.water')!;
  const listeners = new AbortController();
  const { signal } = listeners;
  let fish: Fish[] = [];
  const pictures: HTMLElement[] = [];
  let frame: number | null = null;
  let last: number | null = null;

  const show = (one: Fish, picture: HTMLElement) => {
    picture.style.transform = `translate(${one.left}px, ${one.top}px) scaleX(${one.speedX < 0 ? -1 : 1})`;
  };
  const add = (one: Fish) => {
    const picture = fishPicture(one);
    show(one, picture);
    water.append(picture);
    pictures.push(picture);
    fish.push(one);
  };
  const run = (time: number) => {
    const ms = last === null ? 0 : Math.min(time - last, LONGEST_STEP);
    last = time;
    fish = swim(fish, { width: water.clientWidth, height: water.clientHeight }, ms);
    fish.forEach((one, i) => show(one, pictures[i]));
    frame = nextFrame(run);
  };
  const go = () => {
    if (frame !== null) return;
    last = null;
    frame = nextFrame(run);
  };
  const stop = () => {
    if (frame !== null) cancelFrame(frame);
    frame = null;
  };

  firstFish.forEach(add);
  if (!wantsLessMotion()) go();
  tank.querySelector('.stop')!.addEventListener('click', stop, { signal });
  tank.querySelector('.go')!.addEventListener('click', go, { signal });
  water.addEventListener(
    'click',
    (event) => {
      const target = event.target as Element;
      if (target !== water && !target.classList.contains('fish')) return;
      const glass = water.getBoundingClientRect();
      const left = event.clientX - glass.left - NEW_FISH.width / 2;
      const top = event.clientY - glass.top - NEW_FISH.height / 2;
      add({
        ...NEW_FISH,
        left: Math.max(0, Math.min(left, glass.width - NEW_FISH.width)),
        top: Math.max(0, Math.min(top, glass.height - NEW_FISH.height)),
      });
    },
    { signal },
  );

  return () => {
    stop();
    listeners.abort();
  };
}
