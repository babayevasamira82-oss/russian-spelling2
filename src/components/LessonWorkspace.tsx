import React, { useState, useEffect } from 'react';
import {
  Home,
  HelpCircle,
  Volume2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Star,
  AlertTriangle,
  BookOpen,
  MessageCircle,
  Gamepad2,
  PenTool,
  Blocks,
  Search,
  Award,
} from 'lucide-react';
import { LessonData, LessonStepId } from '../types';
import { OwlMascot } from './OwlMascot';
import { StressedWord } from './StressedWord';
import { PropisiModule } from './PropisiModule';
import { ConfettiBurst } from './ConfettiBurst';
import { speakRussian, playSfx } from '../utils/audio';

interface LessonWorkspaceProps {
  lesson: LessonData;
  studentName: string;
  soundEnabled: boolean;
  completedSteps: LessonStepId[];
  onStepComplete: (stepId: LessonStepId, letters?: string[]) => void;
  onPropisiMastery: () => void;
  onRecordMistake: (item: string, type: 'letter' | 'word') => void;
  onFinishLesson: (stars: number) => void;
  onGoHome: () => void;
  onOpenNextLesson?: () => void;
  hasNextLesson?: boolean;
}

const STEP_LIST: { id: LessonStepId; label: string; shortIcon: React.ReactNode }[] = [
  { id: 'intro', label: '1. Tanışlıq', shortIcon: <BookOpen className="w-4 h-4" /> },
  { id: 'where', label: '2. Hərf harada?', shortIcon: <Search className="w-4 h-4" /> },
  { id: 'rules', label: '3. Внимание!', shortIcon: <AlertTriangle className="w-4 h-4" /> },
  { id: 'propisi', label: '4. Əl yazısı', shortIcon: <PenTool className="w-4 h-4" /> },
  { id: 'syllables', label: '5. Heca yığ', shortIcon: <Blocks className="w-4 h-4" /> },
  { id: 'reading', label: '6. Oxu və Lüğət', shortIcon: <BookOpen className="w-4 h-4" /> },
  { id: 'dialogue', label: '7. Dialoq', shortIcon: <MessageCircle className="w-4 h-4" /> },
  { id: 'minigame', label: '8. Mini-oyun', shortIcon: <Gamepad2 className="w-4 h-4" /> },
  { id: 'quiz', label: '9. Qrup testi', shortIcon: <Award className="w-4 h-4" /> },
];

const STEP_HELP_AZ: Record<LessonStepId, string> = {
  intro:
    'Hər yeni hərfin həm çap, həm də əl yazısı formasını gör. Səs düyməsinə basıb tələffüzü dinlə və ucadan təkrar et!',
  where:
    'Sözü dinlə və hədəf hərfin sözün əvvəlində, ortasında yoxsa sonunda olduğunu seç.',
  rules:
    'Bu "Внимание!" (Diqqət!) qaydaları rus dilində düzgün oxumağın sirridir. Nümunələri dinlə!',
  propisi:
    'Əvvəl 1-ci addımda animasiyanı izlə, sonra 2-ci addımda üstündən yaz, sonda 3-cü addımda özün sına!',
  syllables:
    'Rəngli heca kartlarına toxunaraq sözləri yığ. Səhv etsən, üzərinə basıb geri qaytara bilərsən.',
  reading:
    '"Dinlə və izlə" düyməsinə bas — sözlər səsləndikcə növbə ilə rənglənəcək! Aşağıda isə lüğət var.',
  dialogue:
    'Bayquş Biliklə rusca danış! Onun dediyini dinlə və düzgün cavabı seç.',
  minigame:
    'Burada iki oyun var: Rebus tapmacası və Söz axtarışı (cədvəldə hərfləri ardıcıl seç).',
  quiz:
    'Dərsin kiçik imtahanı! Səsi eşitdikdə hərfi, şəkli gördükdə sözü tap. 2 və ya 3 ulduz qazan!',
};

