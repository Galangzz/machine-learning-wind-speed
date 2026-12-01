import {useEnter, useProgress} from '../anim';
import {FONT, T, TYPE, type Tone, toneColor} from '../theme';

type Segment = {label: string; value: number; tone: Tone};

type Props = {segments: Segment[]; enterAt: number; note?: string};

export const SplitBar: React.FC<Props> = ({segments, enterAt, note}) => {
  const style = useEnter(enterAt);
  const p = useProgress(enterAt + 6, 26);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  return (
    <div style={style}>
      <div style={{display: 'flex', gap: 4, height: 88}}>
        {segments.map((segment) => {
          const isMuted = segment.tone === 'mute';
          const textColor = isMuted ? T.ink : T.surface;
          return (
          <div
            key={segment.label}
            style={{
              width: `${(segment.value / total) * 100 * p}%`,
              background: isMuted ? '#E7E1D5' : toneColor(segment.tone),
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: '0 16px',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: textColor, fontWeight: 600}}>{segment.label}</div>
            <div style={{fontFamily: FONT.mono, fontSize: 20, color: textColor}}>
              {String(segment.value).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
            </div>
          </div>
          );
        })}
      </div>
      {note ? (
        <div style={{fontFamily: FONT.body, fontSize: TYPE.micro, letterSpacing: 1.6, color: T.muted, marginTop: 10}}>{note}</div>
      ) : null}
    </div>
  );
};
