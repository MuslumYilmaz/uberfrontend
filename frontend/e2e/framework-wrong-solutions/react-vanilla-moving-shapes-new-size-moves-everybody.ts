// Wrong: with a new size, every fish keeps its share of the way from glass to glass
import { cancelFrame, nextFrame, wantsLessMotion } from './clock';
import { fishPicture, LONGEST_STEP, NEW_FISH, type Fish, type WaterSize } from './tank';

/** Returns the fish as they are `ms` milliseconds later. The fish that it gets stay as they are. */
export function swim(fish: readonly Fish[], water: WaterSize, ms: number): Fish[] {
  return fish.map((one) => {
    const [left, speedX] = swimBetween(one.left, one.speedX, water.width - one.width, ms);
    const [top, speedY] = swimBetween(one.top, one.speedY, water.height - one.height, ms);
    return { ...one, left, top, speedX, speedY };
  });
}

/** One direction alone: a fish that swims between 0 and `end`. Returns its new place and its new speed. */
function swimBetween(place: number, speed: number, end: number, ms: number): [number, number] {
  if (end <= 0) return [place, speed]; // no room to swim: a hidden tank has no size
  // The water can have become smaller. Then the fish starts at the new glass.
  let newPlace = Math.min(place, end) + (speed * ms) / 1000;
  let newSpeed = speed;
  while (newPlace < 0 || newPlace > end) {
    // What the fish has swum too far, it swims back.
    newPlace = newPlace < 0 ? -newPlace : 2 * end - newPlace;
    newSpeed = -newSpeed;
  }
  return [newPlace, newSpeed];
}

/** Makes the tank work. The function that it returns ends everything again. */
export function setUpTank(tank: HTMLElement, firstFish: Fish[]): () => void {
  const water = tank.querySelector<HTMLElement>('.water')!;
  const stopButton = tank.querySelector<HTMLButtonElement>('.stop')!;
  const goButton = tank.querySelector<HTMLButtonElement>('.go')!;
  const listeners = new AbortController();
  const { signal } = listeners;

  let size = { width: water.clientWidth, height: water.clientHeight };
  let fish: Fish[] = [];
  const pictures: HTMLElement[] = []; // in the same order as the fish
  let waitingFrame: number | null = null; // null while the fish stand still
  let lastTime: number | null = null; // null until the first frame has told us the time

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
    const now = { width: water.clientWidth, height: water.clientHeight };
    fish = fish.map((one) => ({
      ...one,
      left: (one.left * (now.width - one.width)) / (size.width - one.width),
      top: (one.top * (now.height - one.height)) / (size.height - one.height),
    }));
    size = now;
    fish = swim(fish, { width: water.clientWidth, height: water.clientHeight }, ms);
    fish.forEach((one, index) => show(one, pictures[index]));
    waitingFrame = nextFrame(runFrame);
  }

  function go() {
    if (waitingFrame !== null) return;
    lastTime = null;
    waitingFrame = nextFrame(runFrame);
  }

  function stop() {
    if (waitingFrame !== null) cancelFrame(waitingFrame);
    waitingFrame = null;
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
  stopButton.addEventListener('click', stop, { signal });
  goButton.addEventListener('click', go, { signal });
  water.addEventListener('click', addAtPointer, { signal });

  return () => {
    stop();
    listeners.abort();
  };
}
