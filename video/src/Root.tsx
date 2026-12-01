import {Composition} from 'remotion';
import {Video} from './Video';

export const RemotionRoot = () => (
  <Composition
    id="WindForecast"
    component={Video}
    durationInFrames={9000}
    fps={30}
    width={1920}
    height={1080}
  />
);
