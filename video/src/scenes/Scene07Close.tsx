import {interpolate, useCurrentFrame} from 'remotion';
import {SceneShell} from '../components/SceneShell';
import {useEnter} from '../anim';
import {FONT, T, TYPE, fmt} from '../theme';
import {IDENTITY} from '../identity';
import metrics from '../data/metrics.json';
import meta from '../data/meta.json';

const SVR = metrics.models.find((model) => model.name === 'SVR');
const LR = metrics.models.find((model) => model.name === 'Linear Regression');
if (!SVR || !LR) throw new Error('SVR or Linear Regression missing from metrics.json');

const COMPLEXITY_GAIN_PCT = ((LR.rmse - SVR.rmse) / LR.rmse) * 100;

const TAKEAWAYS = [
  {
    kode: '01',
    teks: 'Protokol evaluasi menentukan arti sebuah angka.',
    detail: `R² ${fmt(meta.paperR2, 2)} dan R² ${fmt(SVR.r2, 4)} mengukur dua tugas yang berbeda.`,
  },
  {
    kode: '02',
    teks: 'Kompleksitas model bukan kuncinya.',
    detail: `SVR hanya ${fmt(COMPLEXITY_GAIN_PCT, 1)}% lebih baik daripada Linear Regression.`,
  },
  {
    kode: '03',
    teks: 'Error 2 m/s belum cukup untuk operasi.',
    detail: 'Perlu interval ketidakpastian sebelum dipakai untuk penjadwalan.',
  },
];

const TakeawayRow: React.FC<{item: (typeof TAKEAWAYS)[number]; index: number}> = ({item, index}) => (
  <div
    style={{
      ...useEnter(60 + index * 90),
      display: 'flex',
      gap: 28,
      alignItems: 'baseline',
      borderTop: `1px solid ${T.rule}`,
      paddingTop: 18,
    }}
  >
    <div style={{fontFamily: FONT.mono, fontSize: 17, color: T.muted, width: 34}}>{item.kode}</div>
    <div style={{flex: 1}}>
      <div style={{fontFamily: FONT.display, fontSize: 40, fontWeight: 600, lineHeight: 1.2}}>{item.teks}</div>
      <div style={{fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, marginTop: 6}}>{item.detail}</div>
    </div>
  </div>
);

export const Scene07Close: React.FC = () => {
  const frame = useCurrentFrame();
  const cardOut = interpolate(frame, [560, 640], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cardIn = interpolate(frame, [600, 680], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <SceneShell index={7} total={7} kicker="Penutup">
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: cardOut,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 26,
        }}
      >
        <div style={{...useEnter(0), fontFamily: FONT.display, fontSize: 50, fontWeight: 600, marginBottom: 6}}>
          Tiga hal yang bisa dibawa pulang
        </div>

        {TAKEAWAYS.map((item, index) => (
          <TakeawayRow key={item.kode} item={item} index={index} />
        ))}
      </div>

      <div style={{position: 'absolute', inset: 0, opacity: cardIn, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontFamily: FONT.body, fontSize: TYPE.micro, letterSpacing: 2.4, textTransform: 'uppercase', color: T.muted}}>
          {IDENTITY.course} · Tugas akhir
        </div>
        <div style={{fontFamily: FONT.display, fontSize: 82, fontWeight: 600, lineHeight: 1.05, marginTop: 14}}>{IDENTITY.title}</div>
        <div style={{fontFamily: FONT.display, fontSize: 34, color: T.accent, marginTop: 10}}>{IDENTITY.subtitle}</div>

        <div style={{display: 'flex', gap: 80, marginTop: 48, borderTop: `1px solid ${T.rule}`, paddingTop: 26}}>
          <div style={{fontFamily: FONT.body, fontSize: 20, lineHeight: 1.6, color: T.muted}}>
            <div style={{color: T.ink, fontWeight: 600, fontSize: 24}}>{IDENTITY.name}</div>
            <div>NIM {IDENTITY.nim}</div>
            <div>{IDENTITY.university}</div>
          </div>
          <div style={{fontFamily: FONT.body, fontSize: 20, lineHeight: 1.6, color: T.muted}}>
            <div>Dosen pengampu</div>
            <div style={{color: T.ink}}>{IDENTITY.lecturer}</div>
            <div style={{marginTop: 10, fontFamily: FONT.mono, fontSize: 15, color: T.muted}}>{IDENTITY.credit}</div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
