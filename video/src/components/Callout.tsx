import {useEnter} from '../anim';
import {FONT, T, TYPE, toneColor} from '../theme';

type Props = {title: string; body: string; tone: 'accent' | 'warn' | 'danger'; enterAt: number};

export const Callout: React.FC<Props> = ({title, body, tone, enterAt}) => (
  <div
    style={{
      ...useEnter(enterAt),
      borderLeft: `3px solid ${toneColor(tone)}`,
      paddingLeft: 20,
      maxWidth: 620,
    }}
  >
    <div style={{fontFamily: FONT.body, fontWeight: 600, fontSize: TYPE.small, color: toneColor(tone)}}>{title}</div>
    <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, marginTop: 6, lineHeight: 1.45}}>
      {body}
    </div>
  </div>
);
