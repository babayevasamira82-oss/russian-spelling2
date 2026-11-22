import React from 'react';
import { Volume2, Award, Star, Flame } from 'lucide-react';
import { AppProgressState } from '../types';
import { RUSSIAN_ALPHABET_33, BADGES_META } from '../data/curriculumMeta';
import { speakRussian, playSfx } from '../utils/audio';

interface AchievementsViewProps {
  progress: AppProgressState;
  totalStars: number;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  progress,
  totalStars,
}) => {
  const completedLessonsCount = Object.values(progress.lessons).filter(
    (l) => l.stars >= 2
  ).length;
  const percent = Math.round((completedLessonsCount / 28) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Top Stats Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center gap-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500">
            <Star className="w-8 h-8 fill-amber-400" />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">{totalStars}</p>
            <p className="text-sm font-bold text-slate-500">Qazanılan ulduzlar</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center gap-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
            <Flame className="w-8 h-8 fill-orange-500" />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {progress.streak.count} gün
            </p>
            <p className="text-sm font-bold text-slate-500">Gündəlik məşq seriyası</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center gap-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {progress.badges.length} / {BADGES_META.length}
            </p>
            <p className="text-sm font-bold text-slate-500">Qazanılan nişanlar</p>
          </div>
        </div>
      </section>

      {/* Course Progress Bar */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">
            Dərslik üzrə irəliləyiş (28 dərs)
          </h2>
          <span className="text-base font-extrabold text-emerald-700 tabular-nums">
            {completedLessonsCount} / 28 dərs ({percent}%)
          </span>
        </div>
        <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${Math.max(percent, completedLessonsCount > 0 ? 4 : 0)}%` }}
          />
        </div>
      </section>

      {/* 33-Letter Alphabet Map */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-extrabold text-slate-900">
            Rus Əlifbası Xəritəsi ({progress.learnedLetters.length} / 33 hərf açılıb)
          </h2>
          <span className="text-sm font-semibold text-slate-500">
            Öyrənilmiş hərflərə basıb səsini dinləyə bilərsən
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-11 gap-2.5">
          {RUSSIAN_ALPHABET_33.map((item) => {
            const unlocked = progress.learnedLetters.includes(item.letter);
            return (
              <button
                key={item.letter}
                type="button"
                onClick={() => {
                  if (unlocked) {
                    playSfx('click', progress.soundEnabled);
                    speakRussian(item.letter);
                  }
                }}
                aria-label={`${item.letter} hərfi (Dərs ${item.lessonId})`}
                className={`p-2.5 rounded-2xl border text-center flex flex-col items-center justify-center gap-0.5 transition-all ${
                  unlocked
                    ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-slate-900 cursor-pointer'
                    : 'bg-slate-50 border-slate-200 text-slate-400 cursor-default'
                }`}
              >
                <span className="text-xl font-extrabold leading-tight">
                  {item.letter}
                  {item.lowercase}
                </span>
                {unlocked ? (
                  <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-0.5">
                    [{item.soundAz}] <Volume2 className="w-3 h-3" />
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-slate-400">Dərs {item.lessonId}</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-900">Nişanlar (🏅)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES_META.map((b) => {
            const earned = progress.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-4 rounded-2xl border flex items-center gap-4 ${
                  earned
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="text-4xl shrink-0">{b.emoji}</div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">{b.titleAz}</h3>
                  <p className="text-xs font-semibold text-slate-600">{b.descAz}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
