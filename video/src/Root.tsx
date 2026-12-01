import {Composition, Still} from 'remotion';
import {Video} from './Video';
import {Specimen} from './Specimen';
import {Kit} from './components/Kit';

export const RemotionRoot = () => (
  <>
    <Composition
      id="WindForecast"
      component={Video}
      durationInFrames={9000}
      fps={30}
      width={1920}
      height={1080}
    />
    <Still id="Specimen" component={Specimen} width={1920} height={1080} />
    <Composition id="Kit" component={Kit} durationInFrames={120} fps={30} width={1920} height={2400} />
  </>
);
