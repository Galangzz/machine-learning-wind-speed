import {useEnter} from '../anim';
import {FONT, T, TYPE} from '../theme';

export const Kicker: React.FC<{text: string; enterAt: number; tone?: 'accent' | 'muted'}> = ({
  text,
  enterAt,
  tone = 'muted',
}) => (
  <div style={{...useEnter(enterAt), display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18}}>
    <div style={{width: 34, height: 2, background: tone === 'accent' ? T.accent : T.rule}} />
    <div
      style={{
        fontFamily: FONT.body,
        fontSize: TYPE.micro,
        letterSpacing: 2.2,
        textTransform: 'uppercase',
        color: tone === 'accent' ? T.accent : T.muted,
      }}
    >
      {text}
    </div>
  </div>
);
