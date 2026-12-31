import { STORY_END } from './engine/day';
import { sceneAt, stillAt } from './player/story-clock';
import { STORIES, storyOf } from './story-registry';

describe('the animated stories of the guides', () => {
  it('belong to a question, and to no other one', () => {
    expect(storyOf('notification-toast-system')).not.toBeNull();
    expect(storyOf('dashboard-widgets-draggable-resizable')).toBeNull();
    expect(storyOf('constructor')).toBeNull();
  });

  for (const [id, entry] of Object.entries(STORIES)) {
    describe(id, () => {
      it('shows every scene in turn, up to the end of the day', async () => {
        const story = await entry.load();
        const { scenes, sceneTimes, sceneStills } = story;
        expect(sceneTimes.length).toBe(scenes.length);
        expect(sceneStills.map((time) => sceneAt(time, story))).toEqual([0, ...scenes.map((_, i) => i + 1)]);
        expect(sceneStills.map((time) => stillAt(time, story))).toEqual([...sceneStills]);
        expect(sceneStills[scenes.length]).toBe(STORY_END);
      });

      it('plays the scene that a section of the answer names', async () => {
        const story = await entry.load();
        for (const { title, from, to } of entry.sections) {
          expect(story.scenes[sceneAt(to, story) - 1].title).toBe(title);
          expect(from).toBeLessThan(to);
        }
      });
    });
  }
});
