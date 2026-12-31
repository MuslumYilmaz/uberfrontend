import { TOAST_SCENES } from '../toast-words';
import { SCENE_STILLS, SLIM_SHOTS, WIDE_SHOTS, storeAt } from './timeline';

describe('the time of the toaster story', () => {
  const store = (scene: number) => {
    const { visible, queued } = storeAt(SCENE_STILLS[scene], false);
    return { visible: visible.map((toast) => toast?.n ?? null), queued: queued.map(({ n }) => n) };
  };

  it('has a place for the camera at the start and in every scene', () => {
    expect(WIDE_SHOTS.length).toBe(TOAST_SCENES.length + 1);
    expect(SLIM_SHOTS.length).toBe(TOAST_SCENES.length + 1);
  });

  it('shows in the store what the words of the scene say', () => {
    expect(store(3)).toEqual({ visible: [1, 2, 3], queued: [4] });
    expect(store(5)).toEqual({ visible: [4, 2, 3], queued: [] });
    expect(store(6)).toEqual({ visible: [4, null, 3], queued: [] });
    expect(store(7)).toEqual({ visible: [null, 5, null], queued: [] });
  });
});
