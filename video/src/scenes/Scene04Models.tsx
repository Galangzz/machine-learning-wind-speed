import {useCurrentFrame} from 'remotion';
import {SceneShell} from '../components/SceneShell';
import {ModelCard} from '../components/ModelCard';
import {FeatureGrid, FeatureLegend} from '../components/FeatureGrid';
import {Kicker} from '../components/Kicker';
import {useEnter} from '../anim';
import {FONT, T, TYPE} from '../theme';
import meta from '../data/meta.json';
import features from '../data/features.json';

const MODELS = [
  {name: 'Persistence', note: 'baseline · salin hari ini', glyph: 'arrow' as const, tone: 'warn' as const, at: 40},
  {name: 'Linear Regression', note: 'model linear', glyph: 'line' as const, tone: 'mute' as const, at: 130},
  {name: 'SVR', note: 'kernel RBF', glyph: 'curve' as const, tone: 'accent' as const, at: 190},
  {name: 'Fine Tree', note: 'pohon keputusan dangkal', glyph: 'tree' as const, tone: 'mute' as const, at: 260},
  {name: 'Random Forest', note: '300 pohon', glyph: 'forest' as const, tone: 'mute' as const, at: 330},
];

const FEATURES = [
  'wind_speed_lag0',
  'wind_speed_lag1',
  'wind_speed_lag2',
  'wind_speed_lag3',
  'wind_speed_lag4',
  'wind_speed_lag5',
  'wind_speed_lag6',
  'wind_speed_lag7',
  'wind_dir_sin',
  'wind_dir_cos',
  'temperature_50m',
  'pressure',
  'relative_humidity',
  'precipitation',
  'doy_sin',
  'doy_cos',
];

const GROUPS = [
  {label: 'lag kecepatan angin', count: 8, tone: 'mute' as const},
  {label: 'arah angin', count: 2, tone: 'accent' as const},
  {label: 'meteorologi', count: 4, tone: 'mute' as const},
  {label: 'musim', count: 2, tone: 'accent' as const},
];

const FOLDS = [
  {train: 0.0, trainEnd: 0.5, testStart: 0.5, testEnd: 0.66},
  {train: 0.0, trainEnd: 0.66, testStart: 0.66, testEnd: 0.83},
  {train: 0.0, trainEnd: 0.83, testStart: 0.83, testEnd: 1.0},
];

const Fold: React.FC<{index: number; at: number}> = ({index, at}) => {
  const fold = FOLDS[index];
  const style = useEnter(at);
  const width = 520;
  return (
    <div style={{...style, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10}}>
      <div style={{width: 58, fontFamily: FONT.mono, fontSize: 15, color: T.muted}}>fold {index + 1}</div>
      <svg width={width} height={26}>
        <rect x={0} y={0} width={width * (fold.trainEnd - fold.train)} height={22} fill={T.accentSoft} />
        <rect x={width * fold.testStart} y={0} width={width * (fold.testEnd - fold.testStart)} height={22} fill={T.accent} />
      </svg>
    </div>
  );
};

export const Scene04Models: React.FC = () => {
  const frame = useCurrentFrame();
  if (features.ranked.length !== meta.features) {
    throw new Error(`feature count mismatch: ${features.ranked.length} vs ${meta.features}`);
  }

  return (
    <SceneShell index={4} total={7} kicker="Lima peramal · protokol latih">
      <div style={{...useEnter(0), fontFamily: FONT.display, fontSize: 52, fontWeight: 600}}>
        Lima peramal, satu protokol
      </div>

      <div style={{display: 'flex', gap: 18, marginTop: 28}}>
        {MODELS.map((model) => (
          <ModelCard
            key={model.name}
            name={model.name}
            note={model.note}
            glyph={model.glyph}
            tone={model.tone}
            enterAt={model.at}
          />
        ))}
      </div>

      <div style={{display: 'flex', gap: 56, marginTop: 40}}>
        <div>
          <Kicker text={`${meta.features} fitur masuk`} enterAt={480} tone="accent" />
          <FeatureGrid features={FEATURES} groups={GROUPS} enterAt={500} />
          <FeatureLegend groups={GROUPS} enterAt={560} />
        </div>

        <div style={{flex: 1}}>
          <Kicker text="TimeSeriesSplit · hanya di dalam data latih" enterAt={880} tone="accent" />
          <div style={{marginTop: 6}}>
            {FOLDS.map((_, index) => (
              <Fold key={index} index={index} at={900 + index * 30} />
            ))}
          </div>
          <div style={{...useEnter(1000), display: 'flex', gap: 22, marginTop: 8, fontFamily: FONT.body, fontSize: 15, color: T.muted}}>
            <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
              <span style={{width: 16, height: 10, background: T.accentSoft, display: 'inline-block'}} /> latih
            </span>
            <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
              <span style={{width: 16, height: 10, background: T.accent, display: 'inline-block'}} /> validasi internal
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          ...useEnter(1080),
          position: 'absolute',
          left: 0,
          bottom: 0,
          display: 'flex',
          gap: 40,
          alignItems: 'baseline',
          borderTop: `1px solid ${T.rule}`,
          paddingTop: 16,
          width: '100%',
          fontFamily: FONT.body,
          fontSize: TYPE.small,
          color: T.muted,
        }}
      >
        <span style={{color: T.ink}}>refit pada latih + validasi</span>
        <span>→</span>
        <span style={{color: T.ink}}>uji 2023 sekali</span>
        <span style={{marginLeft: 'auto', fontFamily: FONT.mono, fontSize: 16}}>
          {frame > 1080 ? 'scaler di-fit pada train saja' : ''}
        </span>
      </div>
    </SceneShell>
  );
};
