import { useEffect, useState } from 'react';
import { Volume2, VolumeX, Coffee, X } from 'lucide-react';
import { AppProgressState, LessonStepId } from './types';
import { LESSONS_DATA } from './data/lessons1to4';
import {
  loadProgress,
  saveProgress,
  markStepCompleted,
  completeLessonWithStars,
  recordMistake,
  resolveWeakItem,
  awardBadge,
  getTotalStars,
} from './utils/storage';
import {
  checkRussianVoiceAvailability,
  onVoicesLoaded,
  playSfx,
} from './utils/audio';
import { OnboardingFlow } from './components/OnboardingFlow';
import { RoadmapView } from './components/RoadmapView';
import { LessonWorkspace } from './components/LessonWorkspace';
import { TrickyLettersView } from './components/TrickyLettersView';
import { ReviewView } from './components/ReviewView';
import { AchievementsView } from './components/AchievementsView';

type AppTab = 'roadmap' | 'tricky' | 'review' | 'achievements';

export default function App() {
  const [progress, setProgress] = useState<AppProgressState>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<AppTab>('roadmap');
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [hasRussianVoice, setHasRussianVoice] = useState<boolean>(() =>
    checkRussianVoiceAvailability()
  );
  const [voiceBannerDismissed, setVoiceBannerDismissed] = useState(false);
  const [breakReminderOpen, setBreakReminderOpen] = useState(false);

  // Detect ru-RU TTS voice availability
  useEffect(() => {
    const unsubscribe = onVoicesLoaded((available) => {
      setHasRussianVoice(available);
    });
    return unsubscribe;
  }, []);

  // 12-minute session break reminder
  useEffect(() => {
    if (!progress.student.onboarded) return;
    const timer = setTimeout(() => {
      setBreakReminderOpen(true);
    }, 12 * 60 * 1000);
    return () => clearTimeout(timer);
  }, [progress.student.onboarded]);

  const handleOnboardingComplete = (name: string, avatar: string) => {
    const next: AppProgressState = {
      ...progress,
      student: { name, avatar, onboarded: true },
    };
    saveProgress(next);
    setProgress(next);
  };

  const handleToggleSound = () => {
    const nextSound = !progress.soundEnabled;
    const next = { ...progress, soundEnabled: nextSound };
    saveProgress(next);
    setProgress(next);
    if (nextSound) {
      playSfx('click', true);
    }
  };

  const handleOpenLesson = (lessonId: number) => {
    if (!LESSONS_DATA[lessonId]) return;
    setActiveLessonId(lessonId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUnlockViaPlacement = (lessonId: number) => {
    const existing = progress.lessons[lessonId] || {
      stars: 0,
      completedSteps: [],
      unlocked: true,
    };
    const next: AppProgressState = {
      ...progress,
      lessons: {
        ...progress.lessons,
        [lessonId]: { ...existing, unlocked: true, bypassedViaTest: true },
      },
    };
    saveProgress(next);
    setProgress(next);
  };

  const handleStepComplete = (stepId: LessonStepId, letters?: string[]) => {
    if (!activeLessonId) return;
    setProgress((prev) => markStepCompleted(prev, activeLessonId, stepId, letters));
  };

  const handleFinishLesson = (stars: number) => {
    if (!activeLessonId) return;
    const lesson = LESSONS_DATA[activeLessonId];
    if (!lesson) return;
    setProgress((prev) => completeLessonWithStars(prev, activeLessonId, stars, lesson.letters));
  };

  const handleRecordMistake = (item: string, type: 'letter' | 'word') => {
    if (!activeLessonId) return;
    setProgress((prev) => recordMistake(prev, item, type, activeLessonId));
  };

  if (!progress.student.onboarded) {
    return (
      <OnboardingFlow
        soundEnabled={progress.soundEnabled}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  const totalStars = getTotalStars(progress);
  const weakCount = Object.keys(progress.weakItems).length;
  const activeLesson = activeLessonId ? LESSONS_DATA[activeLessonId] : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveLessonId(null);
              setActiveTab('roadmap');
            }}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Русский с нуля
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Əsas bölmələr"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600"
          >
            <button
              type="button"
              onClick={() => {
                setActiveLessonId(null);
                setActiveTab('roadmap');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeLessonId === null && activeTab === 'roadmap'
                  ? 'border-emerald-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Yol xəritəsi
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveLessonId(null);
                setActiveTab('tricky');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeLessonId === null && activeTab === 'tricky'
                  ? 'border-emerald-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Aldadıcı hərflər
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveLessonId(null);
                setActiveTab('review');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeLessonId === null && activeTab === 'review'
                  ? 'border-emerald-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Təkrar vaxtı{weakCount > 0 ? ` (${weakCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveLessonId(null);
                setActiveTab('achievements');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeLessonId === null && activeTab === 'achievements'
                  ? 'border-emerald-600 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Mənim uğurlarım
            </button>
          </nav>

          {/* Zone 3: Single primary audio control */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={progress.soundEnabled ? 'Səs effektlərini söndür' : 'Səs effektlərini aç'}
              className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {progress.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-700" />
                  <span>Səs açıq</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-500" />
                  <span>Səs bağlı</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Compact Mobile Navigation Row (well within mobile sticky cap) */}
        <div className="md:hidden border-t border-slate-100 px-3 py-1.5 flex items-center justify-around gap-1 overflow-x-auto">
          {[
            { id: 'roadmap' as const, label: 'Dərslər' },
            { id: 'tricky' as const, label: 'Aldadıcı' },
            { id: 'review' as const, label: `Təkrar${weakCount > 0 ? ` (${weakCount})` : ''}` },
            { id: 'achievements' as const, label: 'Uğurlar' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveLessonId(null);
                setActiveTab(item.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                activeLessonId === null && activeTab === item.id
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Russian TTS Fallback Notice (if device lacks Russian TTS voice) */}
      {!hasRussianVoice && !voiceBannerDismissed && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 text-sm font-bold text-amber-950">
            <p>
              🦉 Bayquş Bilik: Cihazında rus dili səsi tapılmadı. Narahat olma — vurğu işarələri və
              vizual rejimlə rahat davam edə bilərsən!
            </p>
            <button
              type="button"
              onClick={() => setVoiceBannerDismissed(true)}
              aria-label="Bildirişi bağla"
              className="p-1.5 rounded-lg hover:bg-amber-100 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {activeLesson ? (
          <LessonWorkspace
            lesson={activeLesson}
            studentName={progress.student.name}
            soundEnabled={progress.soundEnabled}
            completedSteps={progress.lessons[activeLesson.id]?.completedSteps || []}
            onStepComplete={handleStepComplete}
            onPropisiMastery={() => setProgress((p) => awardBadge(p, 'propisi_master'))}
            onRecordMistake={handleRecordMistake}
            onFinishLesson={handleFinishLesson}
            onGoHome={() => {
              setActiveLessonId(null);
              setActiveTab('roadmap');
            }}
            hasNextLesson={Boolean(LESSONS_DATA[activeLesson.id + 1])}
            onOpenNextLesson={() => {
              const nextId = activeLesson.id + 1;
              if (LESSONS_DATA[nextId]) {
                setActiveLessonId(nextId);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          />
        ) : activeTab === 'roadmap' ? (
          <RoadmapView
            progress={progress}
            totalStars={totalStars}
            onOpenLesson={handleOpenLesson}
            onUnlockViaPlacement={handleUnlockViaPlacement}
          />
        ) : activeTab === 'tricky' ? (
          <TrickyLettersView
            learnedLetters={progress.learnedLetters}
            soundEnabled={progress.soundEnabled}
            onWinGame={() => setProgress((p) => awardBadge(p, 'tricky_hunter'))}
          />
        ) : activeTab === 'review' ? (
          <ReviewView
            weakItems={progress.weakItems}
            learnedLetters={progress.learnedLetters}
            soundEnabled={progress.soundEnabled}
            onResolveItem={(key) => setProgress((p) => resolveWeakItem(p, key))}
            onGoToRoadmap={() => setActiveTab('roadmap')}
          />
        ) : (
          <AchievementsView progress={progress} totalStars={totalStars} />
        )}
      </main>

      {/* 12-Minute Break Reminder Modal */}
      {breakReminderOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-3xl p-6 text-center space-y-4 shadow-lg">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
              <Coffee className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              🦉 Qısa fasilə vaxtıdır!
            </h2>
            <p className="text-sm font-semibold text-slate-600 leading-relaxed">
              Artıq 12 dəqiqədir çox yaxşı çalışırsan, {progress.student.name}! Gözlərini dincəltmək
              üçün 2 dəqiqə fasilə ver, su iç və sonra davam et.
            </p>
            <button
              type="button"
              onClick={() => setBreakReminderOpen(false)}
              className="w-full h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer"
            >
              Davam etməyə hazıram!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
