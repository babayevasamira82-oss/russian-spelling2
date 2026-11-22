import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  RotateCcw,
  Undo2,
  CheckCircle2,
  Star,
  Volume2,
  Eye,
  PenTool,
  Sparkles,
} from 'lucide-react';
import { LETTER_STROKES } from '../data/letterStrokes';
import { playSfx, speakRussian } from '../utils/audio';

interface PropisiModuleProps {
  letters: string[]; // e.g. ['А', 'М', 'П']
  syllables: string[];
  words: string[];
  dictationWords: { word: string; az: string; emoji: string }[];
  soundEnabled: boolean;
  onPropisiMastery?: () => void;
  onCompleteStep?: () => void;
}

type PropisiTab = 'letters' | 'words' | 'dictation';
type LetterStage = 'animate' | 'trace' | 'free';

interface Point {
  x: number;
  y: number;
}

const CANVAS_SIZE = 320;
const SVG_SIZE = 200;

export const PropisiModule: React.FC<PropisiModuleProps> = ({
  letters,
  syllables,
  words,
  dictationWords,
  soundEnabled,
  onPropisiMastery,
  onCompleteStep,
}) => {
  const [tab, setTab] = useState<PropisiTab>('letters');
  const [selectedLetterIdx, setSelectedLetterIdx] = useState(0);
  const [isUpper, setIsUpper] = useState(true);
  const [stage, setStage] = useState<LetterStage>('animate');
  const [animKey, setAnimKey] = useState(0);
  const [activeStrokeIdx, setActiveStrokeIdx] = useState(0);

  // Word/syllable & dictation states
  const combinedWordItems = [...syllables, ...words];
  const [selectedWordIdx, setSelectedWordIdx] = useState(0);
  const [dictationIdx, setDictationIdx] = useState(0);
  const [dictationRevealed, setDictationRevealed] = useState(false);

  // Drawing canvas states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef<Point[]>([]);
  const [strokesHistory, setStrokesHistory] = useState<Point[][]>([]);
  const [evalResult, setEvalResult] = useState<{ stars: number; msgAz: string } | null>(null);

  const baseLetter = letters[selectedLetterIdx] || letters[0];
  const glyphKey = isUpper ? baseLetter.toUpperCase() : baseLetter.toLowerCase();
  const strokeSpec = LETTER_STROKES[glyphKey] || LETTER_STROKES['А'];

  // Reset canvas when switching letter, case, stage, or tab
  const clearCanvas = useCallback(() => {
    setStrokesHistory([]);
    currentStrokeRef.current = [];
    setEvalResult(null);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  useEffect(() => {
    clearCanvas();
    setDictationRevealed(false);
  }, [glyphKey, stage, tab, selectedWordIdx, dictationIdx, clearCanvas]);

  // Animate stroke hint counter during animation stage
  useEffect(() => {
    if (tab !== 'letters' || stage !== 'animate') return;
    setActiveStrokeIdx(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    strokeSpec.strokes.forEach((_, idx) => {
      if (idx > 0) {
        timers.push(setTimeout(() => setActiveStrokeIdx(idx), idx * 1450));
      }
    });
    return () => timers.forEach(clearTimeout);
  }, [animKey, stage, tab, strokeSpec]);

  // Redraw strokes on canvas from history
  const redrawCanvas = useCallback((history: Point[][]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1E3A8A'; // Classic school blue ink pen
    ctx.lineWidth = 7;

    history.forEach((stroke) => {
      if (stroke.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length - 1; i++) {
        const midX = (stroke[i].x + stroke[i + 1].x) / 2;
        const midY = (stroke[i].y + stroke[i + 1].y) / 2;
        ctx.quadraticCurveTo(stroke[i].x, stroke[i].y, midX, midY);
      }
      const last = stroke[stroke.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    });
  }, []);

  useEffect(() => {
    redrawCanvas(strokesHistory);
  }, [strokesHistory, redrawCanvas]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPointerPos(e);
    currentStrokeRef.current = [pt];
    setEvalResult(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = getPointerPos(e);
    currentStrokeRef.current.push(pt);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || currentStrokeRef.current.length < 2) return;

    const pts = currentStrokeRef.current;
    const prev = pts[pts.length - 2];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (currentStrokeRef.current.length > 1) {
      setStrokesHistory((prev) => [...prev, [...currentStrokeRef.current]]);
    }
    currentStrokeRef.current = [];
  };

  const handleUndo = () => {
    playSfx('click', soundEnabled);
    setEvalResult(null);
    setStrokesHistory((prev) => prev.slice(0, -1));
  };

  // Evaluate freehand or traced drawing against SVG stroke paths
  const evaluateDrawing = () => {
    if (strokesHistory.length === 0) {
      setEvalResult({
        stars: 0,
        msgAz: 'Əvvəlcə dəftər xəttinin üzərində hərfi yaz, sonra yoxla!',
      });
      return;
    }

    const userCanvas = canvasRef.current;
    if (!userCanvas) return;

    // Create offscreen reference mask from SVG paths scaled to canvas size
    const refCanvas = document.createElement('canvas');
    refCanvas.width = userCanvas.width;
    refCanvas.height = userCanvas.height;
    const refCtx = refCanvas.getContext('2d');
    if (!refCtx) return;

    const scale = userCanvas.width / SVG_SIZE;
    refCtx.scale(scale, scale);
    refCtx.lineCap = 'round';
    refCtx.lineJoin = 'round';
    refCtx.strokeStyle = '#000000';
    refCtx.lineWidth = 22; // Generous child-friendly tolerance zone

    strokeSpec.strokes.forEach((s) => {
      const path = new Path2D(s.d);
      refCtx.stroke(path);
    });

    const userCtx = userCanvas.getContext('2d');
    if (!userCtx) return;

    const refData = refCtx.getImageData(0, 0, refCanvas.width, refCanvas.height).data;
    const userData = userCtx.getImageData(0, 0, userCanvas.width, userCanvas.height).data;

    let refPixels = 0;
    let matchedRefPixels = 0;
    let userPixels = 0;
    let userInsideRef = 0;

    for (let i = 3; i < refData.length; i += 4) {
      const isRef = refData[i] > 50;
      const isUser = userData[i] > 50;
      if (isRef) {
        refPixels++;
        if (isUser) matchedRefPixels++;
      }
      if (isUser) {
        userPixels++;
        if (isRef) userInsideRef++;
      }
    }

    const precision = userPixels > 0 ? userInsideRef / userPixels : 0;
    const coverage = refPixels > 0 ? matchedRefPixels / refPixels : 0;

    // Combined encouraging scoring for 10-11 year olds
    let stars = 1;
    let msgAz = 'Yaxşı cəhddir! Xətlərə biraz daha yaxın yazmağa çalış.';

    if (userPixels < 120) {
      stars = 1;
      msgAz = 'Yazın çox qısa oldu. Hərfi tam yazmağa çalış!';
    } else if (precision >= 0.62 && coverage >= 0.24) {
      stars = 3;
      msgAz = 'Молодец! Çox səliqəli və gözəl yazdın!';
      playSfx('celebration', soundEnabled);
      speakRussian('Молодец!');
      onPropisiMastery?.();
      onCompleteStep?.();
    } else if (precision >= 0.42 && coverage >= 0.14) {
      stars = 2;
      msgAz = 'Əla! İkinci cəhddə 3 ulduz da ala bilərsən!';
      playSfx('success', soundEnabled);
      onCompleteStep?.();
    } else {
      stars = 1;
      msgAz = 'Afərin, cəhd etdin! Animasiyaya baxıb xətləri təkrarla.';
      playSfx('click', soundEnabled);
    }

    setEvalResult({ stars, msgAz });
  };

  // Russian 4-line + slanted guide lines background SVG
  const renderNotebookLines = (wide = false) => {
    const viewW = wide ? 400 : 200;
    const slantLines = wide
      ? [40, 90, 140, 190, 240, 290, 340, 390]
      : [40, 90, 140, 190];

    return (
      <svg
        viewBox={`0 0 ${viewW} 200`}
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Soft notebook paper tint */}
        <rect x="0" y="0" width={viewW} height="200" fill="#FFFDF8" />
        {/* 65-degree diagonal guide lines */}
        {slantLines.map((x) => (
          <line
            key={x}
            x1={x}
            y1="0"
            x2={x - 52}
            y2="200"
            stroke="#BFDBFE"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}
        {/* 4 horizontal school ruling lines */}
        <line x1="0" y1="35" x2={viewW} y2="35" stroke="#93C5FD" strokeWidth="1.2" />
        <line x1="0" y1="85" x2={viewW} y2="85" stroke="#60A5FA" strokeWidth="1.5" />
        <line x1="0" y1="145" x2={viewW} y2="145" stroke="#3B82F6" strokeWidth="1.8" />
        <line x1="0" y1="185" x2={viewW} y2="185" stroke="#93C5FD" strokeWidth="1.2" />
      </svg>
    );
  };

  const currentWord = combinedWordItems[selectedWordIdx] || words[0] || 'мама';
  const currentDictation = dictationWords[dictationIdx] || {
    word: 'мама',
    az: 'ana',
    emoji: '👩',
  };

  return (
    <div className="space-y-6">
      {/* Sub-mode tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-slate-100 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setTab('letters');
              playSfx('click', soundEnabled);
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'letters'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Hərflər ({letters.join(' ')})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('words');
              playSfx('click', soundEnabled);
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'words'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Heca və Sözlər
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('dictation');
              playSfx('click', soundEnabled);
              speakRussian(currentDictation.word);
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'dictation'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Diktə rejimi
          </button>
        </div>
      </div>

      {/* === TAB 1: LETTERS === */}
      {tab === 'letters' && (
        <div className="space-y-5">
          {/* Letter + Case Picker */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center gap-2">
              {letters.map((ltr, idx) => (
                <button
                  key={ltr}
                  type="button"
                  onClick={() => {
                    setSelectedLetterIdx(idx);
                    setAnimKey((k) => k + 1);
                    playSfx('click', soundEnabled);
                    speakRussian(ltr);
                  }}
                  className={`w-14 h-14 rounded-2xl text-xl font-extrabold border-2 transition-all cursor-pointer ${
                    selectedLetterIdx === idx
                      ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-sky-300'
                  }`}
                >
                  {ltr}
                  {ltr.toLowerCase()}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setIsUpper(true);
                  setAnimKey((k) => k + 1);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition-colors ${
                  isUpper ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Böyük ({baseLetter})
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsUpper(false);
                  setAnimKey((k) => k + 1);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer transition-colors ${
                  !isUpper ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Kiçik ({baseLetter.toLowerCase()})
              </button>
            </div>
          </div>

          {/* 3 Stages Selector */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setStage('animate');
                setAnimKey((k) => k + 1);
              }}
              className={`h-12 px-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border-2 transition-colors cursor-pointer ${
                stage === 'animate'
                  ? 'bg-amber-50 border-amber-500 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span className="truncate">1. İzlə</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('trace')}
              className={`h-12 px-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border-2 transition-colors cursor-pointer ${
                stage === 'trace'
                  ? 'bg-sky-50 border-sky-500 text-sky-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <PenTool className="w-4 h-4 shrink-0" />
              <span className="truncate">2. Üstündən yaz</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('free')}
              className={`h-12 px-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 border-2 transition-colors cursor-pointer ${
                stage === 'free'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="truncate">3. Müstəqil yaz</span>
            </button>
          </div>

          {/* Notebook Stage Container */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left / Main Notebook Canvas */}
            <div className="lg:col-span-7 flex flex-col items-center">
              <div className="relative w-full max-w-[340px] aspect-square rounded-3xl overflow-hidden border-2 border-sky-200 shadow-sm bg-[#FFFDF8] touch-none">
                {renderNotebookLines(false)}

                {/* Stage 1: Animated Stroke SVG */}
                {stage === 'animate' && (
                  <svg
                    key={`${glyphKey}-${animKey}`}
                    viewBox="0 0 200 200"
                    className="relative z-10 w-full h-full"
                    aria-label={`${glyphKey} hərfinin əl yazısı animasiyası`}
                  >
                    <defs>
                      <marker
                        id="arrow-head"
                        viewBox="0 0 10 10"
                        refX="6"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 8 5 L 0 9 z" fill="#F97316" />
                      </marker>
                    </defs>

                    {/* Faint reference under-layer */}
                    {strokeSpec.strokes.map((s, idx) => (
                      <path
                        key={`bg-${idx}`}
                        d={s.d}
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="4 6"
                      />
                    ))}

                    {/* Animated sequential ink strokes */}
                    {strokeSpec.strokes.map((s, idx) => (
                      <path
                        key={`anim-${idx}`}
                        d={s.d}
                        fill="none"
                        stroke="#1E3A8A"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        markerEnd="url(#arrow-head)"
                        className="animate-draw-stroke"
                        style={{ animationDelay: `${idx * 1.45}s` }}
                      />
                    ))}

                    {/* Start numbered badges */}
                    {strokeSpec.strokes.map((s, idx) => (
                      <g key={`dot-${idx}`}>
                        <circle
                          cx={s.startX}
                          cy={s.startY}
                          r="9"
                          fill={activeStrokeIdx === idx ? '#F97316' : '#0284C7'}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={s.startX}
                          y={s.startY + 3.5}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          {s.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                )}

                {/* Stage 2: Trace faint contour + Canvas */}
                {stage === 'trace' && (
                  <svg
                    viewBox="0 0 200 200"
                    className="absolute inset-0 z-10 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    {strokeSpec.strokes.map((s, idx) => (
                      <React.Fragment key={idx}>
                        <path
                          d={s.d}
                          fill="none"
                          stroke="#94A3B8"
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="6 6"
                          opacity="0.65"
                        />
                        <circle
                          cx={s.startX}
                          cy={s.startY}
                          r="7"
                          fill="#F97316"
                          opacity="0.85"
                        />
                        <text
                          x={s.startX}
                          y={s.startY + 3}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="800"
                          fill="#FFFFFF"
                        >
                          {s.label}
                        </text>
                      </React.Fragment>
                    ))}
                  </svg>
                )}

                {/* Stage 3: Freehand starting dot hint only */}
                {stage === 'free' && strokeSpec.strokes[0] && (
                  <svg
                    viewBox="0 0 200 200"
                    className="absolute inset-0 z-10 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    <circle
                      cx={strokeSpec.strokes[0].startX}
                      cy={strokeSpec.strokes[0].startY}
                      r="5"
                      fill="#F97316"
                      opacity="0.55"
                    />
                  </svg>
                )}

                {/* Interactive Drawing Canvas for trace & free */}
                {stage !== 'animate' && (
                  <canvas
                    ref={canvasRef}
                    width={CANVAS_SIZE}
                    height={CANVAS_SIZE}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="relative z-20 w-full h-full cursor-crosshair touch-none"
                    aria-label={`${glyphKey} hərfi üçün yazı lövhəsi`}
                  />
                )}
              </div>

              {/* Action Controls under Notebook */}
              <div className="flex flex-wrap items-center justify-center gap-3 mt-4 w-full max-w-[340px]">
                {stage === 'animate' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setAnimKey((k) => k + 1);
                        playSfx('click', soundEnabled);
                      }}
                      className="flex-1 h-12 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <Play className="w-4 h-4" />
                      <span>Təkrar oynat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStage('trace')}
                      className="flex-1 h-12 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <PenTool className="w-4 h-4" />
                      <span>İndi sən yaz</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleUndo}
                      disabled={strokesHistory.length === 0}
                      className="h-12 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-bold flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Undo2 className="w-4 h-4" />
                      <span>Silgi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearCanvas();
                        playSfx('click', soundEnabled);
                      }}
                      className="h-12 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Yenidən başla</span>
                    </button>
                    <button
                      type="button"
                      onClick={evaluateDrawing}
                      className="flex-1 h-12 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Yoxla!</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Right / Instructions & Cursive Reference Card */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-baseline gap-4">
                    <span className="text-4xl font-extrabold text-slate-900">{glyphKey}</span>
                    <span className="text-5xl font-cursive text-sky-700">{glyphKey}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakRussian(baseLetter)}
                    className="h-11 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>Dinlə</span>
                  </button>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <p className="text-sm font-extrabold text-slate-700">
                    Yazılış addımları ({strokeSpec.strokes.length} hərəkət):
                  </p>
                  {strokeSpec.strokes.map((s, idx) => (
                    <div
                      key={s.label}
                      className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                        stage === 'animate' && activeStrokeIdx === idx
                          ? 'bg-amber-50 border border-amber-200'
                          : 'bg-slate-50'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        {s.label}
                      </span>
                      <p className="text-sm font-semibold text-slate-700">{s.directionHint}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Evaluation Stars Card */}
              {evalResult && (
                <div
                  className={`rounded-2xl p-5 border space-y-2 ${
                    evalResult.stars >= 2
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-7 h-7 ${
                          s <= evalResult.stars
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-base font-extrabold">{evalResult.msgAz}</p>
                  {stage === 'trace' && evalResult.stars >= 2 && (
                    <button
                      type="button"
                      onClick={() => setStage('free')}
                      className="mt-2 h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
                    >
                      İndi müstəqil sına →
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* === TAB 2: SYLLABLES & WORDS === */}
      {tab === 'words' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-4">
            {combinedWordItems.map((item, idx) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setSelectedWordIdx(idx);
                  playSfx('click', soundEnabled);
                  speakRussian(item);
                }}
                className={`px-4 h-12 rounded-xl font-extrabold text-lg border-2 cursor-pointer transition-colors ${
                  selectedWordIdx === idx
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-sky-300'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-base font-bold text-slate-700">
                Birləşdirilmiş əl yazısı nümunəsinin üstündən yaz:
              </p>
              <button
                type="button"
                onClick={() => speakRussian(currentWord)}
                className="h-11 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
                <span>{currentWord}</span>
              </button>
            </div>

            <div className="relative w-full max-w-[560px] mx-auto h-[240px] rounded-2xl overflow-hidden border-2 border-sky-200 bg-[#FFFDF8] touch-none">
              {renderNotebookLines(true)}
              <div
                className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none select-none font-cursive text-slate-400/60"
                style={{ fontSize: '96px', transform: 'translateY(8px)' }}
              >
                {currentWord}
              </div>
              <canvas
                ref={canvasRef}
                width={560}
                height={240}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative z-20 w-full h-full cursor-crosshair touch-none"
                aria-label={`${currentWord} sözünü yazmaq üçün lövhə`}
              />
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleUndo}
                disabled={strokesHistory.length === 0}
                className="h-12 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 font-bold flex items-center gap-2 cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
                <span>Silgi</span>
              </button>
              <button
                type="button"
                onClick={clearCanvas}
                className="h-12 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Yenidən başla</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (strokesHistory.length > 0) {
                    playSfx('success', soundEnabled);
                    speakRussian('Отлично!');
                    onCompleteStep?.();
                    setEvalResult({ stars: 3, msgAz: 'Отлично! Sözü gözəl yazdın!' });
                  }
                }}
                className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Bitirdim!</span>
              </button>
            </div>

            {evalResult && (
              <p className="text-center text-base font-extrabold text-emerald-700">
                {evalResult.msgAz}
              </p>
            )}
          </div>
        </div>
      )}

      {/* === TAB 3: DICTATION === */}
      {tab === 'dictation' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-slate-900">
                Diktə: Dinlə və dəftərdə yaz («Напишите под диктовку»)
              </h3>
              <p className="text-sm font-semibold text-slate-600">
                Səsi dinlə, sözü əzbərdən yaz, sonra "Müqayisə et" düyməsinə bas!
              </p>
            </div>
            <button
              type="button"
              onClick={() => speakRussian(currentDictation.word)}
              className="h-12 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              <span>Sözü səsləndir ({currentDictation.emoji})</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {dictationWords.map((dw, idx) => (
              <button
                key={dw.word}
                type="button"
                onClick={() => {
                  setDictationIdx(idx);
                  speakRussian(dw.word);
                }}
                className={`px-4 h-11 rounded-xl font-bold text-sm border-2 cursor-pointer ${
                  dictationIdx === idx
                    ? 'bg-orange-50 border-orange-500 text-orange-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                Söz {idx + 1} {dw.emoji}
              </button>
            ))}
          </div>

          <div className="relative w-full max-w-[560px] mx-auto h-[240px] rounded-2xl overflow-hidden border-2 border-sky-200 bg-[#FFFDF8] touch-none">
            {renderNotebookLines(true)}
            {dictationRevealed && (
              <div
                className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none select-none font-cursive text-emerald-600/45"
                style={{ fontSize: '96px', transform: 'translateY(8px)' }}
              >
                {currentDictation.word}
              </div>
            )}
            <canvas
              ref={canvasRef}
              width={560}
              height={240}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative z-20 w-full h-full cursor-crosshair touch-none"
              aria-label="Diktə yazısı lövhəsi"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={clearCanvas}
              className="h-12 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Təmizlə</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDictationRevealed(true);
                playSfx('success', soundEnabled);
                speakRussian(currentDictation.word);
                onCompleteStep?.();
              }}
              className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <Eye className="w-5 h-5" />
              <span>Müqayisə et</span>
            </button>
          </div>

          {dictationRevealed && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-1">
              <p className="text-sm font-bold text-emerald-800">Düzgün yazılış:</p>
              <p className="text-2xl font-extrabold text-slate-900">
                {currentDictation.emoji} {currentDictation.word} —{' '}
                <span className="font-cursive text-3xl text-emerald-700">{currentDictation.word}</span>{' '}
                <span className="text-base font-bold text-slate-600">({currentDictation.az})</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
