import {useEnter} from '../anim';
import {FONT, T, type Tone, toneColor} from '../theme';

type Group = {label: string; count: number; tone: Tone};

type Props = {features: string[]; groups: Group[]; enterAt: number};

export const FeatureGrid: React.FC<Props> = ({features, groups, enterAt}) => {
  const style = useEnter(enterAt);
  const counts = groups.reduce((sum, group) => sum + group.count, 0);
  if (counts !== features.length) {
    throw new Error(`FeatureGrid: groups cover ${counts} features, list has ${features.length}`);
  }

  let cursor = 0;
  const cells = groups.flatMap((group) =>
    features.slice(cursor, (cursor += group.count)).map((feature) => ({feature, color: toneColor(group.tone)}))
  );

  return (
    <div style={{...style, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, maxWidth: 980}}>
      {cells.map(({feature, color}, index) => (
        <div
          key={feature}
          style={{
            border: `1px solid ${T.rule}`,
            borderLeft: `3px solid ${color}`,
            background: T.surface,
            padding: '12px 14px',
            fontFamily: FONT.mono,
            fontSize: 18,
            color: T.ink,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            opacity: 1 - (index % 4) * 0.06,
          }}
        >
          {feature}
        </div>
      ))}
    </div>
  );
};

export const FeatureLegend: React.FC<{groups: Group[]; enterAt: number}> = ({groups, enterAt}) => (
  <div style={{...useEnter(enterAt + 8), display: 'flex', gap: 28, marginTop: 18}}>
    {groups.map((group) => (
      <div key={group.label} style={{display: 'flex', alignItems: 'center', gap: 8}}>
        <span style={{width: 10, height: 10, background: toneColor(group.tone), display: 'inline-block'}} />
        <span style={{fontFamily: FONT.body, fontSize: 18, color: T.muted}}>
          {group.label} · {group.count}
        </span>
      </div>
    ))}
  </div>
);