export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  lesson,
  studentName,
  soundEnabled,
  completedSteps,
  onStepComplete,
  onPropisiMastery,
  onRecordMistake,
  onFinishLesson,
  onGoHome,
  onOpenNextLesson,
  hasNextLesson,
}) => {
  const [activeStep, setActiveStep] = useState<LessonStepId>('intro');
  const [showHelp, setShowHelp] = useState(false);

  // Step 2: Where is the letter?
  const [whereIdx, setWhereIdx] = useState(0);
  const [whereFeedback, setWhereFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Step 5: Syllable Builder
  const [sylTaskIdx, setSylTaskIdx] = useState(0);
  const [pickedSyls, setPickedSyls] = useState<{ text: string; poolIdx: number }[]>([]);
  const [sylFeedback, setSylFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Step 6: Karaoke Reading
  const [karaokeLineId, setKaraokeLineId] = useState<string | null>(null);
  const [karaokeTokenIdx, setKaraokeTokenIdx] = useState<number>(-1);

  // Step 7: Dialogue
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [dialogueFeedback, setDialogueFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Step 8: Mini-games
  const [miniTab, setMiniTab] = useState<'rebus' | 'wordsearch'>('rebus');
  const [rebusIdx, setRebusIdx] = useState(0);
  const [rebusFeedback, setRebusFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [selectedCells, setSelectedCells] = useState<[number, number][]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [wsMessage, setWsMessage] = useState<string | null>(null);

  // Step 9: Quiz
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizAnswerState, setQuizAnswerState] = useState<{ chosenId: string; isCorrect: boolean } | null>(null);
  const [quizFinishedStars, setQuizFinishedStars] = useState<number | null>(null);

  // Reset sub-states when lesson changes
  useEffect(() => {
    setActiveStep('intro');
    setWhereIdx(0);
    setWhereFeedback(null);
    setSylTaskIdx(0);
    setPickedSyls([]);
    setSylFeedback(null);
    setDialogueIdx(0);
    setDialogueFeedback(null);
    setRebusIdx(0);
    setRebusFeedback(null);
    setSelectedCells([]);
    setFoundWords([]);
    setQuizIdx(0);
    setQuizCorrectCount(0);
    setQuizAnswerState(null);
    setQuizFinishedStars(null);
  }, [lesson.id]);

  // Karaoke playback timer
  const playKaraokeLine = (lineId: string, tokens: { text: string }[], fullText: string) => {
    setKaraokeLineId(lineId);
    setKaraokeTokenIdx(0);
    speakRussian(fullText, { rate: 0.72 });

    tokens.forEach((_, idx) => {
      if (idx > 0) {
        setTimeout(() => {
          setKaraokeTokenIdx(idx);
        }, idx * 750);
      }
    });
    setTimeout(() => {
      setKaraokeTokenIdx(-1);
      setKaraokeLineId(null);
      onStepComplete('reading');
    }, tokens.length * 780 + 400);
  };

  // Replay current context audio for top bar "Yenidən dinlə" button
  const handleReplayStepAudio = () => {
    playSfx('click', soundEnabled);
    if (activeStep === 'intro') {
      speakRussian(lesson.letters.join(', '));
    } else if (activeStep === 'where') {
      const item = lesson.whereItems[whereIdx];
      if (item) speakRussian(item.wordWithStress);
    } else if (activeStep === 'rules') {
      const ex = lesson.rules[0]?.examples[0];
      if (ex) speakRussian(ex.word);
    } else if (activeStep === 'syllables') {
      const st = lesson.syllableTasks[sylTaskIdx];
      if (st) speakRussian(st.wordWithStress);
    } else if (activeStep === 'reading') {
      const line = lesson.readingLines[0];
      if (line) speakRussian(line.fullText);
    } else if (activeStep === 'dialogue') {
      const turn = lesson.dialogue[dialogueIdx];
      if (turn) speakRussian(turn.mascotRu.replace('{STUDENT_NAME}', studentName));
    } else if (activeStep === 'quiz') {
      const q = lesson.quiz[quizIdx];
      if (q?.audioText) speakRussian(q.audioText);
      else speakRussian(lesson.titleRu);
    } else {
      speakRussian(lesson.titleRu);
    }
  };

  const goNextStep = () => {
    playSfx('click', soundEnabled);
    onStepComplete(activeStep, activeStep === 'intro' ? lesson.letters : undefined);
    const currentIdx = STEP_LIST.findIndex((s) => s.id === activeStep);
    if (currentIdx < STEP_LIST.length - 1) {
      setActiveStep(STEP_LIST[currentIdx + 1].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goPrevStep = () => {
    playSfx('click', soundEnabled);
    const currentIdx = STEP_LIST.findIndex((s) => s.id === activeStep);
    if (currentIdx > 0) {
      setActiveStep(STEP_LIST[currentIdx - 1].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // --- Handlers for Step 2: Where ---
  const currentWhere = lesson.whereItems[whereIdx];
  const handleWhereChoice = (pos: 'start' | 'middle' | 'end') => {
    if (!currentWhere) return;
    if (pos === currentWhere.position) {
      playSfx('success', soundEnabled);
      speakRussian(currentWhere.wordWithStress);
      setWhereFeedback({
        ok: true,
        msg: `Молодец! "${currentWhere.targetLetter}" hərfi sözün ${
          pos === 'start' ? 'əvvəlindədir' : pos === 'middle' ? 'ortasındadır' : 'sonundadır'
        }.`,
      });
      setTimeout(() => {
        setWhereFeedback(null);
        if (whereIdx < lesson.whereItems.length - 1) {
          setWhereIdx((i) => i + 1);
        } else {
          onStepComplete('where');
        }
      }, 1200);
    } else {
      playSfx('tryAgain', soundEnabled);
      onRecordMistake(currentWhere.targetLetter, 'letter');
      setWhereFeedback({
        ok: false,
        msg: 'Yenə cəhd et, bacararsan! Sözün yazılışına və səsinə diqqətlə bax.',
      });
    }
  };

  // --- Handlers for Step 5: Syllables ---
  const currentSylTask = lesson.syllableTasks[sylTaskIdx];
  const syllablePool = currentSylTask
    ? [...currentSylTask.correctSyllables, ...currentSylTask.distractorSyllables].sort()
    : [];

  const handlePickSyllable = (syl: string, poolIdx: number) => {
    if (!currentSylTask) return;
    if (pickedSyls.some((p) => p.poolIdx === poolIdx)) return;
    playSfx('click', soundEnabled);
    speakRussian(syl);
    const nextPicked = [...pickedSyls, { text: syl, poolIdx }];
    setPickedSyls(nextPicked);

    if (nextPicked.length === currentSylTask.correctSyllables.length) {
      const formed = nextPicked.map((p) => p.text).join('');
      if (formed === currentSylTask.targetWord) {
        playSfx('success', soundEnabled);
        setTimeout(() => speakRussian(currentSylTask.wordWithStress), 250);
        setSylFeedback({
          ok: true,
          msg: `Əla! "${currentSylTask.targetWord}" (${currentSylTask.translationAz}) sözünü düz yığdın!`,
        });
        onStepComplete('syllables');
      } else {
        playSfx('tryAgain', soundEnabled);
        setSylFeedback({
          ok: false,
          msg: 'Az qaldı! Hecaların ardıcıllığını yenidən yoxla.',
        });
      }
    }
  };

  // --- Handlers for Step 7: Dialogue ---
  const currentDialogue = lesson.dialogue[dialogueIdx];
  const handleDialogueOption = (isCorrect: boolean, ruText: string, feedbackAz: string) => {
    const spoken = ruText.replace('{STUDENT_NAME}', studentName);
    speakRussian(spoken);
    if (isCorrect) {
      playSfx('success', soundEnabled);
      setDialogueFeedback({ ok: true, msg: feedbackAz });
      if (dialogueIdx === lesson.dialogue.length - 1) {
        onStepComplete('dialogue');
      }
    } else {
      playSfx('tryAgain', soundEnabled);
      setDialogueFeedback({ ok: false, msg: feedbackAz });
    }
  };

  // --- Handlers for Step 8: Word Search ---
  const handleCellTap = (r: number, c: number) => {
    playSfx('click', soundEnabled);
    const alreadyIdx = selectedCells.findIndex(([sr, sc]) => sr === r && sc === c);
    let nextSelected: [number, number][];
    if (alreadyIdx >= 0) {
      nextSelected = selectedCells.filter((_, i) => i !== alreadyIdx);
    } else {
      nextSelected = [...selectedCells, [r, c]];
    }
    setSelectedCells(nextSelected);

    // Check if selected coordinates match any unfound word
    const selectedStr = nextSelected.map(([row, col]) => lesson.wordSearch.grid[row][col]).join('');
    const matched = lesson.wordSearch.words.find(
      (w) =>
        !foundWords.includes(w.word) &&
        w.word === selectedStr &&
        w.coords.length === nextSelected.length &&
        w.coords.every(([wr, wc], idx) => wr === nextSelected[idx][0] && wc === nextSelected[idx][1])
    );

    if (matched) {
      playSfx('success', soundEnabled);
      speakRussian(matched.word);
      const nextFound = [...foundWords, matched.word];
      setFoundWords(nextFound);
      setSelectedCells([]);
      setWsMessage(`Tapdın: ${matched.emoji} ${matched.word} (${matched.az})!`);
      if (nextFound.length === lesson.wordSearch.words.length) {
        playSfx('celebration', soundEnabled);
        onStepComplete('minigame');
      }
    }
  };

  // --- Handlers for Step 9: Quiz ---
  const currentQuiz = lesson.quiz[quizIdx];
  const handleQuizPick = (optionId: string, isCorrect: boolean) => {
    if (quizAnswerState) return;
    setQuizAnswerState({ chosenId: optionId, isCorrect });

    if (isCorrect) {
      playSfx('success', soundEnabled);
      setQuizCorrectCount((c) => c + 1);
    } else {
      playSfx('tryAgain', soundEnabled);
      onRecordMistake(currentQuiz.targetId, currentQuiz.targetType);
    }

    setTimeout(() => {
      if (quizIdx < lesson.quiz.length - 1) {
        setQuizAnswerState(null);
        setQuizIdx((i) => i + 1);
      } else {
        const finalCorrect = isCorrect ? quizCorrectCount + 1 : quizCorrectCount;
        const ratio = finalCorrect / lesson.quiz.length;
        const stars = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
        setQuizFinishedStars(stars);
        playSfx('celebration', soundEnabled);
        speakRussian('Молодец!');
        onStepComplete('quiz', lesson.letters);
        onFinishLesson(stars);
      }
    }, 1100);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <ConfettiBurst active={quizFinishedStars !== null && quizFinishedStars >= 2} />

      {/* Persistent Lesson Action Bar (🏠 Ana səhifə, 🔊 Yenidən dinlə, 💡 Kömək) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="h-12 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Home className="w-5 h-5" />
            <span>Ana səhifə</span>
          </button>
          <div>
            <p className="text-xs font-bold text-slate-500">
              Dərs {lesson.id} · Hərflər: {lesson.letters.join(' ')}
            </p>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
              {lesson.titleRu}{' '}
              <span className="font-semibold text-slate-500 text-sm sm:text-base">
                ({lesson.titleAz})
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReplayStepAudio}
            className="h-12 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Volume2 className="w-5 h-5" />
            <span className="hidden sm:inline">Yenidən dinlə</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowHelp((s) => !s);
              playSfx('click', soundEnabled);
            }}
            aria-expanded={showHelp}
            className={`h-12 px-4 rounded-xl font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              showHelp
                ? 'bg-amber-500 text-white'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-800'
            }`}
          >
            <HelpCircle className="w-5 h-5" />
            <span>Kömək</span>
          </button>
        </div>
      </div>

      {/* Contextual Help Drawer */}
      {showHelp && (
        <OwlMascot
          mood="thinking"
          ruPhrase="Помо́щь!"
          azMessage={STEP_HELP_AZ[activeStep]}
          onSpeak={() => speakRussian('Привет!')}
        />
      )}

      {/* Step Stepper */}
      <nav aria-label="Dərs addımları" className="overflow-x-auto pb-2">
        <div className="flex items-center gap-2 min-w-max">
          {STEP_LIST.map((step) => {
            const isActive = activeStep === step.id;
            const isDone = completedSteps.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setActiveStep(step.id);
                  playSfx('click', soundEnabled);
                }}
                className={`h-12 px-4 rounded-xl font-bold text-sm flex items-center gap-2 border-2 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:border-emerald-400'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {isDone && !isActive ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  step.shortIcon
                )}
                <span>{step.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==================== STEP 1: TANIŞLIQ ==================== */}
      {activeStep === 'intro' && (
        <div className="space-y-6">
          <OwlMascot
            mood="happy"
            ruPhrase={`Но́вые бу́квы: ${lesson.letters.join(', ')}!`}
            azMessage="Bu dərsin 3 yeni hərfini öyrənək! Hər kartdakı səs düyməsinə basıb təkrar et."
            onSpeak={() => speakRussian(lesson.letters.join(', '))}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {lesson.intros.map((item) => (
              <div
                key={item.letter}
                className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-between gap-5 shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-sky-700">
                      Səs: {item.sound}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click', soundEnabled);
                        speakRussian(item.letter);
                      }}
                      aria-label={`${item.letter} səsini dinlə`}
                      className="w-12 h-12 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-700 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Volume2 className="w-6 h-6" />
                    </button>
                  </div>

                  {/* Print vs Cursive showcase */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-4 text-center border border-slate-100">
                    <div>
                      <p className="text-xs font-bold text-slate-400 mb-1">Çap forması</p>
                      <p className="text-4xl font-extrabold text-slate-900">
                        {item.letter} {item.lowercase}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 mb-1">Əl yazısı</p>
                      <p className="text-5xl font-cursive text-sky-700 leading-none pt-1">
                        {item.letter} {item.lowercase}
                      </p>
                    </div>
                  </div>

                  {item.isTricky && item.trickyNote && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-xs font-extrabold text-rose-800 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>{item.trickyNote}</span>
                    </div>
                  )}

                  <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                    {item.azHint}
                  </p>
                </div>

                {/* Example word button */}
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click', soundEnabled);
                    speakRussian(item.exampleWord);
                  }}
                  className="w-full p-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 text-left">
                    <span className="text-3xl">{item.emoji}</span>
                    <div>
                      <p className="text-xl font-extrabold text-slate-900">
                        <StressedWord word={item.exampleDisplay} stressIndex={item.stressIndex} />
                      </p>
                      <p className="text-xs font-bold text-slate-600">{item.exampleAz}</p>
                    </div>
                  </div>
                  <Volume2 className="w-5 h-5 text-amber-700 shrink-0" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== STEP 2: HƏRF HARADA? ==================== */}
      {activeStep === 'where' && currentWhere && (
        <div className="space-y-6">
          <OwlMascot
            mood="thinking"
            ruPhrase="Послу́шай и вы́бери!"
            azMessage={`Sözü dinlə və "${currentWhere.targetLetter}" hərfinin sözün harasında olduğunu seç (${whereIdx + 1}/${lesson.whereItems.length}).`}
            onSpeak={() => speakRussian(currentWhere.wordWithStress)}
          />

          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-center space-y-6">
            <div className="inline-flex items-center gap-3 text-sm font-bold text-slate-500">
              <span>Hədəf hərf:</span>
              <span className="text-2xl font-extrabold text-sky-700">
                {currentWhere.targetLetter} {currentWhere.targetLetter.toLowerCase()}
              </span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="text-6xl">{currentWhere.emoji}</div>
              <button
                type="button"
                onClick={() => speakRussian(currentWhere.wordWithStress)}
                className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 cursor-pointer transition-colors"
              >
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                  <StressedWord
                    word={currentWhere.wordWithStress}
                    stressIndex={currentWhere.stressIndex}
                  />
                </span>
                <Volume2 className="w-6 h-6 text-sky-700" />
              </button>
              <p className="text-base font-bold text-slate-500">{currentWhere.translationAz}</p>
            </div>

            {/* 3 Columns Choice */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {[
                { key: 'start' as const, label: 'Sözün əvvəlində', visual: '🟩 _ _' },
                { key: 'middle' as const, label: 'Sözün ortasında', visual: '_ 🟩 _' },
                { key: 'end' as const, label: 'Sözün sonunda', visual: '_ _ 🟩' },
              ].map((col) => (
                <button
                  key={col.key}
                  type="button"
                  onClick={() => handleWhereChoice(col.key)}
                  className="h-20 rounded-2xl bg-slate-50 hover:bg-emerald-50 border-2 border-slate-200 hover:border-emerald-400 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all"
                >
                  <span className="text-base font-extrabold text-slate-900">{col.label}</span>
                  <span className="text-xs font-bold text-slate-500">{col.visual}</span>
                </button>
              ))}
            </div>

            {whereFeedback && (
              <div
                className={`max-w-xl mx-auto p-4 rounded-2xl font-extrabold text-base ${
                  whereFeedback.ok
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-orange-50 text-orange-900 border border-orange-200'
                }`}
              >
                {whereFeedback.msg}
              </div>
            )}

            {/* Quick dot progress */}
            <div className="flex items-center justify-center gap-1.5 pt-2">
              {lesson.whereItems.map((it, idx) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => {
                    setWhereIdx(idx);
                    setWhereFeedback(null);
                  }}
                  aria-label={`Söz ${idx + 1}`}
                  className={`h-3 rounded-full transition-all cursor-pointer ${
                    idx === whereIdx
                      ? 'w-7 bg-sky-600'
                      : idx < whereIdx
                      ? 'w-3 bg-emerald-500'
                      : 'w-3 bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 3: ВНИМАНИЕ! QAYDA ==================== */}
      {activeStep === 'rules' && (
        <div className="space-y-6">
          <OwlMascot
            mood="happy"
            ruPhrase="Внима́ние!"
            azMessage="Dərsliyin 'Внимание!' (Diqqət!) qaydalarına baxaq. Nümunə sözləri mütləq dinlə!"
            onSpeak={() => speakRussian('Внимание!')}
          />

          <div className="space-y-5">
            {lesson.rules.map((rule) => (
              <div
                key={rule.id}
                className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-slate-900">{rule.title}</h2>
                  <span className="text-sm font-extrabold text-orange-700 bg-orange-50 px-3 py-1 rounded-xl border border-orange-200">
                    ❗ {rule.badgeText}
                  </span>
                </div>

                <p className="text-base font-semibold text-slate-700 leading-relaxed">
                  {rule.explanationAz}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {rule.examples.map((ex) => (
                    <button
                      key={ex.word}
                      type="button"
                      onClick={() => {
                        playSfx('click', soundEnabled);
                        speakRussian(ex.word);
                      }}
                      className="p-4 rounded-2xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{ex.emoji || '🔤'}</span>
                        <div>
                          <p className="text-xl font-extrabold text-slate-900">
                            <StressedWord word={ex.word} />{' '}
                            <span className="text-base font-bold text-sky-700">
                              {ex.transcription}
                            </span>
                          </p>
                          <p className="text-sm font-semibold text-slate-600">{ex.translationAz}</p>
                        </div>
                      </div>
                      <Volume2 className="w-5 h-5 text-sky-600 shrink-0" />
                    </button>
                  ))}
                </div>

                {rule.trickyLetterAlert && (
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-base font-extrabold text-rose-900">
                        Aldadıcı hərf: {rule.trickyLetterAlert.letter} ={' '}
                        {rule.trickyLetterAlert.realSound} (Latın "
                        {rule.trickyLetterAlert.looksLikeLatin}" deyil!)
                      </p>
                      <p className="text-sm font-semibold text-rose-800">
                        {rule.trickyLetterAlert.noteAz}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== STEP 4: ПРОПИСИ (ƏL YAZISI) ==================== */}
      {activeStep === 'propisi' && (
        <div className="space-y-5">
          <OwlMascot
            mood="happy"
            ruPhrase="Про́писи — пи́шем краси́во!"
            azMessage="Gözəl rus əl yazısını məşq edək! Əvvəl animasiyanı izlə, sonra özün yaz."
            onSpeak={() => speakRussian('Пишем красиво!')}
          />
          <PropisiModule
            letters={lesson.propisiTargets.letters}
            syllables={lesson.propisiTargets.syllables}
            words={lesson.propisiTargets.words}
            dictationWords={lesson.propisiTargets.dictationWords}
            soundEnabled={soundEnabled}
            onPropisiMastery={onPropisiMastery}
            onCompleteStep={() => onStepComplete('propisi')}
          />
        </div>
      )}

      {/* ==================== STEP 5: HECA YIĞMA ==================== */}
      {activeStep === 'syllables' && currentSylTask && (
        <div className="space-y-6">
          <OwlMascot
            mood="happy"
            ruPhrase="Соста́вьте из сло́гов слова́!"
            azMessage={`Rəngli hecalara toxunaraq şəkildəki sözü yığ (${sylTaskIdx + 1}/${lesson.syllableTasks.length}).`}
            onSpeak={() => speakRussian(currentSylTask.wordWithStress)}
          />

          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-center space-y-6">
            <div className="flex flex-col items-center gap-2">
              <span className="text-6xl">{currentSylTask.emoji}</span>
              <p className="text-lg font-extrabold text-slate-800">
                Azərbaycanca: {currentSylTask.translationAz}
              </p>
              <button
                type="button"
                onClick={() => speakRussian(currentSylTask.wordWithStress)}
                className="h-11 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
                <span>Sözü dinlə</span>
              </button>
            </div>

            {/* Assembled Word Slots */}
            <div className="flex items-center justify-center gap-3 min-h-[76px]">
              {currentSylTask.correctSyllables.map((_, slotIdx) => {
                const filled = pickedSyls[slotIdx];
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={!filled}
                    onClick={() => {
                      if (!filled) return;
                      setPickedSyls((prev) => prev.filter((_, i) => i !== slotIdx));
                      setSylFeedback(null);
                    }}
                    className={`min-w-[84px] h-16 px-5 rounded-2xl text-2xl font-extrabold border-2 transition-all ${
                      filled
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-pointer'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {filled ? filled.text : '___'}
                  </button>
                );
              })}
            </div>

            {/* Syllable Tiles Pool */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {syllablePool.map((syl, poolIdx) => {
                const used = pickedSyls.some((p) => p.poolIdx === poolIdx);
                return (
                  <button
                    key={`${syl}-${poolIdx}`}
                    type="button"
                    disabled={used}
                    onClick={() => handlePickSyllable(syl, poolIdx)}
                    className={`min-w-[76px] h-14 px-5 rounded-2xl text-2xl font-extrabold border-2 transition-all cursor-pointer ${
                      used
                        ? 'opacity-30 bg-slate-100 border-slate-200 cursor-default'
                        : 'bg-orange-50 hover:bg-orange-100 border-orange-300 text-orange-950 hover:-translate-y-0.5'
                    }`}
                  >
                    {syl}
                  </button>
                );
              })}
            </div>

            {sylFeedback && (
              <div
                className={`max-w-lg mx-auto p-4 rounded-2xl font-extrabold text-base ${
                  sylFeedback.ok
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-orange-50 text-orange-900 border border-orange-200'
                }`}
              >
                <p>{sylFeedback.msg}</p>
                {!sylFeedback.ok && (
                  <button
                    type="button"
                    onClick={() => {
                      setPickedSyls([]);
                      setSylFeedback(null);
                    }}
                    className="mt-2 px-4 py-2 rounded-xl bg-orange-600 text-white text-sm font-bold cursor-pointer"
                  >
                    Yenidən yığ
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              {lesson.syllableTasks.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSylTaskIdx(idx);
                    setPickedSyls([]);
                    setSylFeedback(null);
                  }}
                  className={`px-4 h-11 rounded-xl font-bold text-sm border cursor-pointer ${
                    sylTaskIdx === idx
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Söz {idx + 1} {t.emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 6: OXU VƏ LÜĞƏT ==================== */}
      {activeStep === 'reading' && (
        <div className="space-y-6">
          <OwlMascot
            mood="happy"
            ruPhrase="Прочита́йте и послу́шайте!"
            azMessage="'Dinlə və izlə' düyməsinə basaraq cümlələri karaoke kimi izlə və özün ucadan oxu!"
            onSpeak={() => speakRussian('Прочитайте!')}
          />

          {/* Karaoke Reading Lines */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Oxu məşqi («Dinlə və izlə»)
            </h2>
            <div className="space-y-3">
              {lesson.readingLines.map((line) => {
                const isPlaying = karaokeLineId === line.id;
                return (
                  <div
                    key={line.id}
                    className={`p-4 rounded-2xl border transition-colors flex flex-wrap items-center justify-between gap-4 ${
                      isPlaying
                        ? 'bg-sky-50 border-sky-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex flex-wrap gap-2">
                        {line.tokens.map((tok, tIdx) => (
                          <span
                            key={tIdx}
                            className={`px-1.5 rounded-lg transition-colors ${
                              isPlaying && karaokeTokenIdx === tIdx
                                ? 'bg-amber-300 text-slate-950'
                                : ''
                            }`}
                          >
                            <StressedWord word={tok.text} stressIndex={tok.stressIndex} />
                          </span>
                        ))}
                      </p>
                      <p className="text-sm font-bold text-slate-600">{line.translationAz}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => playKaraokeLine(line.id, line.tokens, line.fullText)}
                      className="h-12 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold flex items-center gap-2 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span>Dinlə və izlə</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Textbook Vocabulary Grid */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Dərslik lüğəti (Слова́рь)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {lesson.vocabulary.map((word) => (
                <button
                  key={word.id}
                  type="button"
                  onClick={() => {
                    playSfx('click', soundEnabled);
                    speakRussian(word.ruWithStress);
                    onStepComplete('reading');
                  }}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl shrink-0">{word.emoji}</span>
                    <div>
                      <p className="text-lg font-extrabold text-slate-900">
                        <StressedWord word={word.ruWithStress} stressIndex={word.stressIndex} />
                      </p>
                      <p className="text-sm font-semibold text-slate-600">{word.az}</p>
                    </div>
                  </div>
                  <Volume2 className="w-5 h-5 text-emerald-700 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 7: DİALOQ ==================== */}
      {activeStep === 'dialogue' && currentDialogue && (
        <div className="space-y-6">
          <OwlMascot
            mood="cheering"
            ruPhrase={currentDialogue.mascotRu.replace('{STUDENT_NAME}', studentName)}
            azMessage={currentDialogue.mascotAz.replace('{STUDENT_NAME}', studentName)}
            onSpeak={() =>
              speakRussian(currentDialogue.mascotRu.replace('{STUDENT_NAME}', studentName))
            }
          />

          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                {currentDialogue.promptAz}
              </h2>
              <span className="text-sm font-bold text-slate-500">
                Addım {dialogueIdx + 1} / {lesson.dialogue.length}
              </span>
            </div>

            <div className="space-y-3">
              {currentDialogue.options.map((opt) => {
                const ruText = opt.ru.replace('{STUDENT_NAME}', studentName);
                const azText = opt.az.replace('{STUDENT_NAME}', studentName);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleDialogueOption(opt.isCorrect, opt.ru, opt.feedbackAz)}
                    className="w-full p-4 rounded-2xl bg-slate-50 hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-400 flex items-center justify-between gap-4 text-left cursor-pointer transition-all"
                  >
                    <div>
                      <p className="text-xl font-extrabold text-slate-900">
                        <StressedWord word={ruText} />
                      </p>
                      <p className="text-sm font-semibold text-slate-600">{azText}</p>
                    </div>
                    <Volume2 className="w-5 h-5 text-sky-600 shrink-0" />
                  </button>
                );
              })}
            </div>

            {dialogueFeedback && (
              <div
                className={`p-4 rounded-2xl font-extrabold flex flex-wrap items-center justify-between gap-3 ${
                  dialogueFeedback.ok
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-orange-50 text-orange-900 border border-orange-200'
                }`}
              >
                <span>{dialogueFeedback.msg}</span>
                {dialogueFeedback.ok && dialogueIdx < lesson.dialogue.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = dialogueIdx + 1;
                      setDialogueIdx(nextIdx);
                      setDialogueFeedback(null);
                      speakRussian(
                        lesson.dialogue[nextIdx].mascotRu.replace('{STUDENT_NAME}', studentName)
                      );
                    }}
                    className="h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    Davam et →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== STEP 8: MİNİ-OYUNLAR ==================== */}
      {activeStep === 'minigame' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 bg-slate-100 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setMiniTab('rebus')}
                className={`px-5 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer transition-colors ${
                  miniTab === 'rebus'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                1. Rebus və Tapmaca
              </button>
              <button
                type="button"
                onClick={() => setMiniTab('wordsearch')}
                className={`px-5 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer transition-colors ${
                  miniTab === 'wordsearch'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                2. Söz axtarışı
              </button>
            </div>
          </div>

          {miniTab === 'rebus' && lesson.rebusPuzzles[rebusIdx] && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-center space-y-6">
              <div className="text-7xl">{lesson.rebusPuzzles[rebusIdx].emoji}</div>
              <div className="inline-block px-6 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-2xl font-extrabold text-amber-950">
                {lesson.rebusPuzzles[rebusIdx].prefixOrOp}
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {lesson.rebusPuzzles[rebusIdx].promptAz}
                </h2>
                <p className="text-sm font-semibold text-slate-600">
                  {lesson.rebusPuzzles[rebusIdx].hintAz}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
                {lesson.rebusPuzzles[rebusIdx].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      const puzzle = lesson.rebusPuzzles[rebusIdx];
                      speakRussian(opt);
                      if (opt === puzzle.correctWord) {
                        playSfx('success', soundEnabled);
                        setRebusFeedback({
                          ok: true,
                          msg: `Молодец! ${opt} (${puzzle.translationAz}) doğrudur!`,
                        });
                        onStepComplete('minigame');
                      } else {
                        playSfx('tryAgain', soundEnabled);
                        setRebusFeedback({
                          ok: false,
                          msg: 'Yenə yoxla! Hecaları diqqətlə oxu.',
                        });
                      }
                    }}
                    className="h-16 rounded-2xl bg-slate-50 hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-400 text-2xl font-extrabold text-slate-900 cursor-pointer transition-colors"
                  >
                    <StressedWord word={opt} />
                  </button>
                ))}
              </div>

              {rebusFeedback && (
                <div
                  className={`max-w-lg mx-auto p-4 rounded-2xl font-extrabold ${
                    rebusFeedback.ok
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-orange-50 text-orange-900 border border-orange-200'
                  }`}
                >
                  {rebusFeedback.msg}
                </div>
              )}

              <div className="flex justify-center gap-2">
                {lesson.rebusPuzzles.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setRebusIdx(idx);
                      setRebusFeedback(null);
                    }}
                    className={`px-4 h-11 rounded-xl font-bold text-sm border cursor-pointer ${
                      rebusIdx === idx
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    Rebus {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {miniTab === 'wordsearch' && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5">
              <div className="text-center space-y-2">
                <h2 className="text-lg font-extrabold text-slate-900">
                  {lesson.wordSearch.titleAz}
                </h2>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {lesson.wordSearch.words.map((w) => {
                    const isFound = foundWords.includes(w.word);
                    return (
                      <span
                        key={w.word}
                        className={`px-4 py-2 rounded-xl text-sm font-extrabold border ${
                          isFound
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 line-through'
                            : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        {w.emoji} {w.word} ({w.az})
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Letter Grid */}
              <div className="flex justify-center">
                <div
                  className="grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${lesson.wordSearch.grid[0].length}, minmax(52px, 64px))`,
                  }}
                >
                  {lesson.wordSearch.grid.map((row, rIdx) =>
                    row.map((char, cIdx) => {
                      const isPicked = selectedCells.some(([sr, sc]) => sr === rIdx && sc === cIdx);
                      const isPartOfFound = lesson.wordSearch.words.some(
                        (w) =>
                          foundWords.includes(w.word) &&
                          w.coords.some(([wr, wc]) => wr === rIdx && wc === cIdx)
                      );
                      return (
                        <button
                          key={`${rIdx}-${cIdx}`}
                          type="button"
                          onClick={() => handleCellTap(rIdx, cIdx)}
                          className={`h-14 sm:h-16 rounded-2xl text-2xl font-extrabold border-2 transition-all cursor-pointer ${
                            isPartOfFound
                              ? 'bg-emerald-500 text-white border-emerald-600'
                              : isPicked
                              ? 'bg-amber-400 text-slate-950 border-amber-500 scale-105'
                              : 'bg-slate-50 hover:bg-sky-50 text-slate-900 border-slate-200'
                          }`}
                        >
                          {char}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedCells([])}
                  className="h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
                >
                  Seçimi sıfırla
                </button>
              </div>

              {wsMessage && (
                <p className="text-center text-base font-extrabold text-emerald-700">
                  {wsMessage}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== STEP 9: QRUP TESTİ ==================== */}
      {activeStep === 'quiz' && (
        <div className="space-y-6">
          {quizFinishedStars === null && currentQuiz ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-sky-700">
                  Sual {quizIdx + 1} / {lesson.quiz.length}
                </span>
                <span className="text-sm font-bold text-slate-500 tabular-nums">
                  Doğru: {quizCorrectCount}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {currentQuiz.promptAz}
              </h2>

              {currentQuiz.audioText && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => speakRussian(currentQuiz.audioText!)}
                    className="h-16 px-8 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-lg flex items-center gap-3 cursor-pointer shadow-sm"
                  >
                    <Volume2 className="w-6 h-6" />
                    <span>Səsi dinlə</span>
                  </button>
                </div>
              )}

              {currentQuiz.emoji && (
                <div className="text-center text-7xl">{currentQuiz.emoji}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {currentQuiz.options.map((opt) => {
                  const chosen = quizAnswerState?.chosenId === opt.id;
                  let styleClass =
                    'bg-slate-50 hover:bg-sky-50 border-slate-200 hover:border-sky-400 text-slate-900';
                  if (quizAnswerState) {
                    if (opt.isCorrect) {
                      styleClass = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    } else if (chosen && !opt.isCorrect) {
                      styleClass = 'bg-rose-50 border-rose-400 text-rose-900';
                    }
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(quizAnswerState)}
                      onClick={() => handleQuizPick(opt.id, opt.isCorrect)}
                      className={`min-h-[76px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${styleClass}`}
                    >
                      <span className="text-2xl font-extrabold">
                        <StressedWord word={opt.label} />
                      </span>
                      {opt.subLabel && (
                        <span className="text-xs font-bold text-slate-500">{opt.subLabel}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-6">
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-12 h-12 ${
                      quizFinishedStars && s <= quizFinishedStars
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {quizFinishedStars && quizFinishedStars >= 2
                    ? 'Молодец! Dərsi uğurla bitirdin!'
                    : 'Yaxşı başlanğıcdır! Bir daha cəhd edib 2 ulduz qazan!'}
                </h2>
                <p className="text-base font-semibold text-slate-600">
                  {lesson.quiz.length} sualdan {quizCorrectCount} düzgün cavab verdin.
                  {quizFinishedStars && quizFinishedStars >= 2 && hasNextLesson
                    ? ' Növbəti dərs artıq açıldı!'
                    : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setQuizIdx(0);
                    setQuizCorrectCount(0);
                    setQuizAnswerState(null);
                    setQuizFinishedStars(null);
                  }}
                  className="h-14 px-6 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold cursor-pointer"
                >
                  Testi yenidən ver
                </button>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="h-14 px-6 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold cursor-pointer"
                >
                  Yol xəritəsinə qayıt
                </button>
                {quizFinishedStars && quizFinishedStars >= 2 && hasNextLesson && onOpenNextLesson && (
                  <button
                    type="button"
                    onClick={onOpenNextLesson}
                    className="h-14 px-7 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center gap-2 cursor-pointer"
                  >
                    <span>Növbəti dərsə keç</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Step Prev / Next Bar */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={goPrevStep}
          disabled={activeStep === 'intro'}
          className="h-13 px-5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-800 font-bold flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Əvvəlki addım</span>
        </button>

        {activeStep !== 'quiz' && (
          <button
            type="button"
            onClick={goNextStep}
            className="h-13 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <span>Növbəti addım</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};
