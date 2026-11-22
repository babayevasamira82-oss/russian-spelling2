import { AppProgressState, LessonStepId } from '../types';

const STORAGE_KEY = 'russkiy_s_nulya_progress_v1';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialProgressState(): AppProgressState {
  return {
    student: {
      name: '',
      avatar: '🦊',
      onboarded: false,
    },
    lessons: {
      1: {
        stars: 0,
        completedSteps: [],
        unlocked: true,
      },
    },
    weakItems: {},
    badges: [],
    streak: {
      count: 1,
      lastDate: getTodayDateString(),
    },
    soundEnabled: true,
    learnedLetters: [],
  };
}

export function loadProgress(): AppProgressState {
  const initial = createInitialProgressState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<AppProgressState>;

    const today = getTodayDateString();
    let streak = parsed.streak || initial.streak;
    if (streak.lastDate !== today) {
      const last = new Date(streak.lastDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streak = { count: streak.count + 1, lastDate: today };
      } else if (diffDays > 1) {
        streak = { count: 1, lastDate: today };
      } else {
        streak = { ...streak, lastDate: today };
      }
    }

    return {
      student: parsed.student || initial.student,
      lessons: {
        1: { stars: 0, completedSteps: [], unlocked: true },
        ...(parsed.lessons || {}),
      },
      weakItems: parsed.weakItems || {},
      badges: parsed.badges || [],
      streak,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      learnedLetters: parsed.learnedLetters || [],
    };
  } catch {
    return initial;
  }
}

export function saveProgress(state: AppProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode exceptions gracefully
  }
}

export function recordMistake(
  state: AppProgressState,
  item: string,
  type: 'letter' | 'word',
  lessonId: number
): AppProgressState {
  const key = `${type}:${item}`;
  const existing = state.weakItems[key];
  const next: AppProgressState = {
    ...state,
    weakItems: {
      ...state.weakItems,
      [key]: {
        key,
        item,
        type,
        lessonId,
        mistakes: (existing?.mistakes || 0) + 1,
        lastSeen: Date.now(),
      },
    },
  };
  saveProgress(next);
  return next;
}

export function resolveWeakItem(state: AppProgressState, key: string): AppProgressState {
  const existing = state.weakItems[key];
  if (!existing) return state;
  const updated = { ...state.weakItems };
  if (existing.mistakes <= 1) {
    delete updated[key];
  } else {
    updated[key] = { ...existing, mistakes: existing.mistakes - 1, lastSeen: Date.now() };
  }
  const next = { ...state, weakItems: updated };
  saveProgress(next);
  return next;
}

export function markStepCompleted(
  state: AppProgressState,
  lessonId: number,
  stepId: LessonStepId,
  newLettersToUnlock?: string[]
): AppProgressState {
  const current = state.lessons[lessonId] || {
    stars: 0,
    completedSteps: [],
    unlocked: true,
  };
  const completedSteps = current.completedSteps.includes(stepId)
    ? current.completedSteps
    : [...current.completedSteps, stepId];

  const learnedSet = new Set(state.learnedLetters);
  if (newLettersToUnlock && (stepId === 'intro' || stepId === 'quiz')) {
    newLettersToUnlock.forEach((l) => learnedSet.add(l));
  }

  const next: AppProgressState = {
    ...state,
    lessons: {
      ...state.lessons,
      [lessonId]: {
        ...current,
        completedSteps,
      },
    },
    learnedLetters: Array.from(learnedSet),
  };
  saveProgress(next);
  return next;
}

export function completeLessonWithStars(
  state: AppProgressState,
  lessonId: number,
  starsEarned: number,
  lessonLetters: string[],
  bypassedViaTest = false
): AppProgressState {
  const current = state.lessons[lessonId] || {
    stars: 0,
    completedSteps: [],
    unlocked: true,
  };
  const bestStars = Math.max(current.stars, starsEarned);

  const nextLessons = {
    ...state.lessons,
    [lessonId]: {
      ...current,
      stars: bestStars,
      unlocked: true,
      bypassedViaTest: current.bypassedViaTest || bypassedViaTest,
    },
  };

  // Unlock next lesson if >= 2 stars earned
  if (bestStars >= 2 && lessonId < 28) {
    const nextId = lessonId + 1;
    const existingNext = nextLessons[nextId] || {
      stars: 0,
      completedSteps: [],
      unlocked: false,
    };
    nextLessons[nextId] = {
      ...existingNext,
      unlocked: true,
    };
  }

  const learnedSet = new Set(state.learnedLetters);
  lessonLetters.forEach((l) => learnedSet.add(l));

  const badgeSet = new Set(state.badges);
  if (lessonId === 1 && bestStars >= 1) badgeSet.add('first_steps');
  if (bestStars === 3) badgeSet.add('three_star_hero');
  if (lessonId === 4 && bestStars >= 2) badgeSet.add('lessons_1_4_champ');
  if (learnedSet.size >= 12) badgeSet.add('alphabet_explorer');

  const next: AppProgressState = {
    ...state,
    lessons: nextLessons,
    learnedLetters: Array.from(learnedSet),
    badges: Array.from(badgeSet),
  };
  saveProgress(next);
  return next;
}

export function awardBadge(state: AppProgressState, badgeId: string): AppProgressState {
  if (state.badges.includes(badgeId)) return state;
  const next = { ...state, badges: [...state.badges, badgeId] };
  saveProgress(next);
  return next;
}

export function getTotalStars(state: AppProgressState): number {
  return Object.values(state.lessons).reduce((acc, rec) => acc + (rec.stars || 0), 0);
}
