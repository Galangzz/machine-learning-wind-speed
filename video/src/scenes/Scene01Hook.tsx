import {interpolate, useCurrentFrame} from 'remotion';
import daily from '../data/daily.json';
import meta from '../data/meta.json';
import metrics from '../data/metrics.json';
import {SceneShell} from '../components/SceneShell';
import {Kicker} from '../components/Kicker';
import {IDENTITY} from '../identity';
import {FONT, T, TYPE, fmt} from '../theme';
import {useEnter} from '../anim';

const W = 1728;
const H = 170;

const windPath = (): string => {
  const values = daily.values as (number | null)[];
  const min = 0;
  const max = 17;
  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * W;
      const y = H - ((value ?? min) / max) * H;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
};

const PATH = windPath();

const SVR = metrics.models.find((model) => model.name === 'SVR');
if (!SVR) throw new Error('SVR missing from metrics.json');

export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const lineProgress = interpolate(frame, [110, 460], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const fallStart = 990;
  const r2 = interpolate(frame, [fallStart, fallStart + 48], [meta.paperR2, SVR.r2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fell = frame >= fallStart + 40;
  const r2Text = fell ? fmt(SVR.r2, 4) : r2 >= 0.1 ? fmt(r2, 2) : fmt(r2, 4);

  return (
    <SceneShell index={1} total={7} kicker="Tugas akhir · Machine Learning">
      <div style={{display: 'flex', justifyContent: 'space-between', height: '100%'}}>
        <div style={{width: 880, paddingTop: 30}}>
          <Kicker text="NWTC M2 · Boulder, Colorado" enterAt={0} tone="accent" />
          <div
            style={{
              ...useEnter(8),
              fontFamily: FONT.display,
              fontWeight: 600,
              fontSize: 78,
              lineHeight: 1.02,
              letterSpacing: -0.5,
            }}
          >
            {IDENTITY.title}
          </div>
          <div style={{...useEnter(16), fontFamily: FONT.display, fontSize: 36, color: T.accent, marginTop: 14}}>
            {IDENTITY.subtitle}
          </div>
          <div style={{...useEnter(24), fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, marginTop: 16}}>
            {IDENTITY.case}
          </div>

          <div style={{...useEnter(34), marginTop: 44, fontFamily: FONT.body, fontSize: 19, lineHeight: 1.65, color: T.muted}}>
            <div style={{color: T.ink, fontWeight: 600, fontSize: 21}}>{IDENTITY.name}</div>
            <div>NIM {IDENTITY.nim} · {IDENTITY.course}</div>
            <div>Dosen pengampu: {IDENTITY.lecturer}</div>
            <div>{IDENTITY.university}</div>
          </div>
        </div>

        <div style={{width: 640, paddingTop: 40}}>
          <div style={useEnter(300)}>
            <div
              style={{
                fontFamily: FONT.body,
                fontSize: TYPE.micro,
                letterSpacing: 2.2,
                textTransform: 'uppercase',
                color: T.muted,
              }}
            >
              {fell ? 'hasil studi ini · harian t+1' : 'dilaporkan paper · bulanan same-period'}
            </div>
            <div
              style={{
                fontFamily: FONT.display,
                fontWeight: 600,
                fontSize: 168,
                lineHeight: 1,
                marginTop: 10,
                color: fell ? T.danger : T.accent,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {r2Text}
            </div>
            <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, marginTop: 6}}>
              R kuadrat {fell ? 'setelah tugas diubah menjadi peramalan' : 'pada data bulanan'}
            </div>
          </div>

          <div style={{...useEnter(470), marginTop: 52, fontFamily: FONT.display, fontSize: 38, lineHeight: 1.25, maxWidth: 600}}>
            Model itu sebenarnya diminta <span style={{fontStyle: 'italic', color: T.accent}}>meramalkan apa?</span>
          </div>

          <div style={{...useEnter(1010), marginTop: 26, fontFamily: FONT.body, fontSize: 21, color: T.muted, maxWidth: 560, lineHeight: 1.5}}>
            Bukan karena kodenya salah — karena tugasnya berubah.
          </div>
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, bottom: 30, width: W, height: H}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{display: 'block'}}>
          <path
            d={PATH}
            fill="none"
            stroke={T.accent}
            strokeWidth={1.6}
            opacity={0.5}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - lineProgress}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: -2,
            fontFamily: FONT.mono,
            fontSize: 16,
            color: T.muted,
            letterSpacing: 1,
            opacity: lineProgress,
          }}
        >
          {fmt(meta.days, 0)} hari · 2019–2023
        </div>
      </div>
    </SceneShell>
  );
};
