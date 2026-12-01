import {useEnter} from '../anim';
import {FONT, T, TYPE, type Tone, toneColor} from '../theme';

type Glyph = 'arrow' | 'line' | 'curve' | 'tree' | 'forest';

type Props = {name: string; note: string; glyph: Glyph; tone: Tone; enterAt: number};

const GlyphSvg: React.FC<{glyph: Glyph; color: string}> = ({glyph, color}) => {
  const stroke = {stroke: color, strokeWidth: 2.4, fill: 'none'} as const;
  return (
    <svg width={44} height={44} viewBox="0 0 44 44" aria-hidden>
      {glyph === 'arrow' && (
        <>
          <path d="M4 30h30" {...stroke} />
          <path d="M28 24l6 6-6 6" {...stroke} />
        </>
      )}
      {glyph === 'line' && <path d="M4 34L40 10" {...stroke} />}
      {glyph === 'curve' && <path d="M4 36C14 36 16 8 40 8" {...stroke} />}
      {glyph === 'tree' && (
        <>
          <path d="M22 6v10M22 16L10 26M22 16l12 10M10 26v8M34 26v8" {...stroke} />
        </>
      )}
      {glyph === 'forest' && (
        <>
          <circle cx={12} cy={16} r={3} fill={color} />
          <circle cx={30} cy={12} r={3} fill={color} />
          <circle cx={20} cy={30} r={3} fill={color} />
          <circle cx={36} cy={32} r={3} fill={color} />
          <path d="M6 40h32" {...stroke} />
        </>
      )}
    </svg>
  );
};

export const ModelCard: React.FC<Props> = ({name, note, glyph, tone, enterAt}) => (
  <div
    style={{
      ...useEnter(enterAt),
      background: T.surface,
      border: `1px solid ${T.rule}`,
      borderTop: `3px solid ${toneColor(tone)}`,
      padding: '18px 20px',
      width: 300,
      height: 158,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
  >
    <GlyphSvg glyph={glyph} color={toneColor(tone)} />
    <div>
      <div style={{fontFamily: FONT.body, fontWeight: 600, fontSize: TYPE.small, color: T.ink}}>{name}</div>
      <div style={{fontFamily: FONT.body, fontSize: 17, color: T.muted, marginTop: 2}}>{note}</div>
    </div>
  </div>
);
