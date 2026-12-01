import {useCurrentFrame} from 'remotion';
import {useEnter} from '../anim';
import {FONT, T, TYPE} from '../theme';

type Props = {lines: string[]; typing?: string; enterAt: number; title?: string};

export const Terminal: React.FC<Props> = ({lines, typing, enterAt, title = 'terminal — nwtc-m2'}) => {
  const frame = useCurrentFrame();
  const style = useEnter(enterAt);
  const typed = typing ? typing.slice(0, Math.max(0, Math.floor((frame - enterAt - 6) * 0.85))) : '';
  const showOutput = !typing || typed.length >= typing.length;

  return (
    <div
      style={{
        ...style,
        background: T.surface,
        border: `1px solid ${T.rule}`,
        fontFamily: FONT.mono,
        fontSize: 21,
        lineHeight: 1.65,
        minWidth: 560,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 16px',
          borderBottom: `1px solid ${T.rule}`,
          fontFamily: FONT.body,
          fontSize: TYPE.micro,
          color: T.muted,
        }}
      >
        <span style={{width: 9, height: 9, borderRadius: 9, background: T.rule}} />
        <span style={{width: 9, height: 9, borderRadius: 9, background: T.rule}} />
        <span style={{width: 9, height: 9, borderRadius: 9, background: T.rule}} />
        <span style={{marginLeft: 10, letterSpacing: 1}}>{title}</span>
      </div>
      <div style={{padding: '16px 20px'}}>
        {typing ? (
          <div>
            <span style={{color: T.muted}}>$ </span>
            <span>{typed}</span>
            {!showOutput ? <span style={{opacity: frame % 16 < 8 ? 1 : 0}}>▍</span> : null}
          </div>
        ) : null}
        {showOutput
          ? lines.map((line, index) => (
              <div key={index} style={{color: line.includes('passed') ? T.accent : T.ink}}>
                {line}
              </div>
            ))
          : null}
      </div>
    </div>
  );
};
