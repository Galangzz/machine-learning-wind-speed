import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

let loaded: Promise<void> | null = null;

export const loadVideoFonts = (): Promise<void> => {
  if (!loaded) {
    loaded = Promise.all([
      loadFont({family: 'Newsreader', url: staticFile('fonts/Newsreader-SemiBold.woff2'), weight: '600'}),
      loadFont({family: 'Inter', url: staticFile('fonts/Inter-Regular.woff2'), weight: '400'}),
      loadFont({family: 'Inter', url: staticFile('fonts/Inter-Medium.woff2'), weight: '500'}),
      loadFont({family: 'Inter', url: staticFile('fonts/Inter-SemiBold.woff2'), weight: '600'}),
      loadFont({family: 'JetBrains Mono', url: staticFile('fonts/JetBrainsMono-Regular.woff2'), weight: '400'}),
    ]).then(() => undefined);
  }
  return loaded;
};
