import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Story, StoryEntry } from '../story.model';
import { TOAST_ENTRY } from '../stories/toast/toast-entry';
import { StoryComponent } from './story.component';

describe('StoryComponent', () => {
  let fixture: ComponentFixture<StoryComponent>;

  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const find = (selector: string) => (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(selector);
  const press = () => find('[data-testid="story-open"]')!.click();
  const until = async (selector: string) => {
    for (let i = 0; i < 100 && !find(selector); i++) await wait(20);
    return find(selector);
  };

  function show(load: StoryEntry['load']): void {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(StoryComponent);
    fixture.componentRef.setInput('title', 'Design a Toast Notification System');
    fixture.componentRef.setInput('entry', { ...TOAST_ENTRY, load });
    fixture.autoDetectChanges();
  }

  afterEach(() => fixture.destroy());

  it('says so when the story could not load, and tries again with the next press', async () => {
    let online = false;
    show(() => (online ? TOAST_ENTRY.load() : Promise.reject(new Error('offline'))));
    press();
    expect((await until('[role="alert"]'))?.textContent).toContain('The story could not load.');
    find('.status button')!.click();
    await wait(0);
    expect(find('.status')).toBeNull();

    online = true;
    press();
    expect(await until('dialog[open]')).not.toBeNull();
    expect(find('.status')).toBeNull();
  });

  it('opens a story that comes late, and never flashes the notice', async () => {
    const story = await TOAST_ENTRY.load();
    let arrive!: (story: Story) => void;
    show(() => new Promise((resolve) => (arrive = resolve)));
    press();
    expect((await until('.status'))?.textContent).toContain('Opening the story');
    arrive(story);
    await wait(100);
    expect(find('.status')).not.toBeNull();
    expect(find('dialog')).toBeNull();
    expect(await until('dialog[open]')).not.toBeNull();
    expect(find('.status')).toBeNull();
  });
});
