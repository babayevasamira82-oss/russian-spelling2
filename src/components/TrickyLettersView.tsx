import React, { useState } from 'react';
import { Volume2, AlertTriangle, CheckCircle2, Gamepad2 } from 'lucide-react';
import { TRICKY_LETTERS } from '../data/curriculumMeta';
import { OwlMascot } from './OwlMascot';
import { speakRussian, playSfx } from '../utils/audio';

interface TrickyLettersViewProps {
  learnedLetters: string[];
  soundEnabled: boolean;
  onWinGame: () => void;
}

const GAME_QUESTIONS = [
  {
    id: 'tg-1',
    promptAz: 'Səsini dinlə və əslində [n] səsi verən rus hərfini seç:',
    audio: 'Н',
    options: ['Н', 'М', 'П'],
    correct: 'Н',
  },
  {
    id: 'tg-2',
    promptAz: 'Latın "C"-sinə oxşayan, amma [s] kimi oxunan hərf hansıdır?',
    audio: 'С',
    options: ['К', 'С', 'О'],
    correct: 'С',
  },
  {
    id: 'tg-3',
    promptAz: '"ВРАЧ" (həkim) sözünün ilk hərfi hansı səsi verir?',
    audio: 'врач',
    options: ['[b] səsi', '[v] səsi', '[p] səsi'],
    correct: '[v] səsi',
  },
  {
    id: 'tg-4',
    promptAz: '"НОС" sözü rus dilində necə oxunur?',
    audio: 'нос',
    options: ['[hos]', '[nos]', '[mos]'],
    correct: '[nos]',
  },
];

export const TrickyLettersView: React.FC<TrickyLettersViewProps> = ({
  learnedLetters,
  soundEnabled,
  onWinGame,
}) => {
  const [gameActive, setGameActive] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const currentQ = GAME_QUESTIONS[qIdx];

  const handleAnswer = (opt: string) => {
    if (opt === currentQ.correct) {
      playSfx('success', soundEnabled);
      const nextScore = score + 1;
      setScore(nextScore);
      setFeedback('Молодец! Aldadıcı hərfi tanıdın!');
      setTimeout(() => {
        setFeedback(null);
        if (qIdx < GAME_QUESTIONS.length - 1) {
          setQIdx((i) => i + 1);
        } else {
          setFinished(true);
          if (nextScore === GAME_QUESTIONS.length) {
            playSfx('celebration', soundEnabled);
            onWinGame();
          }
        }
      }, 900);
    } else {
      playSfx('tryAgain', soundEnabled);
      setFeedback('Ehtiyatlı ol! Latın əlifbası ilə səhv salma, yenidən sına.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <OwlMascot
        mood="thinking"
        ruPhrase="Осторо́жно — хитрые бу́квы!"
        azMessage="Bəzi rus hərfləri Latın hərflərinə oxşayır, amma TAMAMİLƏ BAŞQA SƏS verir! Onları öyrəndikcə burada toplayırıq."
        onSpeak={() => speakRussian('Внимание!')}
      />

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TRICKY_LETTERS.map((item) => {
          const isUnlocked = learnedLetters.includes(item.letter) || item.lessonId <= 4;
          return (
            <div
              key={item.letter}
              className={`rounded-3xl p-5 border flex flex-col justify-between gap-4 ${
                isUnlocked
                  ? 'bg-white border-rose-200 shadow-sm'
                  : 'bg-slate-50 border-slate-200 opacity-75'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-500">
                    Dərs {item.lessonId}
                  </span>
                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => speakRussian(item.exampleWord)}
                      className="w-10 h-10 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer"
                      aria-label={`${item.letter} nümunəsini dinlə`}
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">Gələcək dərs</span>
                  )}
                </div>

                <div className="flex items-center justify-between bg-rose-50/70 rounded-2xl p-4">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {item.letter} {item.lowercase}
                  </span>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-500">
                      Latın "{item.looksLikeLatin}" deyil!
                    </p>
                    <p className="text-2xl font-extrabold text-rose-700">
                      Səsi: {item.realSound}
                    </p>
                  </div>
                </div>

                <p className="text-sm font-semibold text-slate-700">{item.azHint}</p>
              </div>

              <button
                type="button"
                onClick={() => speakRussian(item.exampleWord)}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-sky-50 border border-slate-200 flex items-center justify-between cursor-pointer"
              >
                <span className="font-extrabold text-slate-900">
                  {item.emoji} {item.exampleWord} ({item.exampleAz})
                </span>
                <Volume2 className="w-4 h-4 text-sky-600" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Tricky Letters Practice Game */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>Aldadıcı Hərflər Təkrar Oyunu</span>
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Н, С, В hərflərini Latın hərfləri ilə səhv salmadığını sübut et!
            </p>
          </div>
          {!gameActive && (
            <button
              type="button"
              onClick={() => {
                setGameActive(true);
                setQIdx(0);
                setScore(0);
                setFinished(false);
                setFeedback(null);
              }}
              className="h-12 px-6 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <Gamepad2 className="w-5 h-5" />
              <span>Oyuna başla</span>
            </button>
          )}
        </div>

        {gameActive && !finished && currentQ && (
          <div className="space-y-5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-sm font-bold text-slate-500">
              <span>
                Sual {qIdx + 1} / {GAME_QUESTIONS.length}
              </span>
              <span>Xal: {score}</span>
            </div>

            <p className="text-xl font-extrabold text-slate-900">{currentQ.promptAz}</p>

            <button
              type="button"
              onClick={() => speakRussian(currentQ.audio)}
              className="h-12 px-5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              <span>Səsi dinlə</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {currentQ.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(opt)}
                  className="h-16 rounded-2xl bg-slate-50 hover:bg-rose-50 border-2 border-slate-200 hover:border-rose-400 text-2xl font-extrabold text-slate-900 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>

            {feedback && (
              <p className="text-base font-extrabold text-sky-800">{feedback}</p>
            )}
          </div>
        )}

        {gameActive && finished && (
          <div className="text-center space-y-4 py-4 border-t border-slate-100">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <p className="text-xl font-extrabold text-slate-900">
              Təbriklər! {GAME_QUESTIONS.length} sualdan {score} düzgün cavab!
            </p>
            <button
              type="button"
              onClick={() => {
                setQIdx(0);
                setScore(0);
                setFinished(false);
                setFeedback(null);
              }}
              className="h-12 px-6 rounded-2xl bg-emerald-600 text-white font-extrabold cursor-pointer"
            >
              Yenidən oyna
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
