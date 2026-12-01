import {useEnter} from '../anim';
import {FONT, T, TYPE, type Tone, toneColor} from '../theme';

type Props = {value: string; label: string; tone?: Tone; enterAt: number; size?: number};

export const Stat: React.FC<Props> = ({value, label, tone = 'accent', enterAt, size}) => (
  <div style={useEnter(enterAt)}>
    <div
      style={{
        fontFamily: FONT.display,
        fontWeight: 600,
        fontSize: size ?? TYPE.h1,
        lineHeight: 0.95,
        color: toneColor(tone),
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {value}
    </div>
    <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, marginTop: 10, maxWidth: 420}}>
      {label}
    </div>
  </div>
);
