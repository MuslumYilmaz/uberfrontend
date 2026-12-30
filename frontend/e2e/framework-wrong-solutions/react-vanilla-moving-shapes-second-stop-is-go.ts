// Wrong: a second press on Stop lets the fish swim again
import { cancelFrame, nextFrame, wantsLessMotion } from './clock';
import { fishPicture, LONGEST_STEP, NEW_FISH, type Fish, type WaterSize } from './tank';

export function swim(fish: readonly Fish[], water: WaterSize, ms: number): Fish[] {
  return fish.map((one) => {
    const [left, speedX] = swimBetween(one.left, one.speedX, water.width - one.width, ms);
    const [top, speedY] = swimBetween(one.top, one.speedY, water.height - one.height, ms);
    return { ...one, left, top, speedX, speedY };
  });
}

function swimBetween(place: number, speed: number, end: number, ms: number): [number, number] {
  if (end <= 0) return [place, speed];
  let at = Math.min(place, end) + (speed * ms) / 1000;
  let v = speed;
  while (at < 0 || at > end) {
    at = at < 0 ? -at : 2 * end - at;
    v = -v;
  }
  return [at, v];
}

export function setUpTank(tank: HTMLElement, firstFish: Fish[]): () => void {
  const water = tank.querySelector<HTMLElement>('.water')!;
  const listeners = new AbortController();
  const { signal } = listeners;
  let fish: Fish[] = [];
  const pictures: HTMLElement[] = [];
  let waiting: number | null = null;
  let lastTime: number | null = null;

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

  function runFrame(time: number) {
    const ms = lastTime === null ? 0 : Math.min(time - lastTime, LONGEST_STEP);
    lastTime = time;
    fish = swim(fish, { width: water.clientWidth, height: water.clientHeight }, ms);
    fish.forEach((one, index) => show(one, pictures[index]));
    waiting = nextFrame(runFrame);
  }

  function go() {
    if (waiting !== null) return;
    lastTime = null;
    waiting = nextFrame(runFrame);
  }

  function toggle() {
    if (waiting === null) {
      go();
      return;
    }
    cancelFrame(waiting);
    waiting = null;
  }

  function addAtPointer(event: MouseEvent) {
    const glass = water.getBoundingClientRect();
    const left = event.clientX - glass.left - NEW_FISH.width / 2;
    const top = event.clientY - glass.top - NEW_FISH.height / 2;
    add({
      ...NEW_FISH,
      left: Math.max(0, Math.min(left, glass.width - NEW_FISH.width)),
      top: Math.max(0, Math.min(top, glass.height - NEW_FISH.height)),
    });
  }

  firstFish.forEach(add);
  if (!wantsLessMotion()) go();
  tank.querySelector('.stop')!.addEventListener('click', toggle, { signal });
  tank.querySelector('.go')!.addEventListener('click', go, { signal });
  water.addEventListener('click', addAtPointer, { signal });

  return () => {
    if (waiting !== null) cancelFrame(waiting);
    waiting = null;
    listeners.abort();
  };
}
