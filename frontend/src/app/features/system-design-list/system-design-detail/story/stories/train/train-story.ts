import type { Story } from '../../story.model';
import { SCENE_STILLS, SCENE_TIMES } from './scene/timeline';
import { TrainStageComponent } from './train-stage.component';
import { TRAIN_SCENES } from './train-words';

export const TRAIN_STORY: Story = {
  heading: 'One search, one numbered\u00a0train',
  intro: 'A station, a tunnel, and a rule for the train that comes back too late.',
  scenes: TRAIN_SCENES,
  sceneTimes: SCENE_TIMES,
  sceneStills: SCENE_STILLS,
  // One search, one train. While it is in the tunnel, the clock jumps over the late one.
  bandPlay: [[0, 2.98], [0.5, 3.1], [1.4, 3.46], [1.9, 3.72], [3.1, 4.3], [3.7, 4.32], [3.7, 5.6], [5.2, 6.14], [6, 6.5], [6.2, 6.56]],
  stage: TrainStageComponent,
};
