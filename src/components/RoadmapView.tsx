import React, { useState } from 'react';
import {
  Lock,
  Play,
  Star,
  CheckCircle2,
  KeyRound,
  Award,
  X,
  Volume2,
  BookOpen,
} from 'lucide-react';
import { UNITS_META } from '../data/curriculumMeta';
import { PLACEMENT_TESTS, LESSONS_DATA } from '../data/lessons1to4';
import { AppProgressState } from '../types';
import { OwlMascot } from './OwlMascot';
import { speakRussian, playSfx } from '../utils/audio';

interface RoadmapViewProps {
  progress: AppProgressState;
  totalStars: number;
  onOpenLesson: (lessonId: number) => void;
  onUnlockViaPlacement: (lessonId: number) => void;
}

const UNIT_COLORS: Record<
  string,
  { border: string; accentText: string; buttonBg: string; softBg: string }
> = {
  emerald: {
    border: 'border-emerald-200',
    accentText: 'text-emerald-700',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-700',
    softBg: 'bg-emerald-50',
  },
  sky: {
    border: 'border-sky-200',
    accentText: 'text-sky-700',
    buttonBg: 'bg-sky-600 hover:bg-sky-700',
    softBg: 'bg-sky-50',
  },
  orange: {
    border: 'border-orange-200',
    accentText: 'text-orange-700',
    buttonBg: 'bg-orange-600 hover:bg-orange-700',
    softBg: 'bg-orange-50',
  },
  rose: {
    border: 'border-rose-200',
    accentText: 'text-rose-700',
    buttonBg: 'bg-rose-600 hover:bg-rose-700',
    softBg: 'bg-rose-50',
  },
  amber: {
    border: 'border-amber-200',
    accentText: 'text-amber-800',
    buttonBg: 'bg-amber-600 hover:bg-amber-700',
    softBg: 'bg-amber-50',
  },
  teal: {
    border: 'border-teal-200',
    accentText: 'text-teal-700',
    buttonBg: 'bg-teal-600 hover:bg-teal-700',
    softBg: 'bg-teal-50',
  },
};

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  progress,
  totalStars,
  onOpenLesson,
  onUnlockViaPlacement,
}) => {
  const [unitFilter, setUnitFilter] = useState<number | 'all'>('all');
  const [placementLessonId, setPlacementLessonId] = useState<number | null>(null);
  const [placementIdx, setPlacementIdx] = useState(0);
  const [placementCorrect, setPlacementCorrect] = useState(0);
  const [placementMsg, setPlacementMsg] = useState<string | null>(null);
  const [upcomingModalLesson, setUpcomingModalLesson] = useState<{
    id: number;
    titleRu: string;
    titleAz: string;
    letters: string[];
  } | null>(null);

  // Unit 1 Mini-Check Modal
  const [unitTestOpen, setUnitTestOpen] = useState(false);
  const [unitTestIdx, setUnitTestIdx] = useState(0);
  const [unitTestScore, setUnitTestScore] = useState(0);
  const [unitTestDone, setUnitTestDone] = useState(false);

  const unit1SampleQuestions = [
    ...(LESSONS_DATA[1]?.quiz.slice(0, 1) || []),
    ...(LESSONS_DATA[2]?.quiz.slice(1, 2) || []),
    ...(LESSONS_DATA[3]?.quiz.slice(0, 1) || []),
    ...(LESSONS_DATA[4]?.quiz.slice(1, 2) || []),
  ];

  // Determine recommended next active lesson
  const nextActiveLessonId =
    [1, 2, 3, 4].find((id) => (progress.lessons[id]?.stars || 0) < 2) || 1;

  const visibleUnits =
    unitFilter === 'all' ? UNITS_META : UNITS_META.filter((u) => u.id === unitFilter);

  const handleOpenPlacement = (lessonId: number) => {
    playSfx('click', progress.soundEnabled);
    setPlacementLessonId(lessonId);
    setPlacementIdx(0);
    setPlacementCorrect(0);
    setPlacementMsg(null);
  };

  const handleAnswerPlacement = (isCorrect: boolean) => {
    if (!placementLessonId) return;
    const questions = PLACEMENT_TESTS[placementLessonId] || [];
    const nextCorrect = isCorrect ? placementCorrect + 1 : placementCorrect;

    if (isCorrect) {
      playSfx('success', progress.soundEnabled);
      setPlacementCorrect(nextCorrect);
    } else {
      playSfx('tryAgain', progress.soundEnabled);
    }

    if (placementIdx < questions.length - 1) {
      setPlacementIdx((i) => i + 1);
    } else {
      if (nextCorrect === questions.length) {
        playSfx('celebration', progress.soundEnabled);
        onUnlockViaPlacement(placementLessonId);
        setPlacementMsg('Молодец! Bütün suallara düzgün cavab verdin — dərs açıldı!');
      } else {
        setPlacementMsg(
          'Hələ tam hazır görünmürsən. Əvvəlki dərsi bir az təkrar et və ya yenidən yoxla!'
        );
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Hero Greeting Banner */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <OwlMascot
              mood="happy"
              ruPhrase={`Приве́т, ${progress.student.name}!`}
              azMessage="Bugün hansı dərsi məşq edək? Hər dərsdə 3 yeni hərf, oxu və əl yazısı səni gözləyir!"
              onSpeak={() => speakRussian(`Привет!`)}
            />
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
              <div>
                <p className="text-xl font-extrabold text-amber-600 tabular-nums">
                  ⭐ {totalStars}
                </p>
                <p className="text-xs font-bold text-slate-500">Ulduz</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-orange-600 tabular-nums">
                  🔥 {progress.streak.count}
                </p>
                <p className="text-xs font-bold text-slate-500">Gün seriyası</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-sky-700 tabular-nums">
                  {progress.learnedLetters.length}/33
                </p>
                <p className="text-xs font-bold text-slate-500">Hərf</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playSfx('click', progress.soundEnabled);
                onOpenLesson(nextActiveLessonId);
              }}
              className="h-14 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Dərs {nextActiveLessonId}-ə davam et</span>
            </button>
          </div>
        </div>
      </section>

      {/* Unit Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setUnitFilter('all')}
          className={`h-11 px-4 rounded-xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            unitFilter === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Bütün dərslər (28)
        </button>
        {UNITS_META.map((u) => (
          <button
            key={u.id}
            type="button"
            onClick={() => setUnitFilter(u.id)}
            className={`h-11 px-4 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              unitFilter === u.id
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Bölmə {u.id}
          </button>
        ))}
      </div>

      {/* 6 Units & 28 Lessons Roadmap */}
      <div className="space-y-8">
        {visibleUnits.map((unit) => {
          const palette = UNIT_COLORS[unit.colorScheme] || UNIT_COLORS.emerald;
          return (
            <section key={unit.id} className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {unit.titleAz}
                </h2>
                <span className="text-sm font-bold text-slate-500">
                  {unit.titleRu} · {unit.lessons.length} dərs
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unit.lessons.map((lesson) => {
                  const rec = progress.lessons[lesson.id];
                  const isUnlocked = lesson.hasContent && Boolean(rec?.unlocked);
                  const stars = rec?.stars || 0;
                  const canPlacementUnlock =
                    lesson.hasContent && !isUnlocked && Boolean(PLACEMENT_TESTS[lesson.id]);

                  return (
                    <div
                      key={lesson.id}
                      className={`bg-white border rounded-3xl p-5 flex flex-col justify-between gap-4 transition-all ${
                        isUnlocked
                          ? `${palette.border} shadow-sm`
                          : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                          <span className={isUnlocked ? palette.accentText : 'text-slate-500'}>
                            Dərs {lesson.id}
                            {lesson.letters.length > 0
                              ? ` · Hərflər: ${lesson.letters.join(' ')}`
                              : ''}
                          </span>
                          {lesson.hasContent ? (
                            <span className="flex items-center gap-0.5 tabular-nums">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-4 h-4 ${
                                    s <= stars
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-slate-200'
                                  }`}
                                />
                              ))}
                            </span>
                          ) : (
                            <span className="text-slate-400">Növbəti mərhələ</span>
                          )}
                        </div>

                        <div>
                          <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                            {lesson.titleRu}
                          </h3>
                          <p className="text-sm font-semibold text-slate-600">{lesson.titleAz}</p>
                        </div>

                        {lesson.subtitleNote && (
                          <p className="text-xs font-bold text-slate-500">{lesson.subtitleNote}</p>
                        )}
                      </div>

                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        {isUnlocked ? (
                          <button
                            type="button"
                            onClick={() => {
                              playSfx('click', progress.soundEnabled);
                              onOpenLesson(lesson.id);
                            }}
                            className={`w-full h-12 px-4 rounded-2xl text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors ${palette.buttonBg}`}
                          >
                            {stars >= 2 ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Təkrar et</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-4 h-4 fill-current" />
                                <span>Dərsə başla</span>
                              </>
                            )}
                          </button>
                        ) : canPlacementUnlock ? (
                          <div className="w-full flex flex-col gap-2">
                            <div className="h-11 px-4 rounded-2xl bg-slate-100 text-slate-500 font-bold text-sm flex items-center justify-center gap-2">
                              <Lock className="w-4 h-4" />
                              <span>Əvvəl Dərs {lesson.id - 1}-dən 2 ⭐ al</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleOpenPlacement(lesson.id)}
                              className="h-11 px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                            >
                              <KeyRound className="w-4 h-4" />
                              <span>Mən artıq bilirəm</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setUpcomingModalLesson({
                                id: lesson.id,
                                titleRu: lesson.titleRu,
                                titleAz: lesson.titleAz,
                                letters: lesson.letters,
                              })
                            }
                            className="w-full h-11 px-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 text-slate-600 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                          >
                            <BookOpen className="w-4 h-4" />
                            <span>Mövzuya bax (tezliklə)</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* End-of-Unit Test Card ("Bölmə testi") */}
                <div
                  className={`rounded-3xl p-5 border-2 border-dashed flex flex-col justify-between gap-4 ${
                    unit.id === 1
                      ? 'bg-emerald-50/60 border-emerald-300'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="space-y-1.5">
                    <span className="text-xs font-extrabold text-slate-500">
                      Обобщающие задания
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-500 shrink-0" />
                      <span>{unit.unitTestTitleAz}</span>
                    </h3>
                    <p className="text-sm font-semibold text-slate-600">
                      {unit.id === 1
                        ? 'Dərs 1–4 üzrə öyrəndiyin 12 hərfi və sözləri yoxla!'
                        : 'Bu bölmənin dərsləri əlavə edildikdən sonra aktiv olacaq.'}
                    </p>
                  </div>
                  {unit.id === 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setUnitTestOpen(true);
                        setUnitTestIdx(0);
                        setUnitTestScore(0);
                        setUnitTestDone(false);
                      }}
                      className="h-12 px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm cursor-pointer transition-colors"
                    >
                      1–4-cü dərslər sınağı
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">Hazırlanır</span>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Placement Test Modal ("Mən artıq bilirəm") */}
      {placementLessonId !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 space-y-5 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-900">
                Dərs {placementLessonId} üçün yoxlama testi
              </h3>
              <button
                type="button"
                onClick={() => setPlacementLessonId(null)}
                aria-label="Bağla"
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {placementMsg ? (
              <div className="space-y-4 text-center py-4">
                <p className="text-lg font-extrabold text-slate-800">{placementMsg}</p>
                <button
                  type="button"
                  onClick={() => {
                    const target = placementLessonId;
                    setPlacementLessonId(null);
                    if (progress.lessons[target]?.unlocked) {
                      onOpenLesson(target);
                    }
                  }}
                  className="h-12 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer"
                >
                  Tamam
                </button>
              </div>
            ) : (
              (() => {
                const q = (PLACEMENT_TESTS[placementLessonId] || [])[placementIdx];
                if (!q) return null;
                return (
                  <div className="space-y-4">
                    <p className="text-sm font-bold text-slate-500">
                      Sual {placementIdx + 1} /{' '}
                      {(PLACEMENT_TESTS[placementLessonId] || []).length}
                    </p>
                    <p className="text-lg font-extrabold text-slate-900">{q.promptAz}</p>
                    {q.audioText && (
                      <button
                        type="button"
                        onClick={() => speakRussian(q.audioText!)}
                        className="h-12 px-5 rounded-xl bg-sky-50 text-sky-700 font-bold flex items-center gap-2 cursor-pointer"
                      >
                        <Volume2 className="w-5 h-5" />
                        <span>Səsi dinlə</span>
                      </button>
                    )}
                    {q.emoji && <p className="text-5xl text-center">{q.emoji}</p>}
                    <div className="grid grid-cols-1 gap-2.5">
                      {q.options.map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => handleAnswerPlacement(o.isCorrect)}
                          className="h-14 px-4 rounded-2xl bg-slate-50 hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-400 font-extrabold text-lg text-slate-900 cursor-pointer"
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* Upcoming Lesson Preview Modal */}
      {upcomingModalLesson && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-3xl p-6 space-y-4 shadow-lg text-center">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setUpcomingModalLesson(null)}
                aria-label="Bağla"
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm font-extrabold text-sky-700">Dərs {upcomingModalLesson.id}</p>
            <h3 className="text-xl font-extrabold text-slate-900">
              {upcomingModalLesson.titleRu}
            </h3>
            <p className="text-base font-bold text-slate-600">{upcomingModalLesson.titleAz}</p>
            {upcomingModalLesson.letters.length > 0 && (
              <p className="text-base font-extrabold text-emerald-700">
                Öyrədiləcək hərflər: {upcomingModalLesson.letters.join(' · ')}
              </p>
            )}
            <p className="text-sm font-semibold text-slate-500 leading-relaxed">
              Bu dərs növbəti mərhələdə tam interaktiv tapşırıqlarla əlavə olunacaq. İndi 1–4-cü
              dərsləri tam məşq edə bilərsən!
            </p>
            <button
              type="button"
              onClick={() => setUpcomingModalLesson(null)}
              className="w-full h-12 rounded-2xl bg-slate-900 text-white font-extrabold cursor-pointer"
            >
              Başa düşdüm
            </button>
          </div>
        </div>
      )}

      {/* Unit 1 Sample Test Modal (Lessons 1-4) */}
      {unitTestOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 space-y-5 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-900">
                1–4-cü Dərslər üzrə Sınaq
              </h3>
              <button
                type="button"
                onClick={() => setUnitTestOpen(false)}
                aria-label="Bağla"
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {unitTestDone ? (
              <div className="text-center space-y-4 py-4">
                <p className="text-4xl">🏆</p>
                <p className="text-xl font-extrabold text-slate-900">
                  Молодец! {unit1SampleQuestions.length} sualdan {unitTestScore} düzgün cavab!
                </p>
                <button
                  type="button"
                  onClick={() => setUnitTestOpen(false)}
                  className="h-12 px-6 rounded-2xl bg-emerald-600 text-white font-extrabold cursor-pointer"
                >
                  Bağla
                </button>
              </div>
            ) : (
              (() => {
                const q = unit1SampleQuestions[unitTestIdx];
                if (!q) return null;
                return (
                  <div className="space-y-4">
                    <p className="text-sm font-bold text-slate-500">
                      Sual {unitTestIdx + 1} / {unit1SampleQuestions.length}
                    </p>
                    <p className="text-lg font-extrabold text-slate-900">{q.promptAz}</p>
                    {q.audioText && (
                      <button
                        type="button"
                        onClick={() => speakRussian(q.audioText!)}
                        className="h-12 px-5 rounded-xl bg-sky-50 text-sky-700 font-bold flex items-center gap-2 cursor-pointer"
                      >
                        <Volume2 className="w-5 h-5" />
                        <span>Səsi dinlə</span>
                      </button>
                    )}
                    {q.emoji && <p className="text-5xl text-center">{q.emoji}</p>}
                    <div className="grid grid-cols-1 gap-2.5">
                      {q.options.map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => {
                            if (o.isCorrect) {
                              playSfx('success', progress.soundEnabled);
                              setUnitTestScore((s) => s + 1);
                            } else {
                              playSfx('tryAgain', progress.soundEnabled);
                            }
                            if (unitTestIdx < unit1SampleQuestions.length - 1) {
                              setUnitTestIdx((i) => i + 1);
                            } else {
                              setUnitTestDone(true);
                            }
                          }}
                          className="h-14 px-4 rounded-2xl bg-slate-50 hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-400 font-extrabold text-lg text-slate-900 cursor-pointer"
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}
    </div>
  );
};
