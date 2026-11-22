export type LessonStepId =
  | 'intro'
  | 'where'
  | 'rules'
  | 'propisi'
  | 'syllables'
  | 'reading'
  | 'dialogue'
  | 'minigame'
  | 'quiz';

export interface LetterIntro {
  letter: string; // e.g. 'А'
  lowercase: string; // e.g. 'а'
  sound: string; // e.g. '[а]'
  azHint: string; // Short Azerbaijani hint
  exampleWord: string; // With combining acute accent e.g. 'арбу́з' or 'а́ист'
  exampleDisplay: string; // Clean display with stress index or markup
  stressIndex: number; // Character index in clean word (excluding combining accent)
  exampleAz: string;
  emoji: string;
  isTricky?: boolean;
  trickyNote?: string;
}

export interface WhereLetterItem {
  id: string;
  targetLetter: string;
  word: string; // Clean Russian word
  wordWithStress: string; // With stress mark for speech/display
  stressIndex: number;
  translationAz: string;
  emoji: string;
  position: 'start' | 'middle' | 'end';
}

export interface RuleExample {
  word: string;
  transcription: string;
  translationAz: string;
  emoji?: string;
  highlightNote?: string;
}

export interface RuleCardData {
  id: string;
  title: string;
  badgeText: string;
  explanationAz: string;
  examples: RuleExample[];
  trickyLetterAlert?: {
    letter: string;
    looksLikeLatin: string;
    realSound: string;
    noteAz: string;
  };
}

export interface SyllableTask {
  id: string;
  targetWord: string;
  wordWithStress: string;
  stressIndex: number;
  translationAz: string;
  emoji: string;
  correctSyllables: string[];
  distractorSyllables: string[];
}

export interface VocabularyWord {
  id: string;
  ru: string;
  ruWithStress: string;
  stressIndex: number;
  az: string;
  emoji: string;
  category?: string;
}

export interface ReadingLine {
  id: string;
  tokens: { text: string; stressIndex?: number }[];
  fullText: string;
  translationAz: string;
  speaker?: string;
}

export interface DialogueOption {
  id: string;
  ru: string;
  az: string;
  isCorrect: boolean;
  feedbackAz: string;
}

export interface DialogueTurn {
  id: string;
  mascotRu: string;
  mascotAz: string;
  promptAz: string;
  options: DialogueOption[];
}

export interface RebusPuzzle {
  id: string;
  emoji: string;
  hintAz: string;
  prefixOrOp: string; // e.g. '🍎 + К' or '🏠'
  promptAz: string;
  options: string[];
  correctWord: string;
  translationAz: string;
}

export interface WordSearchData {
  id: string;
  titleAz: string;
  grid: string[][];
  words: {
    word: string;
    az: string;
    emoji: string;
    coords: [number, number][]; // [row, col]
  }[];
}

export interface QuizQuestion {
  id: string;
  type: 'audio-letter' | 'image-word' | 'rule-check';
  promptAz: string;
  audioText?: string;
  emoji?: string;
  targetId: string; // letter or word for weak tracking
  targetType: 'letter' | 'word';
  options: {
    id: string;
    label: string;
    subLabel?: string;
    isCorrect: boolean;
  }[];
}

export interface LessonData {
  id: number;
  unitId: number;
  titleRu: string;
  titleAz: string;
  letters: string[];
  hasContent: boolean;
  intros: LetterIntro[];
  whereItems: WhereLetterItem[];
  rules: RuleCardData[];
  propisiTargets: {
    letters: string[]; // Uppercase keys into letterStrokes
    syllables: string[];
    words: string[];
    dictationWords: { word: string; az: string; emoji: string }[];
  };
  syllableTasks: SyllableTask[];
  vocabulary: VocabularyWord[];
  readingLines: ReadingLine[];
  dialogue: DialogueTurn[];
  rebusPuzzles: RebusPuzzle[];
  wordSearch: WordSearchData;
  quiz: QuizQuestion[];
}

export interface UnitMeta {
  id: number;
  titleAz: string;
  titleRu: string;
  colorScheme: 'emerald' | 'sky' | 'orange' | 'rose' | 'amber' | 'teal';
  lessons: {
    id: number;
    titleRu: string;
    titleAz: string;
    letters: string[];
    hasContent: boolean;
    subtitleNote?: string;
  }[];
  unitTestTitleAz: string;
}

export interface StrokeStep {
  d: string; // SVG path in 0..200 x 0..200 viewBox
  startX: number;
  startY: number;
  label: string; // e.g. '1'
  directionHint: string; // e.g. 'Aşağıdan yuxarıya, sonra sola en'
}

export interface LetterStrokeSpec {
  char: string; // e.g. 'А', 'а'
  isUpper: boolean;
  baseLetter: string; // e.g. 'А'
  viewBox: string;
  strokes: StrokeStep[];
}

export interface WeakItemRecord {
  key: string;
  item: string;
  type: 'letter' | 'word';
  lessonId: number;
  mistakes: number;
  lastSeen: number;
}

export interface LessonProgressRecord {
  stars: number; // 0..3
  completedSteps: LessonStepId[];
  unlocked: boolean;
  bypassedViaTest?: boolean;
}

export interface StudentProfile {
  name: string;
  avatar: string;
  onboarded: boolean;
}

export interface AppProgressState {
  student: StudentProfile;
  lessons: Record<number, LessonProgressRecord>;
  weakItems: Record<string, WeakItemRecord>;
  badges: string[];
  streak: {
    count: number;
    lastDate: string;
  };
  soundEnabled: boolean;
  learnedLetters: string[];
}
