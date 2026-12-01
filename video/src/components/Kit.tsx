import {BarChart, ReferenceLine} from './BarChart';
import {Callout} from './Callout';
import {CodeBlock} from './CodeBlock';
import {FeatureGrid, FeatureLegend} from './FeatureGrid';
import {Kicker} from './Kicker';
import {ModelCard} from './ModelCard';
import {R2Ladder} from './R2Ladder';
import {SceneShell} from './SceneShell';
import {SplitBar} from './SplitBar';
import {Stat} from './Stat';
import {Terminal} from './Terminal';
import metrics from '../data/metrics.json';
import features from '../data/features.json';
import pytest from '../data/pytest.json';
import meta from '../data/meta.json';
import {T, TYPE, fmt} from '../theme';
import {useVideoFonts} from '../useVideoFonts';

const Section: React.FC<{name: string; children: React.ReactNode}> = ({name, children}) => (
  <div style={{marginBottom: 44}}>
    <div style={{fontFamily: 'JetBrains Mono', fontSize: 14, color: T.rule, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10}}>
      {name}
    </div>
    {children}
  </div>
);

export const Kit: React.FC = () => {
  useVideoFonts();
  const svr = metrics.models.find((model) => model.name === 'SVR');
  if (!svr) throw new Error('SVR missing from metrics.json');
  const rows = [...metrics.models]
    .sort((a, b) => b.rmse - a.rmse)
    .map((model) => ({
      label: model.name,
      value: model.rmse,
      tone: model.name === 'Persistence' ? ('warn' as const) : model.name === 'SVR' ? ('accent' as const) : ('mute' as const),
    }));

  return (
    <SceneShell index={1} total={7} kicker="Kit komponen">
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 64}}>
        <Section name="Kicker">
          <Kicker text="kontrak informasi" enterAt={0} tone="accent" />
        </Section>
        <Section name="Stat">
          <Stat value={fmt(svr.r2, 4)} label="R² maksimum pada tugas t+1" tone="danger" enterAt={0} />
        </Section>

        <Section name="Callout">
          <Callout
            title="Kebocoran informasi"
            body="Interpolasi mengisi hari t dengan nilai hari t+1. Itu bukan pengisian data."
            tone="danger"
            enterAt={0}
          />
        </Section>
        <Section name="ModelCard">
          <div style={{display: 'flex', gap: 12}}>
            <ModelCard name="Persistence" note="baseline" glyph="arrow" tone="warn" enterAt={0} />
            <ModelCard name="SVR" note="kernel RBF" glyph="curve" tone="accent" enterAt={4} />
          </div>
        </Section>

        <Section name="CodeBlock — dilarang">
          <CodeBlock
            code={'# menarik nilai hari t+1 ke hari t\nout[cols].interpolate(limit_area="inside")'}
            label="dilarang"
            tone="bad"
            enterAt={0}
          />
        </Section>
        <Section name="CodeBlock — dipakai">
          <CodeBlock
            code={'# hanya dari masa lalu\nout[columns] = out[columns].ffill(limit=limit)'}
            label="dipakai"
            tone="ok"
            enterAt={0}
          />
        </Section>

        <Section name="Terminal">
          <Terminal typing="uv run pytest -q" lines={pytest.lines} enterAt={0} />
        </Section>
        <Section name="SplitBar">
          <SplitBar
            segments={[
              {label: 'latih 2019–2021', value: meta.train, tone: 'mute'},
              {label: 'validasi 2022', value: meta.val, tone: 'mute'},
              {label: 'uji 2023', value: meta.test, tone: 'accent'},
            ]}
            note="TIDAK ADA SHUFFLING"
            enterAt={0}
          />
        </Section>

        <div style={{gridColumn: '1 / -1'}}>
          <Section name="BarChart">
            <BarChart rows={rows} unit="RMSE (m/s) · uji 2023" enterAt={0} digits={4} />
            <ReferenceLine label="baseline persistence" />
          </Section>
        </div>

        <Section name="R2Ladder">
          <R2Ladder
            steps={[
              {value: meta.paperR2, label: 'paper · bulanan same-period', tone: 'accent'},
              {value: meta.sanityR2, label: 'replikasi bulanan', tone: 'mute'},
              {value: svr.r2, label: 'harian t+1', tone: 'danger'},
            ]}
            enterAt={0}
          />
        </Section>

        <Section name="FeatureGrid">
          <FeatureGrid
            features={features.ranked.map((row) => row.feature).slice(0, 16)}
            groups={[
              {label: 'lag', count: 8, tone: 'mute'},
              {label: 'arah', count: 2, tone: 'accent'},
              {label: 'meteo', count: 4, tone: 'mute'},
              {label: 'musim', count: 2, tone: 'accent'},
            ]}
            enterAt={0}
          />
          <FeatureLegend
            groups={[
              {label: 'lag', count: 8, tone: 'mute'},
              {label: 'arah', count: 2, tone: 'accent'},
            ]}
            enterAt={0}
          />
        </Section>
      </div>

      <div style={{fontFamily: 'Inter', fontSize: TYPE.micro, color: T.muted}}>
        Semua angka diambil dari src/data/*.json hasil ekstraksi results/*.csv.
      </div>
    </SceneShell>
  );
};
