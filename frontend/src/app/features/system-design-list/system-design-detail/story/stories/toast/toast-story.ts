import type { Story } from '../../story.model';
import { SCENE_STILLS, SCENE_TIMES } from './scene/timeline';
import { ToastStageComponent } from './toast-stage.component';
import { TOAST_SCENES } from './toast-words';

export const TOAST_STORY: Story = {
  intro: 'One toaster, three slots, and a rack for the rest.',
  scenes: TOAST_SCENES,
  sceneTimes: SCENE_TIMES,
  sceneStills: SCENE_STILLS,
  // One command, one toast.
  bandPlay: [[0, 1], [0.9, 1.5], [1.1, 1.86], [1.46, 2.06], [1.76, 2.2], [2.4, 2.62], [2.7, 2.72]],
  stage: ToastStageComponent,
};
