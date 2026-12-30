// Wrong: puts a fish inside only in the first frame after Go, and at other times it swims back slowly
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
  // Outside: turn round and swim back to the water.
  if (place > end) return [place - (Math.abs(speed) * ms) / 1000, -Math.abs(speed)];
  let at = place + (speed * ms) / 1000;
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
    const size = { width: water.clientWidth, height: water.clientHeight };
    if (lastTime === null) {
      fish = fish.map((one) => ({
        ...one,
        left: Math.min(one.left, size.width - one.width),
        top: Math.min(one.top, size.height - one.height),
      }));
    }
    const ms = lastTime === null ? 0 : Math.min(time - lastTime, LONGEST_STEP);
    lastTime = time;
    fish = swim(fish, size, ms);
    fish.forEach((one, index) => show(one, pictures[index]));
    waiting = nextFrame(runFrame);
  }

  function go() {
    if (waiting !== null) return;
    lastTime = null;
    waiting = nextFrame(runFrame);
  }

  function stop() {
    if (waiting !== null) cancelFrame(waiting);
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
  tank.querySelector('.stop')!.addEventListener('click', stop, { signal });
  tank.querySelector('.go')!.addEventListener('click', go, { signal });
  water.addEventListener('click', addAtPointer, { signal });

  return () => {
    stop();
    listeners.abort();
  };
}
