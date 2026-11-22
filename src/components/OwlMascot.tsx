import React from 'react';
import { Volume2 } from 'lucide-react';

export type OwlMood = 'happy' | 'cheering' | 'thinking' | 'encouraging';

interface OwlMascotProps {
  mood?: OwlMood;
  ruPhrase?: string;
  azMessage: string;
  onSpeak?: () => void;
  compact?: boolean;
}

export const OwlMascot: React.FC<OwlMascotProps> = ({
  mood = 'happy',
  ruPhrase,
  azMessage,
  onSpeak,
  compact = false,
}) => {
  const eyeScaleY = mood === 'cheering' ? 0.85 : 1;
  const wingRotate = mood === 'cheering' ? -22 : mood === 'encouraging' ? -10 : 0;

  return (
    <div className={`flex items-start gap-4 ${compact ? 'items-center' : ''}`}>
      {/* Handcrafted SVG Owl Mascot ("Bayquş Bilik") */}
      <button
        type="button"
        onClick={onSpeak}
        aria-label="Bayquş Bilik — dinləmək üçün kliklə"
        className={`shrink-0 group relative focus:outline-none transition-transform duration-200 hover:scale-105 active:scale-95 ${
          compact ? 'w-16 h-16' : 'w-20 h-20 sm:w-24 sm:h-24'
        }`}
      >
        <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          {/* Body */}
          <ellipse cx="60" cy="68" rx="38" ry="42" fill="#0284C7" />
          {/* Belly */}
          <ellipse cx="60" cy="79" rx="25" ry="26" fill="#E0F2FE" />
          {/* Belly feather lines */}
          <path d="M50 72 Q54 76 58 72" stroke="#7DD3FC" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M62 72 Q66 76 70 72" stroke="#7DD3FC" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M55 84 Q60 88 65 84" stroke="#7DD3FC" strokeWidth="2.5" fill="none" strokeLinecap="round" />

          {/* Left Wing */}
          <ellipse
            cx="22"
            cy="70"
            rx="11"
            ry="24"
            fill="#0369A1"
            transform={`rotate(${wingRotate} 22 65)`}
          />
          {/* Right Wing */}
          <ellipse
            cx="98"
            cy="70"
            rx="11"
            ry="24"
            fill="#0369A1"
            transform={`rotate(${-wingRotate} 98 65)`}
          />

          {/* Ear tufts */}
          <path d="M30 34 L22 16 L44 27 Z" fill="#0369A1" />
          <path d="M90 34 L98 16 L76 27 Z" fill="#0369A1" />

          {/* Eye sockets */}
          <circle cx="44" cy="48" r="16" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />
          <circle cx="76" cy="48" r="16" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />

          {/* Pupils */}
          <g transform={`translate(0, ${mood === 'cheering' ? 2 : 0}) scale(1, ${eyeScaleY})`} style={{ transformOrigin: '60px 48px' }}>
            <circle cx="46" cy="48" r="7.5" fill="#0F172A" />
            <circle cx="74" cy="48" r="7.5" fill="#0F172A" />
            <circle cx="48.5" cy="45" r="2.6" fill="#FFFFFF" />
            <circle cx="76.5" cy="45" r="2.6" fill="#FFFFFF" />
          </g>

          {/* Glasses / Scholarly brow accent */}
          <circle cx="44" cy="48" r="16.5" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
          <circle cx="76" cy="48" r="16.5" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
          <line x1="60" y1="48" x2="60" y2="48" stroke="#F59E0B" strokeWidth="3" />
          <path d="M60 47 L60 47" stroke="#F59E0B" strokeWidth="2" />

          {/* Beak */}
          <path d="M54 56 L66 56 L60 66 Z" fill="#F97316" stroke="#EA580C" strokeWidth="1" strokeLinejoin="round" />

          {/* Feet */}
          <path d="M44 108 L40 115 M48 109 L48 116 M52 108 L55 115" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M68 108 L65 115 M72 109 L72 116 M76 108 L80 115" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </button>

      {/* Speech Bubble */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm relative">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            {ruPhrase && (
              <p className="text-lg font-extrabold text-sky-700 leading-snug">
                {ruPhrase}
              </p>
            )}
            <p className="text-sm sm:text-base font-semibold text-slate-700 leading-relaxed">
              {azMessage}
            </p>
          </div>
          {onSpeak && (
            <button
              type="button"
              onClick={onSpeak}
              aria-label="Səsli təkrar dinlə"
              className="shrink-0 w-11 h-11 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
