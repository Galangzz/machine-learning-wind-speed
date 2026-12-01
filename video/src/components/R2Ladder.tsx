import {useEnter, useProgress} from '../anim';
import {FONT, T, TYPE, type Tone, toneColor} from '../theme';

type Step = {value: number; label: string; tone: Tone};

type Props = {steps: Step[]; enterAt: number};

const formatR2 = (value: number): string => {
  const fixed = value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
  const [whole, fraction] = fixed.split('.');
  const padded = (fraction ?? '').padEnd(2, '0');
  return `${whole},${padded}`;
};

const StepBar: React.FC<{step: Step; index: number; max: number; enterAt: number; baseline: number}> = ({
  step,
  index,
  max,
  enterAt,
  baseline,
}) => {
  const p = useProgress(enterAt + index * 14, 24);
  const height = (step.value / max) * baseline * p;
  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'}}>
      <div
        style={{
          fontFamily: FONT.display,
          fontWeight: 600,
          fontSize: 54,
          color: toneColor(step.tone),
          marginBottom: 10,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {formatR2(step.value)}
      </div>
      <div style={{height: baseline, display: 'flex', alignItems: 'flex-end'}}>
        <div style={{width: '100%', height: Math.max(2, height), background: toneColor(step.tone)}} />
      </div>
      <div
        style={{
          marginTop: 14,
          paddingTop: 12,
          borderTop: `1px solid ${T.rule}`,
          fontFamily: FONT.body,
          fontSize: TYPE.small,
          color: T.muted,
          lineHeight: 1.35,
          maxWidth: 300,
        }}
      >
        {step.label}
      </div>
    </div>
  );
};

export const R2Ladder: React.FC<Props> = ({steps, enterAt}) => {
  const max = Math.max(...steps.map((s) => s.value));
  return (
    <div style={{...useEnter(enterAt), display: 'flex', gap: 56, alignItems: 'flex-end'}}>
      {steps.map((step, index) => (
        <StepBar key={step.label} step={step} index={index} max={max} enterAt={enterAt} baseline={260} />
      ))}
    </div>
  );
};
