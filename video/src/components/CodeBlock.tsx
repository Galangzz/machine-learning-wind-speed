import React from 'react';
import {useEnter} from '../anim';
import {FONT, T, TYPE} from '../theme';

type Props = {
  code: string;
  language?: 'python';
  highlight?: number[];
  tone?: 'ok' | 'bad';
  label?: string;
  enterAt: number;
};

const KEYWORDS = /\b(def|return|if|elif|else|for|in|and|or|not|None|True|False|with|as|import|from|lambda)\b/;
const TOKEN = /(#.*$)|('[^']*'|"[^"]*")|(\b\d+(?:\.\d+)?\b)|(\b(?:def|return|if|elif|else|for|in|and|or|not|None|True|False|with|as|import|from|lambda)\b)/g;

const colorFor = (token: string): string => {
  if (token.startsWith('#')) return T.muted;
  if (token.startsWith('"') || token.startsWith("'")) return T.warn;
  if (/^\d/.test(token)) return T.accent;
  if (KEYWORDS.test(token)) return T.accent;
  return T.ink;
};

const renderLine = (line: string, key: number): React.ReactNode => {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(TOKEN.source, 'g');
  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) parts.push(line.slice(lastIndex, match.index));
    parts.push(
      <span key={`${key}-${match.index}`} style={{color: colorFor(match[0]), fontStyle: match[0].startsWith('#') ? 'italic' : undefined}}>
        {match[0]}
      </span>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < line.length) parts.push(line.slice(lastIndex));
  return parts;
};

export const CodeBlock: React.FC<Props> = ({code, highlight = [], tone = 'ok', label, enterAt}) => {
  const style = useEnter(enterAt);
  const lines = code.split('\n');
  const accent = tone === 'bad' ? T.danger : T.accent;

  return (
    <div
      style={{
        ...style,
        background: T.surface,
        border: `1px solid ${T.rule}`,
        borderTop: `3px solid ${accent}`,
        fontFamily: FONT.mono,
        fontSize: 21,
        lineHeight: 1.6,
      }}
    >
      {label ? (
        <div
          style={{
            fontFamily: FONT.body,
            fontSize: TYPE.micro,
            letterSpacing: 2,
            textTransform: 'uppercase',
            color: accent,
            padding: '12px 20px',
            borderBottom: `1px solid ${T.rule}`,
          }}
        >
          {label}
        </div>
      ) : null}
      <div style={{padding: '16px 20px'}}>
        {lines.map((line, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              background: highlight.includes(index) ? (tone === 'bad' ? '#F3E1DE' : T.accentSoft) : 'transparent',
              whiteSpace: 'pre',
            }}
          >
            <span style={{width: 28, color: T.rule, userSelect: 'none', flexShrink: 0}}>{index + 1}</span>
            <span>{renderLine(line, index)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
