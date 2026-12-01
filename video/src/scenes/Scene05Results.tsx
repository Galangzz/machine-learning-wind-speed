import {interpolate, useCurrentFrame} from 'remotion';
import {SceneShell} from '../components/SceneShell';
import {BarChart, ReferenceLine} from '../components/BarChart';
import {R2Ladder} from '../components/R2Ladder';
import {Callout} from '../components/Callout';
import {useEnter} from '../anim';
import {FONT, T, TYPE, fmt} from '../theme';
import metrics from '../data/metrics.json';
import meta from '../data/meta.json';

const TONE: Record<string, 'accent' | 'warn' | 'mute'> = {
  SVR: 'accent',
  Persistence: 'warn',
};

const ROWS = [...metrics.models]
  .sort((a, b) => b.rmse - a.rmse)
  .map((model) => ({label: model.name, value: model.rmse, tone: TONE[model.name] ?? 'mute'}));

const SVR = metrics.models.find((model) => model.name === 'SVR');
const FINE_TREE = metrics.models.find((model) => model.name === 'Fine Tree');

export const Scene05Results: React.FC = () => {
  const frame = useCurrentFrame();
  const bars = interpolate(frame, [820, 890], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ladder = interpolate(frame, [860, 930], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <SceneShell index={5} total={7} kicker="Hasil pada uji 2023">
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: bars,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 26,
          paddingBottom: 40,
        }}
      >
        <div style={{...useEnter(0), fontFamily: FONT.display, fontSize: 52, fontWeight: 600}}>
          Semua model mengalahkan persistence
        </div>

        <BarChart rows={ROWS} unit="RMSE (m/s) · uji 2023" enterAt={40} stagger={10} digits={4} />
        <ReferenceLine label={`baseline persistence ${fmt(metrics.persistenceRmse, 4)} m/s`} enterAt={420} />

        <div style={{display: 'flex', gap: 64, marginTop: 6}}>
          <Callout
            title={`SVR · ${fmt(SVR?.rmse ?? 0, 4)} m/s`}
            body={`${fmt(SVR?.rmseReductionPct ?? 0, 1)}% lebih rendah daripada persistence, tetapi R kuadrat hanya ${fmt(
              SVR?.r2 ?? 0,
              4
            )}.`}
            tone="accent"
            enterAt={560}
          />
          <Callout
            title={`Fine Tree · R kuadrat ${fmt(FINE_TREE?.r2 ?? 0, 4)}`}
            body="Satu-satunya model yang lebih buruk daripada menebak rata-rata uji, meski masih lebih baik daripada persistence."
            tone="danger"
            enterAt={700}
          />
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: ladder,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 40,
          paddingBottom: 30,
        }}
      >
        <div style={{...useEnter(900), fontFamily: FONT.display, fontSize: 52, fontWeight: 600}}>
          Yang berubah bukan modelnya — <span style={{color: T.danger}}>tugasnya</span>.
        </div>

        <R2Ladder
          steps={[
            {value: meta.paperR2, label: 'paper · bulanan, same-period', tone: 'accent'},
            {value: meta.sanityR2, label: 'replikasi bulanan · same-period', tone: 'mute'},
            {value: SVR?.r2 ?? 0, label: 'studi ini · peramalan harian t+1', tone: 'danger'},
          ]}
          enterAt={950}
        />

        <div style={{display: 'flex', gap: 56, borderTop: `1px solid ${T.rule}`, paddingTop: 18}}>
          <div style={{...useEnter(1120), fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, flex: 1}}>
            <span style={{color: T.ink, fontWeight: 600}}>menjawab soal yang jawabannya sudah ada</span>
            <br />
            fitur dan target berasal dari periode yang sama, pada data bulanan yang sudah dihaluskan.
          </div>
          <div style={{...useEnter(1200), fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, flex: 1}}>
            <span style={{color: T.ink, fontWeight: 600}}>menjawab soal yang belum</span>
            <br />
            fitur berhenti di 23:59 hari t, target adalah hari t+1 yang belum teramati.
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
