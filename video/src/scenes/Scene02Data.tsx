import {interpolate, useCurrentFrame} from 'remotion';
import daily from '../data/daily.json';
import meta from '../data/meta.json';
import {SceneShell} from '../components/SceneShell';
import {Kicker} from '../components/Kicker';
import {useEnter, useProgress} from '../anim';
import {FONT, T, TYPE, fmt} from '../theme';

const TICKS = 1440;
const DAYS = 1826;
const MONTHS = 60;

const Ticks: React.FC<{count: number; width: number; height: number; color: string; opacity: number; groupEvery: number}> = ({
  count,
  width,
  height,
  color,
  opacity,
  groupEvery,
}) => {
  const step = width / count;
  return (
    <svg width={width} height={height} style={{display: 'block', opacity}}>
      {Array.from({length: count}, (_, index) => (
        <line
          key={index}
          x1={index * step}
          x2={index * step}
          y1={height * (index % groupEvery === 0 ? 0 : 0.18)}
          y2={height}
          stroke={color}
          strokeWidth={Math.min(1.2, Math.max(0.6, step * 0.6))}
          opacity={index % groupEvery === 0 ? 0.85 : 0.42}
        />
      ))}
    </svg>
  );
};

const Months: React.FC<{width: number; height: number; progress: number}> = ({width, height, progress}) => {
  const barWidth = width / MONTHS;
  const values = (daily.values as (number | null)[]).filter((value): value is number => value !== null);
  const monthly: number[] = [];
  for (let index = 0; index < MONTHS; index += 1) {
    const slice = values.slice(Math.round((index * values.length) / MONTHS), Math.round(((index + 1) * values.length) / MONTHS));
    monthly.push(slice.reduce((sum, value) => sum + value, 0) / slice.length);
  }
  const max = Math.max(...monthly);
  return (
    <svg width={width} height={height} style={{display: 'block'}}>
      {monthly.map((value, index) => {
        const barHeight = (value / max) * height * Math.min(1, Math.max(0, progress * 1.6 - index * 0.01));
        return (
          <rect
            key={index}
            x={index * barWidth + barWidth * 0.18}
            y={height - barHeight}
            width={barWidth * 0.64}
            height={barHeight}
            fill={T.accent}
            opacity={0.55}
          />
        );
      })}
    </svg>
  );
};

const Counter: React.FC<{value: string; label: string; enterAt: number}> = ({value, label, enterAt}) => (
  <div style={{...useEnter(enterAt), display: 'flex', alignItems: 'baseline', gap: 12}}>
    <div
      style={{
        fontFamily: FONT.display,
        fontWeight: 600,
        fontSize: 48,
        color: T.ink,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {value}
    </div>
    <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted}}>{label}</div>
  </div>
);

