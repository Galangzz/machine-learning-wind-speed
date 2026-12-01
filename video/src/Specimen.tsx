import {AbsoluteFill} from 'remotion';
import {FONT, PAD, T, TYPE, fmt} from './theme';
import {useVideoFonts} from './useVideoFonts';
import pytest from './data/pytest.json';
import metrics from './data/metrics.json';

const swatches: {name: string; value: string}[] = [
  {name: 'bg', value: T.bg},
  {name: 'surface', value: T.surface},
  {name: 'ink', value: T.ink},
  {name: 'muted', value: T.muted},
  {name: 'rule', value: T.rule},
  {name: 'accent', value: T.accent},
  {name: 'accentSoft', value: T.accentSoft},
  {name: 'warn', value: T.warn},
  {name: 'danger', value: T.danger},
];

export const Specimen: React.FC = () => {
  useVideoFonts();
  const svr = metrics.models.find((model) => model.name === 'SVR');
  if (!svr) throw new Error('SVR missing from metrics.json');

  return (
    <AbsoluteFill style={{backgroundColor: T.bg, color: T.ink, padding: PAD}}>
      <div style={{fontFamily: FONT.body, fontSize: TYPE.micro, letterSpacing: 3, color: T.muted}}>
        SPESIMEN TIPOGRAFI — 1920 × 1080
      </div>

      <div style={{fontFamily: FONT.display, fontSize: TYPE.h1, fontWeight: 600, marginTop: 24, lineHeight: 1.05}}>
        Meramalkan Angin Besok
      </div>

      <div style={{fontFamily: FONT.body, fontSize: TYPE.h3, marginTop: 20, color: T.muted}}>
        Dari regresi bulanan ke peramalan t+1 — 1.826 hari, 2019–2023
      </div>

      <div style={{display: 'flex', gap: 64, marginTop: 48}}>
        <div style={{fontFamily: FONT.body, fontSize: TYPE.body, width: 760}}>
          <div style={{fontWeight: 600, marginBottom: 8}}>Inter SemiBold — 30 px</div>
          <div style={{fontWeight: 500, marginBottom: 8}}>Inter Medium — 30 px, R² {fmt(svr.r2, 4)}</div>
          <div style={{fontWeight: 400, color: T.muted}}>
            Inter Regular — arah angin menempati dua peringkat teratas, disusul musim, baru temperatur.
          </div>
        </div>

        <div style={{fontFamily: FONT.mono, fontSize: 24, background: T.surface, border: `1px solid ${T.rule}`, padding: 24, flex: 1}}>
          <div style={{color: T.muted}}># scripts/preprocess.py</div>
          <div>out[columns] = out[columns].ffill(limit=limit)</div>
          <div style={{color: T.accent}}>{pytest.lines[pytest.lines.length - 1]}</div>
        </div>
      </div>

      <div style={{display: 'flex', gap: 16, marginTop: 56}}>
        {swatches.map((s) => (
          <div key={s.name} style={{flex: 1}}>
            <div style={{height: 72, background: s.value, border: `1px solid ${T.rule}`}} />
            <div style={{fontFamily: FONT.body, fontSize: TYPE.micro, color: T.muted, marginTop: 8}}>
              {s.name} {s.value}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
