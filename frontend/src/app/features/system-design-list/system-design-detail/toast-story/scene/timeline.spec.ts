import { STORY_SCENES } from '../toast-story.content';
import { STORY_SECTIONS } from '../toast-story.sections';
import { SCENE_STILLS, SCENE_TIMES, SLIM_SHOTS, WIDE_SHOTS, sceneAt, storeAt } from './timeline';

describe('the time of the toaster story', () => {
  const store = (scene: number) => {
    const { visible, queued } = storeAt(SCENE_STILLS[scene], false);
    return { visible: visible.map((toast) => toast?.n ?? null), queued: queued.map(({ n }) => n) };
  };

  it('has words, a camera and a still picture for every scene', () => {
    const scenes = STORY_SCENES.length;
    expect(SCENE_TIMES.length).toBe(scenes);
    expect(WIDE_SHOTS.length).toBe(scenes + 1);
    expect(SLIM_SHOTS.length).toBe(scenes + 1);
    expect(SCENE_STILLS.map(sceneAt)).toEqual(Array.from({ length: scenes + 1 }, (_, scene) => scene));
  });

  it('shows in the store what the words of the scene say', () => {
    expect(store(3)).toEqual({ visible: [1, 2, 3], queued: [4] });
    expect(store(5)).toEqual({ visible: [4, 2, 3], queued: [] });
    expect(store(6)).toEqual({ visible: [4, null, 3], queued: [] });
    expect(store(7)).toEqual({ visible: [null, 5, null], queued: [] });
  });

  it('plays the scene that a section of the answer names', () => {
    for (const { title, from, to } of Object.values(STORY_SECTIONS)) {
      expect(STORY_SCENES[sceneAt(to) - 1].title).toBe(title);
      expect(from).toBeLessThan(to);
    }
  });
});
