import React from 'react';
import { stripStressMarks } from '../utils/audio';

interface StressedWordProps {
  word: string; // Can contain combining acute accent
  stressIndex?: number; // Index in clean word (without combining mark)
  className?: string;
  highlightColorClass?: string;
}

export const StressedWord: React.FC<StressedWordProps> = ({
  word,
  stressIndex,
  className = '',
  highlightColorClass = 'text-orange-600 underline decoration-orange-400 decoration-2 underline-offset-4',
}) => {
  const clean = stripStressMarks(word);

  // If no explicit stressIndex is passed, try finding combining acute accent position in raw string
  let resolvedIndex = stressIndex;
  if (resolvedIndex === undefined && word.includes('\u0301')) {
    const rawChars = Array.from(word);
    let cleanPos = -1;
    for (let i = 0; i < rawChars.length; i++) {
      if (rawChars[i] === '\u0301') {
        resolvedIndex = cleanPos;
        break;
      }
      cleanPos++;
    }
  }

  const chars = Array.from(clean);

  return (
    <span className={className}>
      {chars.map((ch, idx) =>
        idx === resolvedIndex ? (
          <span key={idx} className={`font-extrabold ${highlightColorClass}`}>
            {ch}
            {'\u0301'}
          </span>
        ) : (
          <React.Fragment key={idx}>{ch}</React.Fragment>
        )
      )}
    </span>
  );
};
