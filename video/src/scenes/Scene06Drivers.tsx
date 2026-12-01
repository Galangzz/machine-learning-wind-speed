import {SceneShell} from '../components/SceneShell';
import {Kicker} from '../components/Kicker';
import {Callout} from '../components/Callout';
import {useEnter, useProgress} from '../anim';
import {FONT, T, TYPE, fmt} from '../theme';
import features from '../data/features.json';
import errors from '../data/errors.json';

const TOP = features.ranked.slice(0, 6);
const MAX = TOP[0].permutation;

const toneFor = (feature: string): string => {
  if (feature.startsWith('wind_dir')) return T.accent;
  if (feature.startsWith('doy')) return T.accent;
  return T.muted;
};


const SEASON_MAX = Math.max(
  ...errors.bySeason.map((row) => row.rmse),
  1
);

const seasonValue = (season: string, model: string): number => {
  const row = errors.bySeason.find((entry) => entry.season === season && entry.model === model);
  if (!row) throw new Error(`missing season row ${season}/${model}`);
  return row.rmse;
};

const levelValue = (level: string, model: string): number => {
  const row = errors.byLevel.find((entry) => entry.level === level && entry.model === model);
  if (!row) throw new Error(`missing level row ${level}/${model}`);
  return row.rmse;
};

const SeasonColumn: React.FC<{season: string; index: number}> = ({season, index}) => {
  const svr = seasonValue(season, 'SVR');
  const persistence = seasonValue(season, 'Persistence');
  const p = useProgress(560 + index * 16, 24);
  const scale = (value: number) => (value / SEASON_MAX) * 190 * p;

  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
      <div style={{display: 'flex', gap: 8, alignItems: 'flex-end', height: 200}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', width: 44}}>
          <div style={{fontFamily: FONT.mono, fontSize: 14, color: T.accent, marginBottom: 4}}>{fmt(svr, 2)}</div>
          <div style={{width: 34, height: scale(svr), background: T.accent}} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', width: 44}}>
          <div style={{fontFamily: FONT.mono, fontSize: 14, color: T.warn, marginBottom: 4}}>{fmt(persistence, 2)}</div>
          <div style={{width: 34, height: scale(persistence), background: T.warn}} />
        </div>
      </div>
      <div style={{fontFamily: FONT.body, fontSize: 18, color: T.ink}}>{season}</div>
    </div>
  );
};

const ImportanceRow: React.FC<{row: (typeof TOP)[number]; index: number}> = ({row, index}) => {
  const p = useProgress(100 + index * 22, 22);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, height: 52}}>
      <div style={{width: 270, textAlign: 'right', fontFamily: FONT.mono, fontSize: 19, color: T.ink}}>{row.feature}</div>
      <div style={{flex: 1, height: 26, background: '#EFEAE0'}}>
        <div style={{width: `${(row.permutation / MAX) * 100 * p}%`, height: '100%', background: toneFor(row.feature)}} />
      </div>
      <div style={{width: 92, fontFamily: FONT.mono, fontSize: 18, color: toneFor(row.feature)}}>
        {fmt(row.permutation, 4)}
      </div>
    </div>
  );
};

export const Scene06Drivers: React.FC = () => {

  return (
    <SceneShell index={6} total={7} kicker="Fitur dan pola error">
      <div style={{...useEnter(0), fontFamily: FONT.display, fontSize: 50, fontWeight: 600}}>
        Bukan temperatur — <span style={{color: T.accent}}>arah angin</span>
      </div>

      <div style={{display: 'flex', gap: 64, marginTop: 30}}>
        <div style={{width: 860}}>
          <Kicker text="permutation importance · model terbaik" enterAt={60} tone="accent" />
          <div style={{marginTop: 6}}>
            {TOP.map((row, index) => (
              <ImportanceRow key={row.feature} row={row} index={index} />
            ))}
          </div>
          <div style={{...useEnter(300), fontFamily: FONT.body, fontSize: 16, color: T.muted, marginTop: 10, marginLeft: 286}}>
            temperatur berada di peringkat 4 — klaim paper tidak berlaku pada tugas t+1
          </div>
        </div>

        <div style={{flex: 1}}>
          <Kicker text="RMSE per musim · SVR vs persistence" enterAt={520} tone="accent" />
          <div style={{display: 'flex', gap: 10, marginTop: 10}}>
            {errors.seasons.map((season, index) => (
              <SeasonColumn key={season} season={season} index={index} />
            ))}
          </div>
          <div style={{...useEnter(640), display: 'flex', gap: 20, fontFamily: FONT.body, fontSize: 15, color: T.muted, marginTop: 10}}>
            <span style={{display: 'flex', alignItems: 'center', gap: 7}}>
              <span style={{width: 12, height: 10, background: T.accent, display: 'inline-block'}} /> SVR
            </span>
            <span style={{display: 'flex', alignItems: 'center', gap: 7}}>
              <span style={{width: 12, height: 10, background: T.warn, display: 'inline-block'}} /> persistence
            </span>
          </div>
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', display: 'flex', gap: 56, alignItems: 'flex-end'}}>
        <Callout
          title={`Tertile angin tinggi · SVR ${fmt(levelValue('high', 'SVR'), 2)} m/s`}
          body={`lebih buruk daripada Random Forest ${fmt(
            levelValue('high', 'Random Forest'),
            2
          )} m/s — justru saat daya yang dibangkitkan paling besar.`}
          tone="danger"
          enterAt={900}
        />
        <div style={{...useEnter(1000), fontFamily: FONT.body, fontSize: TYPE.small, color: T.muted, maxWidth: 520}}>
          DJF tetap musim tersulit, tetapi SVR masih unggul {fmt(seasonValue('DJF', 'Persistence') - seasonValue('DJF', 'SVR'), 2)} m/s
          atas persistence di sana.
        </div>
      </div>
    </SceneShell>
  );
};
