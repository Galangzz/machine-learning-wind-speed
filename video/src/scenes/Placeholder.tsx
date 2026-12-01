import {AbsoluteFill} from 'remotion';
import {T} from '../theme';

/** Temporary stand-in until the real scene lands in a later task. */
export const Placeholder: React.FC<{name: string}> = ({name}) => (
  <AbsoluteFill style={{backgroundColor: T.bg, color: T.ink, alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter', fontSize: 48}}>
    {name}
  </AbsoluteFill>
);
