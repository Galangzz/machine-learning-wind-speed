import {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {loadVideoFonts} from './fonts';

/** Blocks the frame until the bundled WOFF2 files are actually available. */
export const useVideoFonts = (): void => {
  const [handle] = useState(() => delayRender('Memuat font video'));
  useEffect(() => {
    loadVideoFonts()
      .then(() => continueRender(handle))
      .catch((error) => {
        throw error;
      });
  }, [handle]);
};
