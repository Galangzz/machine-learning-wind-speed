import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, PAD, T, TYPE} from '../theme';

type Props = {
  index: number;
  total: number;
  kicker: string;
  title?: string;
  children: React.ReactNode;
};

export const SceneShell: React.FC<Props> = ({index, total, kicker, title, children}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, durationInFrames - 1));

  return (
    <AbsoluteFill style={{backgroundColor: T.bg, color: T.ink}}>
      <div
        style={{
          position: 'absolute',
          top: PAD * 0.55,
          left: PAD,
          right: PAD,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          fontFamily: FONT.body,
          fontSize: TYPE.micro,
          letterSpacing: 2.4,
          textTransform: 'uppercase',
          color: T.muted,
        }}
      >
        <span>NWTC M2 · t+1</span>
        <span>{kicker}</span>
      </div>

      <div style={{position: 'absolute', inset: `${PAD * 1.2}px ${PAD}px ${PAD}px ${PAD}px`}}>
        {title ? (
          <div
            style={{
              fontFamily: FONT.display,
              fontWeight: 600,
              fontSize: TYPE.h2,
              lineHeight: 1.05,
              marginBottom: 36,
            }}
          >
            {title}
          </div>
        ) : null}
        <div style={{position: 'relative', height: title ? 'calc(100% - 110px)' : '100%'}}>{children}</div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: PAD,
          bottom: PAD * 0.42,
          fontFamily: FONT.mono,
          fontSize: TYPE.micro,
          color: T.muted,
          letterSpacing: 1,
        }}
      >
        {String(index).padStart(2, '0')}/{String(total).padStart(2, '0')}
      </div>

      <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: 2, background: T.rule}}>
        <div style={{width: `${progress * 100}%`, height: 2, background: T.accent}} />
      </div>
    </AbsoluteFill>
  );
};
