import {useEnter, useProgress} from '../anim';
import {FONT, T, TYPE, type Tone, toneColor} from '../theme';

type Row = {label: string; value: number; tone?: Tone};

type Props = {rows: Row[]; unit: string; enterAt: number; stagger?: number; digits?: number};

const Bar: React.FC<{row: Row; max: number; p: number; digits: number}> = ({row, max, p, digits}) => {
  const tone = row.tone ?? 'mute';
  const width = (row.value / max) * 100 * p;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 24, height: 56}}>
      <div style={{width: 330, fontFamily: FONT.body, fontSize: TYPE.small, color: T.ink, textAlign: 'right'}}>
        {row.label}
      </div>
      <div style={{flex: 1, position: 'relative', height: 34, background: '#EFEAE0'}}>
        <div style={{width: `${width}%`, height: '100%', background: toneColor(tone), opacity: tone === 'mute' ? 0.55 : 1}} />
      </div>
      <div
        style={{
          width: 130,
          fontFamily: FONT.mono,
          fontSize: 24,
          color: toneColor(tone),
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {(row.value * p).toFixed(digits).replace('.', ',')}
      </div>
    </div>
  );
};

export const BarChart: React.FC<Props> = ({rows, unit, enterAt, stagger = 5, digits = 4}) => {

  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div style={useEnter(enterAt)}>
      <div
        style={{
          fontFamily: FONT.body,
          fontSize: TYPE.micro,
          letterSpacing: 2,
          textTransform: 'uppercase',
          color: T.muted,
          marginBottom: 14,
        }}
      >
        {unit}
      </div>
      {rows.map((row, index) => (
        <RowWithProgress key={row.label} row={row} max={max} enterAt={enterAt + index * stagger} digits={digits} />
      ))}
    </div>
  );
};

const RowWithProgress: React.FC<{row: Row; max: number; enterAt: number; digits: number}> = ({row, max, enterAt, digits}) => {
  const p = useProgress(enterAt, 22);
  return <Bar row={row} max={max} p={p} digits={digits} />;
};

// expose for scenes that need a reference marker
export const ReferenceLine: React.FC<{label: string; enterAt?: number}> = ({label, enterAt = 0}) => (
  <div style={{...useEnter(enterAt + 10), display: 'flex', alignItems: 'center', gap: 12, marginTop: 6, marginLeft: 354}}>
    <div style={{width: 60, height: 0, borderTop: `1px dashed ${T.warn}`}} />
    <div style={{fontFamily: FONT.body, fontSize: TYPE.micro, color: T.warn, letterSpacing: 1}}>{label}</div>
  </div>
);
