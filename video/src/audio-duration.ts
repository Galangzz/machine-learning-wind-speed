import {ALL_FORMATS, Input, UrlSource} from 'mediabunny';

/** Duration in seconds, read from the audio file itself at render time. */
export const getAudioDuration = async (src: string): Promise<number> => {
  const input = new Input({formats: ALL_FORMATS, source: new UrlSource(src)});
  try {
    return await input.computeDuration();
  } finally {
    input.dispose();
  }
};
