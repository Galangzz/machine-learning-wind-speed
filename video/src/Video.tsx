import {AbsoluteFill, CalculateMetadataFunction, Series, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {getAudioDuration} from './audio-duration';
import {SCENES} from './scenes';
import {useVideoFonts} from './useVideoFonts';

export type VideoProps = {durations: number[]};

const TAIL_SECONDS = 0.6;

export const calculateMetadata: CalculateMetadataFunction<VideoProps> = async () => {
  // No try/catch: a missing or renamed MP3 must abort the render, not produce a mute scene.
  const seconds = await Promise.all(
    SCENES.map((scene) => getAudioDuration(staticFile(`audio/${scene.file}`)))
  );
  const durations = seconds.map((value) => Math.ceil((value + TAIL_SECONDS) * 30));
  return {
    durationInFrames: durations.reduce((sum, value) => sum + value, 0),
    props: {durations},
  };
};

export const Video: React.FC<VideoProps> = ({durations}) => {
  useVideoFonts();
  if (durations.length !== SCENES.length) {
    return <AbsoluteFill />;
  }

  return (
    <AbsoluteFill>
      <Series>
      {SCENES.map((scene, index) => {
        const Scene = scene.Component;
        return (
          <Series.Sequence key={scene.id} durationInFrames={durations[index]}>
            <Audio src={staticFile(`audio/${scene.file}`)} />
            <Scene />
          </Series.Sequence>
        );
      })}
      </Series>
    </AbsoluteFill>
  );
};
