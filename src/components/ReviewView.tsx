import React from 'react';
import { Volume2, CheckCircle2, RefreshCw } from 'lucide-react';
import { WeakItemRecord } from '../types';
import { OwlMascot } from './OwlMascot';
import { speakRussian, playSfx } from '../utils/audio';

interface ReviewViewProps {
  weakItems: Record<string, WeakItemRecord>;
  learnedLetters: string[];
  soundEnabled: boolean;
  onResolveItem: (key: string) => void;
  onGoToRoadmap: () => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  weakItems,
  learnedLetters,
  soundEnabled,
  onResolveItem,
  onGoToRoadmap,
}) => {
  const items = Object.values(weakItems).sort((a, b) => b.mistakes - a.mistakes);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <OwlMascot
        mood={items.length === 0 ? 'cheering' : 'encouraging'}
        ruPhrase={items.length === 0 ? 'Отли́чно!' : 'Повтори́м вме́сте!'}
        azMessage={
          items.length === 0
            ? 'Hələlik çətinlik çəkdiyin hərf və ya söz yoxdur! Öyrəndiyin hərfləri buradan səsli təkrar edə bilərsən.'
            : 'Tapşırıqlarda səhv etdiyin hərf və sözləri burada topladıq. Dinlə, təkrar et və "Artıq bilirəm" düyməsinə bas!'
        }
        onSpeak={() => speakRussian(items.length === 0 ? 'Отлично!' : 'Повторим!')}
      />

      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((rec) => (
            <div
              key={rec.key}
              className="bg-white border border-orange-200 rounded-3xl p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-orange-700">
                  Dərs {rec.lessonId} · {rec.type === 'letter' ? 'Hərf' : 'Söz'}
                </span>
                <span className="text-xs font-bold text-slate-400 tabular-nums">
                  Təkrar sayı: {rec.mistakes}
                </span>
              </div>

              <div className="flex items-center justify-between bg-orange-50 rounded-2xl p-4">
                <span className="text-3xl font-extrabold text-slate-900">{rec.item}</span>
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click', soundEnabled);
                    speakRussian(rec.item);
                  }}
                  aria-label={`${rec.item} səsini dinlə`}
                  className="w-12 h-12 rounded-xl bg-white hover:bg-sky-50 text-sky-700 flex items-center justify-center cursor-pointer border border-orange-200"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  playSfx('success', soundEnabled);
                  onResolveItem(rec.key);
                }}
                className="w-full h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Təkrar etdim, bildim!</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-sky-600" />
              <span>Sürətli Səsli Təkrar</span>
            </h2>
            <button
              type="button"
              onClick={onGoToRoadmap}
              className="text-sm font-extrabold text-emerald-700 hover:underline cursor-pointer"
            >
              Dərslərə qayıt →
            </button>
          </div>

          {learnedLetters.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {learnedLetters.map((ltr) => (
                <button
                  key={ltr}
                  type="button"
                  onClick={() => {
                    playSfx('click', soundEnabled);
                    speakRussian(ltr);
                  }}
                  className="h-20 rounded-2xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <span className="text-2xl font-extrabold text-slate-900">
                    {ltr} {ltr.toLowerCase()}
                  </span>
                  <Volume2 className="w-4 h-4 text-sky-600" />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-base font-semibold text-slate-600">
              1-ci dərsə başla — öyrəndiyin hərflər burada toplanacaq!
            </p>
          )}
        </div>
      )}
    </div>
  );
};
