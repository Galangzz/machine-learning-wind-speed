import {interpolate, useCurrentFrame} from 'remotion';
import {SceneShell} from '../components/SceneShell';
import {CodeBlock} from '../components/CodeBlock';
import {Terminal} from '../components/Terminal';
import {SplitBar} from '../components/SplitBar';
import {useEnter, useProgress} from '../anim';
import {FONT, T, TYPE, fmt} from '../theme';
import meta from '../data/meta.json';
import pytest from '../data/pytest.json';

const PYTEST_LINES: string[] = pytest.lines;

const FORBIDDEN = [
  '# alternatif yang ditolak:',
  '# mengisi hari t dengan nilai hari t+1',
  'df[cols] = df[cols].interpolate(',
  '    limit_area="inside"',
  ')',
];

const ALLOWED = ['# hanya dari masa lalu', 'out[columns] = out[columns].ffill(limit=limit)'];

const DAY_CELLS = ['t−2', 't−1', 't', 't+1'];

const TRAPS = [
  {kode: 'MST = 100', arti: 'berarti 01:00, bukan 01:40'},
  {kode: 'sentinel −7999', arti: 'menjadi NaN sebelum agregasi'},
  {kode: 'presipitasi 00:01', arti: 'buang menit nol, ambil max harian'},
];

const TrapCard: React.FC<{trap: (typeof TRAPS)[number]; index: number}> = ({trap, index}) => (
  <div style={{...useEnter(1080 + index * 14), flex: 1, borderTop: `1px solid ${T.rule}`, paddingTop: 10}}>
    <div style={{fontFamily: FONT.mono, fontSize: 18, color: T.ink}}>{trap.kode}</div>
    <div style={{fontFamily: FONT.body, fontSize: 16, color: T.muted, marginTop: 4}}>{trap.arti}</div>
  </div>
);

const LeakDiagram: React.FC<{enterAt: number}> = ({enterAt}) => {
  const arrow = useProgress(enterAt + 60, 24);
  const strike = useProgress(enterAt + 100, 12);
  const past = useProgress(enterAt + 150, 24);
  const cellW = 150;
  const gap = 34;
  const left = 20;
  const top = 44;
  const mid = (index: number) => left + index * (cellW + gap) + cellW / 2;

  return (
    <div style={{...useEnter(enterAt), position: 'relative'}}>
      <div style={{fontFamily: FONT.body, fontSize: 16, letterSpacing: 1.8, textTransform: 'uppercase', color: T.muted}}>
        apa yang benar-benar masuk ke fitur hari t
      </div>
      <svg width={1120} height={230} style={{display: 'block', marginTop: 10}}>
        {DAY_CELLS.map((label, index) => {
          const x = left + index * (cellW + gap);
          const isTarget = label === 't+1';
          const isUsed = label === 't';
          return (
            <g key={label}>
              <text x={x + cellW / 2} y={top - 10} textAnchor="middle" fontFamily={FONT.mono} fontSize={16} fill={T.muted}>
                {label}
              </text>
              <rect
                x={x}
                y={top}
                width={cellW}
                height={68}
                fill={isTarget ? '#F3E1DE' : isUsed ? T.surface : '#EAE4D8'}
                stroke={isTarget ? T.danger : isUsed ? T.ink : T.rule}
                strokeWidth={isTarget || isUsed ? 1.8 : 1}
              />
              <text
                x={x + cellW / 2}
                y={top + 42}
                textAnchor="middle"
                fontFamily={FONT.mono}
                fontSize={17}
                fill={isTarget ? T.danger : T.ink}
              >
                {isTarget ? 'nilai asli' : isUsed ? '???' : 'teramati'}
              </text>
            </g>
          );
        })}

        {/* allowed: the past carries forward into t */}
        <g opacity={past}>
          <path d={`M${left} ${top + 100} H ${mid(2) - 26}`} stroke={T.accent} strokeWidth={2} strokeDasharray={5} fill="none" />
          <path d={`M${mid(2) - 34} ${top + 94} l 10 6 l -10 6`} stroke={T.accent} strokeWidth={2} fill="none" />
          <text x={left + 6} y={top + 92} fontFamily={FONT.body} fontSize={15} fill={T.accent}>
            hanya masa lalu
          </text>
        </g>

        {/* forbidden: t+1 leaks into t */}
        <g opacity={arrow}>
          <path
            d={`M${mid(3)} ${top + 72} V ${top + 140} H ${mid(2)} V ${top + 76}`}
            stroke={T.danger}
            strokeWidth={2.2}
            fill="none"
          />
          <path d={`M${mid(2) - 7} ${top + 86} l 7 -10 l 7 10`} stroke={T.danger} strokeWidth={2.2} fill="none" />
        </g>
        <g opacity={strike}>
          <line x1={mid(2) + 58} y1={top + 128} x2={mid(2) + 88} y2={top + 154} stroke={T.danger} strokeWidth={3} />
          <line x1={mid(2) + 88} y1={top + 128} x2={mid(2) + 58} y2={top + 154} stroke={T.danger} strokeWidth={3} />
          <text x={mid(2) + 120} y={top + 148} fontFamily={FONT.body} fontSize={16} fill={T.danger}>
            kebocoran: fitur hari t memakai nilai t+1
          </text>
        </g>
      </svg>
    </div>
  );
};

