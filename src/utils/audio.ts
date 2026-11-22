// Web Speech API (ru-RU, rate 0.8) & Web Audio API gentle sound effects

let cachedRussianVoice: SpeechSynthesisVoice | null = null;
let voiceChecked = false;
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextCtor) {
      audioCtx = new AudioContextCtor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function checkRussianVoiceAvailability(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    voiceChecked = true;
    const ruVoice =
      voices.find((v) => v.lang.toLowerCase() === 'ru-ru') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ru'));
    cachedRussianVoice = ruVoice || null;
    return Boolean(cachedRussianVoice);
  }
  // Voices may still be loading asynchronously; optimistically return true until checked
  return voiceChecked ? Boolean(cachedRussianVoice) : true;
}

export function onVoicesLoaded(callback: (available: boolean) => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    callback(false);
    return () => {};
  }

  const update = () => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      voiceChecked = true;
      const ruVoice =
        voices.find((v) => v.lang.toLowerCase() === 'ru-ru') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ru'));
      cachedRussianVoice = ruVoice || null;
      callback(Boolean(cachedRussianVoice));
    }
  };

  update();
  window.speechSynthesis.addEventListener('voiceschanged', update);
  return () => {
    window.speechSynthesis.removeEventListener('voiceschanged', update);
  };
}

// Strip combining acute accent (U+0301) so TTS reads Russian naturally
export function stripStressMarks(text: string): string {
  return text.replace(/\u0301/g, '');
}

export function speakRussian(
  text: string,
  options?: { rate?: number; onStart?: () => void; onEnd?: () => void }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const cleanText = stripStressMarks(text);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'ru-RU';
    utterance.rate = options?.rate ?? 0.8;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const ruVoice =
      cachedRussianVoice ||
      voices.find((v) => v.lang.toLowerCase() === 'ru-ru') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ru'));

    if (ruVoice) {
      utterance.voice = ruVoice;
    }

    if (options?.onStart) utterance.onstart = options.onStart;
    if (options?.onEnd) {
      utterance.onend = options.onEnd;
      utterance.onerror = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
    return Boolean(ruVoice || voices.length === 0);
  } catch {
    options?.onEnd?.();
    return false;
  }
}

export function playSfx(
  type: 'success' | 'tryAgain' | 'click' | 'celebration',
  soundEnabled: boolean
): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (freq: number, startOffset: number, duration: number, gainPeak = 0.12, wave: OscillatorType = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'click') {
    playTone(540, 0, 0.07, 0.06, 'triangle');
  } else if (type === 'success') {
    playTone(523.25, 0, 0.14, 0.11, 'sine'); // C5
    playTone(659.25, 0.09, 0.22, 0.12, 'sine'); // E5
  } else if (type === 'tryAgain') {
    playTone(330, 0, 0.14, 0.08, 'triangle');
    playTone(293.66, 0.11, 0.2, 0.08, 'triangle');
  } else if (type === 'celebration') {
    playTone(523.25, 0, 0.15, 0.12, 'sine');
    playTone(659.25, 0.1, 0.15, 0.12, 'sine');
    playTone(783.99, 0.2, 0.18, 0.12, 'sine');
    playTone(1046.5, 0.32, 0.38, 0.14, 'sine');
  }
}