const Chip: React.FC<{text: string; lockedAt: number; tone: 'ink' | 'accent' | 'danger'; strike?: boolean}> = ({
  text,
  lockedAt,
  tone,
  strike,
}) => {
  const frame = useCurrentFrame();
  const locked = frame >= lockedAt;
  const color = tone === 'accent' ? T.accent : tone === 'danger' ? T.danger : T.ink;
  return (
    <div
      style={{
        border: `1px solid ${locked ? color : T.rule}`,
        borderLeft: `3px solid ${locked ? color : T.rule}`,
        background: locked ? T.surface : 'transparent',
        color: locked ? color : T.muted,
        padding: '10px 16px',
        fontFamily: FONT.mono,
        fontSize: 19,
        textDecoration: strike && locked ? 'line-through' : undefined,
        opacity: locked ? 1 : 0.45,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

export const Scene02Data: React.FC = () => {
  const frame = useCurrentFrame();
  const phaseA = interpolate(frame, [520, 600], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const phaseB = interpolate(frame, [560, 640], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const monthProgress = useProgress(470, 30);

  return (
    <SceneShell index={2} total={7} kicker="Data dan kontrak informasi">
      {/* Phase A — where the data comes from */}
      <div style={{position: 'absolute', inset: 0, opacity: phaseA, display: 'flex', gap: 80}}>
        <div style={{width: 460}}>
          <Kicker text="NWTC M2 · 50 m" enterAt={0} tone="accent" />
          <svg width={420} height={360} viewBox="0 0 420 360" style={{marginTop: 10}}>
            <line x1={20} y1={330} x2={400} y2={330} stroke={T.ink} strokeWidth={1.4} />
            <line
              x1={200}
              y1={330}
              x2={200}
              y2={64}
              stroke={T.ink}
              strokeWidth={2.6}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - useProgress(30, 40)}
            />
            <g opacity={useProgress(70, 14)}>
              <line x1={186} y1={64} x2={214} y2={64} stroke={T.ink} strokeWidth={2.6} />
              <circle cx={200} cy={64} r={6} fill={T.accent} />
              <line x1={214} y1={64} x2={268} y2={52} stroke={T.rule} strokeWidth={1} />
              <text x={274} y={56} fontFamily={FONT.mono} fontSize={15} fill={T.muted}>
                anemometer 50 m
              </text>
            </g>
            <g opacity={useProgress(110, 14)}>
              <line x1={120} y1={330} x2={120} y2={296} stroke={T.rule} strokeWidth={1} strokeDasharray={3} />
              <text x={112} y={322} fontFamily={FONT.body} fontSize={14} fill={T.muted} textAnchor="end">
                tanah
              </text>
            </g>
            <text x={20} y={352} fontFamily={FONT.body} fontSize={15} fill={T.muted}>
              Boulder, Colorado · 1 menit per rekaman
            </text>
          </svg>
        </div>

        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingBottom: 40}}>
          <div style={useEnter(200)}>
            <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, marginBottom: 10}}>
              lima tahun rekaman pada resolusi satu menit
            </div>
            <Ticks count={TICKS} width={1180} height={60} color={T.rule} opacity={useProgress(200, 20)} groupEvery={60} />
            <Counter value={fmt(2629440, 0)} label="menit mentah" enterAt={210} />
          </div>

          <div style={useEnter(330)}>
            <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, marginBottom: 10}}>
              diagregasi menjadi hari
            </div>
            <Ticks count={DAYS} width={1180} height={60} color={T.accent} opacity={useProgress(330, 24) * 0.55} groupEvery={30} />
            <Counter value={fmt(meta.days, 0)} label="hari" enterAt={340} />
          </div>

          <div style={useEnter(470)}>
            <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, marginBottom: 10}}>
              dan bulan — dihitung langsung dari data satu menit, bukan dari rata-rata harian
            </div>
            <Months width={1180} height={86} progress={monthProgress} />
            <Counter value={fmt(meta.months, 0)} label="bulan" enterAt={480} />
          </div>
        </div>
      </div>

      {/* Phase B — the information contract */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: phaseB,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 34,
          paddingBottom: 20,
        }}
      >
        <Kicker text="kontrak informasi" enterAt={620} tone="accent" />

        <div style={{display: 'flex', alignItems: 'stretch', gap: 28}}>
          <div style={{width: 720, border: `1px solid ${T.rule}`, background: T.surface, padding: 24}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <div style={{fontFamily: FONT.display, fontWeight: 600, fontSize: 40}}>Hari t</div>
              <div style={{fontFamily: FONT.mono, fontSize: 18, color: T.muted}}>fitur dikunci 23:59</div>
            </div>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18}}>
              <Chip text="lag0 … lag7" lockedAt={650} tone="ink" />
              <Chip text="wind_dir_sin/cos" lockedAt={680} tone="ink" />
              <Chip text="temperature_50m" lockedAt={710} tone="ink" />
              <Chip text="pressure" lockedAt={740} tone="ink" />
              <Chip text="relative_humidity" lockedAt={770} tone="ink" />
              <Chip text="precipitation" lockedAt={800} tone="ink" />
            </div>
          </div>

          <div style={{width: 120, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={120} height={40} style={{opacity: useProgress(820, 14)}}>
              <line x1={0} y1={20} x2={92} y2={20} stroke={T.accent} strokeWidth={2} />
              <path d="M88 12l10 8-10 8" fill="none" stroke={T.accent} strokeWidth={2} />
            </svg>
          </div>

          <div
            style={{
              flex: 1,
              border: `1px solid ${T.accent}`,
              background: T.accentSoft,
              padding: 24,
              ...useEnter(830),
            }}
          >
            <div style={{fontFamily: FONT.display, fontWeight: 600, fontSize: 40}}>Hari t+1</div>
            <div style={{fontFamily: FONT.mono, fontSize: 20, color: T.accent, marginTop: 14}}>target:</div>
            <div style={{fontFamily: FONT.mono, fontSize: 28, color: T.ink, marginTop: 4}}>wind_speed_50m</div>
            <div style={{fontFamily: FONT.body, fontSize: 17, color: T.muted, marginTop: 10}}>
              rata-rata harian yang belum teramati
            </div>
          </div>
        </div>

        <div style={{display: 'flex', gap: 60}}>
          <div style={{width: 720}}>
            <div style={{...useEnter(930), fontFamily: FONT.body, fontSize: 18, letterSpacing: 1.6, textTransform: 'uppercase', color: T.danger}}>
              tidak boleh dipakai
            </div>
            <div style={{display: 'flex', gap: 10, marginTop: 12}}>
              <Chip text="meteo t+1" lockedAt={950} tone="danger" strike />
              <Chip text="wind speed t+1" lockedAt={970} tone="danger" strike />
            </div>
          </div>

          <div style={{flex: 1}}>
            <div style={{...useEnter(1080), fontFamily: FONT.body, fontSize: 18, letterSpacing: 1.6, textTransform: 'uppercase', color: T.accent}}>
              tetap boleh
            </div>
            <div style={{display: 'flex', gap: 10, marginTop: 12}}>
              <Chip text="doy_sin · doy_cos" lockedAt={1100} tone="accent" />
            </div>
            <div style={{...useEnter(1140), fontFamily: FONT.body, fontSize: 17, color: T.muted, marginTop: 10, maxWidth: 520}}>
              tanggal besok sudah diketahui saat ramalan diterbitkan, jadi musim boleh masuk.
            </div>
          </div>
        </div>

        <div
          style={{
            ...useEnter(1200),
            display: 'flex',
            gap: 48,
            borderTop: `1px solid ${T.rule}`,
            paddingTop: 18,
            fontFamily: FONT.mono,
            fontSize: 17,
            color: T.muted,
            letterSpacing: 0.4,
          }}
        >
          <span>16 fitur</span>
          <span>1 target</span>
          <span style={{color: T.accent}}>0 nilai meteorologi hari t+1</span>
        </div>
      </div>
    </SceneShell>
  );
};