export const Scene03Leakage: React.FC = () => {
  const frame = useCurrentFrame();
  const panelsOut = interpolate(frame, [1250, 1320], [1, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bottomSwap = interpolate(frame, [940, 1010], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const split = interpolate(frame, [1250, 1320], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <SceneShell index={3} total={7} kicker="Disiplin kebocoran">
      <div style={{...useEnter(0), fontFamily: FONT.display, fontSize: 52, fontWeight: 600, lineHeight: 1.1}}>
        Bukan algoritmanya. <span style={{color: T.danger}}>Datanya.</span>
      </div>

      <div style={{display: 'flex', gap: 40, marginTop: 26, opacity: panelsOut}}>
        <div style={{flex: 1, minHeight: 300}}>
          <CodeBlock code={FORBIDDEN.join('\n')} label="dilarang" tone="bad" highlight={[2, 3, 4]} enterAt={120} />
          <div style={{...useEnter(300), fontFamily: FONT.body, fontSize: 16, color: T.muted, marginTop: 8}}>
            bukan kode repo — pendekatan yang sengaja tidak dipakai
          </div>
        </div>

        <div style={{flex: 1, minHeight: 300}}>
          <CodeBlock code={ALLOWED.join('\n')} label="dipakai" tone="ok" highlight={[1]} enterAt={200} />
          <div style={{...useEnter(340), fontFamily: FONT.body, fontSize: 16, color: T.muted, marginTop: 8}}>
            scripts/preprocess.py · fill_feature_gaps
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 500,
          width: '100%',
          display: 'flex',
          gap: 18,
          opacity: interpolate(frame, [1080, 1130, 1270, 1320], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        {TRAPS.map((trap, index) => (
          <TrapCard key={trap.kode} trap={trap} index={index} />
        ))}
      </div>

      <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%'}}>
        <div style={{opacity: bottomSwap}}>
          <LeakDiagram enterAt={380} />
        </div>

        <div style={{position: 'absolute', left: 0, right: 0, bottom: 60, display: 'flex', justifyContent: 'center', opacity: split > 0 ? 0 : 1}}>
          <Terminal typing="uv run pytest -q" lines={PYTEST_LINES} enterAt={950} />
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, bottom: 120, width: '100%', opacity: split}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14}}>
          <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted}}>
            split kronologis berdasarkan tanggal target
          </div>
          <div style={{fontFamily: FONT.mono, fontSize: 16, color: T.muted}}>
            {fmt(meta.train + meta.val + meta.test, 0)} baris supervised
          </div>
        </div>
        <SplitBar
          segments={[
            {label: 'latih 2019–2021', value: meta.train, tone: 'mute'},
            {label: 'validasi 2022', value: meta.val, tone: 'mute'},
            {label: 'uji 2023', value: meta.test, tone: 'accent'},
          ]}
          note="TIDAK ADA SHUFFLING · 2023 DISENTUH SEKALI"
          enterAt={1290}
        />
      </div>
    </SceneShell>
  );
};
