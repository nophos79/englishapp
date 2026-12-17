import type {
  AttemptRecord,
  ExerciseItem,
  FamilyRewardGoal,
  FamilyRewardMetric,
} from './types';

export interface ExplorerRank {
  level: number;
  title: string;
  emoji: string;
  minXp: number;
}

export type BadgeTier = 0 | 1 | 2 | 3 | 4;

export interface PassportBadge {
  id: string;
  title: string;
  description: string;
  emoji: string;
  earned: boolean;
  tier: BadgeTier;
  tierLabel: 'Sin sello' | 'Bronce' | 'Plata' | 'Oro' | 'Diamante';
  tiers: readonly [number, number, number, number];
  rawValue: number;
  progressCurrent: number;
  progressTarget: number;
  nextTierCoins: number | null;
}

export interface WeeklyMission {
  id: string;
  title: string;
  description: string;
  emoji: string;
  current: number;
  target: number;
  completed: boolean;
  rewardCoins: number;
}

export interface WeekDayStatus {
  label: 'L' | 'M' | 'X' | 'J' | 'V' | 'S' | 'D';
  dateKey: string;
  practiced: boolean;
  isToday: boolean;
}

export type ActivityCategory =
  | 'vocabulary'
  | 'grammar'
  | 'listening'
  | 'reading'
  | 'full'
  | 'bank'
  | 'exam'
  | 'mistakes';

export interface ClassifiedActivity {
  key: string;
  category: ActivityCategory;
}

export interface StudentRewardsSummary {
  totalXp: number;
  rank: ExplorerRank;
  nextRank: ExplorerRank | null;
  xpIntoRank: number;
  xpForNextRank: number;
  rankProgressPercent: number;
  totalEarnedStars: number;
  completedSessionsCount: number;
  totalPracticeDaysCount: number;
  totalCorrectAnswersCount: number;
  distinctActivitiesCount: number;
  completedSkillModesCount: number;
  weekDaysStatus: WeekDayStatus[];
  weeklyDaysPracticed: number;
  weeklyTargetDays: number;
  weeklyQuestions: number;
  badges: PassportBadge[];
  earnedBadgesCount: number;
  totalBadgesCount: number;
  earnedBadgeTiersCount: number;
  totalBadgeTiersCount: number;
  weeklyMissions: WeeklyMission[];
  sessionCoins: number;
  badgeCoins: number;
  missionCoins: number;
  totalEarnedCoins: number;
}

export interface FamilyGoalProgress {
  current: number;
  target: number;
  percent: number;
  reached: boolean;
}

export interface FamilyRewardMetricMeta {
  id: FamilyRewardMetric;
  label: string;
  shortUnit: string;
  defaultTarget: number;
  maxTarget: number;
  formatGoalText: (target: number) => string;
}

export const FAMILY_REWARD_METRICS: Record<FamilyRewardMetric, FamilyRewardMetricMeta> = {
  distinct_activities: {
    id: 'distinct_activities',
    label: 'Actividades distintas (Vocab, Gram, Listening, Reading...)',
    shortUnit: 'act.',
    defaultTarget: 6,
    maxTarget: 60,
    formatGoalText: (t) =>
      `completar ${t} ${t === 1 ? 'actividad distinta' : 'actividades distintas'}`,
  },
  xp: {
    id: 'xp',
    label: 'Puntos XP nuevos',
    shortUnit: 'XP',
    defaultTarget: 200,
    maxTarget: 2000,
    formatGoalText: (t) => `conseguir ${t} XP nuevos`,
  },
  days: {
    id: 'days',
    label: 'Días distintos de práctica',
    shortUnit: 'días',
    defaultTarget: 4,
    maxTarget: 30,
    formatGoalText: (t) => `practicar ${t} ${t === 1 ? 'día distinto' : 'días distintos'}`,
  },
  correct_answers: {
    id: 'correct_answers',
    label: 'Preguntas acertadas',
    shortUnit: 'aciertos',
    defaultTarget: 40,
    maxTarget: 500,
    formatGoalText: (t) => `acertar ${t} ${t === 1 ? 'pregunta' : 'preguntas'}`,
  },
  stars: {
    id: 'stars',
    label: 'Estrellas nuevas (★)',
    shortUnit: '★',
    defaultTarget: 10,
    maxTarget: 60,
    formatGoalText: (t) => `conseguir ${t} ★ nuevas`,
  },
  sessions: {
    id: 'sessions',
    label: 'Rondas completadas (cualquier actividad)',
    shortUnit: 'rondas',
    defaultTarget: 5,
    maxTarget: 50,
    formatGoalText: (t) =>
      `completar ${t} ${t === 1 ? 'ronda de práctica' : 'rondas de práctica'}`,
  },
};

export const FAMILY_REWARD_METRIC_OPTIONS: readonly FamilyRewardMetricMeta[] = [
  FAMILY_REWARD_METRICS.distinct_activities,
  FAMILY_REWARD_METRICS.xp,
  FAMILY_REWARD_METRICS.days,
  FAMILY_REWARD_METRICS.correct_answers,
  FAMILY_REWARD_METRICS.stars,
  FAMILY_REWARD_METRICS.sessions,
];

export const EXPLORER_RANKS: readonly ExplorerRank[] = [
  { level: 1, title: 'Starter Explorer', emoji: '🌱', minXp: 0 },
  { level: 2, title: 'London Walker', emoji: '🚌', minXp: 200 },
  { level: 3, title: 'Big Ben Scout', emoji: '🕰️', minXp: 550 },
  { level: 4, title: 'Thames Navigator', emoji: '⛵', minXp: 1100 },
  { level: 5, title: 'Tower Challenger', emoji: '🏰', minXp: 1900 },
  { level: 6, title: 'Royal Guard', emoji: '💂', minXp: 3000 },
  { level: 7, title: 'Oxford Scholar', emoji: '🎓', minXp: 4500 },
  { level: 8, title: 'Celtic Knight', emoji: '🛡️', minXp: 6500 },
  { level: 9, title: 'Crown Champion', emoji: '🏆', minXp: 9000 },
  { level: 10, title: 'English Legend', emoji: '👑', minXp: 12000 },
];

export const BADGE_TIER_COINS = [15, 35, 70, 120] as const;
const TIER_LABELS: readonly PassportBadge['tierLabel'][] = [
  'Sin sello',
  'Bronce',
  'Plata',
  'Oro',
  'Diamante',
];

const WEEK_LABELS: readonly WeekDayStatus['label'][] = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMondayStart(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - offset);
  return copy;
}

function getWeekRotationIndex(mondayKey: string): number {
  const parts = mondayKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0;
  const utcDays = Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86_400_000);
  return Math.abs(Math.floor(utcDays / 7));
}

export function classifyAttemptActivity(
  attempt: AttemptRecord,
  lookupExercise?: (id: string) => ExerciseItem | undefined,
): ClassifiedActivity {
  if (attempt.mode === 'exam') {
    return { key: `exam:${attempt.examId ?? attempt.id}`, category: 'exam' };
  }
  if (attempt.mode === 'mistake_review') {
    return {
      key: `mistakes:${toLocalDateKey(new Date(attempt.finishedAt))}`,
      category: 'mistakes',
    };
  }
  if (attempt.mode === 'bank_practice') {
    return { key: `bank:${attempt.unitId ?? 'bank'}`, category: 'bank' };
  }

  let category: ActivityCategory = 'full';
  if (attempt.answersDetail.length > 0) {
    const isListening = attempt.answersDetail.every((ans) => {
      const ex = lookupExercise?.(ans.exerciseId);
      return ex
        ? ex.type === 'listening_choice' || ex.type === 'listening_dictation'
        : ans.exerciseId.includes('-lc') || ans.exerciseId.includes('-ld');
    });

    const isReading = attempt.answersDetail.every((ans) => {
      const ex = lookupExercise?.(ans.exerciseId);
      return ex ? ex.type === 'reading_comprehension' : ans.exerciseId.includes('-rd');
    });

    const isVocabulary = attempt.answersDetail.every((ans) => {
      const ex = lookupExercise?.(ans.exerciseId);
      if (ex) {
        return (
          ex.type !== 'listening_choice' &&
          ex.type !== 'listening_dictation' &&
          ex.type !== 'reading_comprehension' &&
          (ex.skill === 'vocabulary' || ex.skill === 'expressions')
        );
      }
      return /-v\d|-m\d/.test(ans.exerciseId);
    });

    const isGrammar = attempt.answersDetail.every((ans) => {
      const ex = lookupExercise?.(ans.exerciseId);
      if (ex) {
        return (
          ex.type !== 'listening_choice' &&
          ex.type !== 'listening_dictation' &&
          ex.type !== 'reading_comprehension' &&
          (ex.skill === 'grammar' || ex.skill === 'irregular_verbs')
        );
      }
      return /-g\d/.test(ans.exerciseId);
    });

    if (isListening) category = 'listening';
    else if (isReading) category = 'reading';
    else if (isVocabulary) category = 'vocabulary';
    else if (isGrammar) category = 'grammar';
  }

  return {
    key: `${attempt.unitId ?? 'unit'}:${category}`,
    category,
  };
}

/**
 * Calculates Explorer XP for a completed attempt.
 * Perfect bonus scales by question count; 3rd+ same-day practice repeats are dampened.
 */
export function calculateAttemptXp(attempt: AttemptRecord, sameDayRepeatIndex = 0): number {
  if (attempt.status !== 'completed') return 0;

  const base = attempt.correctCount * 10;
  const completionBonus = attempt.mode === 'exam' && attempt.scorePercent >= 50 ? 25 : 10;
  const perfectBonus =
    attempt.scorePercent === 100 && attempt.totalQuestions >= 8
      ? 20
      : attempt.scorePercent === 100 && attempt.totalQuestions >= 5
        ? 15
        : attempt.scorePercent === 100 && attempt.totalQuestions >= 2
          ? 6
          : 0;
  const mistakeBonus = attempt.mode === 'mistake_review' ? attempt.correctCount * 15 : 0;

  const raw = base + completionBonus + perfectBonus + mistakeBonus;

  if (attempt.mode === 'practice' && sameDayRepeatIndex >= 2) {
    const dampened = Math.round(raw * 0.3);
    return attempt.correctCount > 0 ? Math.max(5, dampened) : dampened;
  }

  return raw;
}

/**
 * Calculates Shop Coins (🪙) earned from a completed attempt.
 */
export function calculateAttemptCoins(attempt: AttemptRecord, sameDayRepeatIndex = 0): number {
  if (attempt.status !== 'completed') return 0;

  const base = attempt.correctCount * 2;
  const completionBonus = attempt.mode === 'exam' && attempt.scorePercent >= 50 ? 12 : 4;
  const perfectBonus =
    attempt.scorePercent === 100 && attempt.totalQuestions >= 5
      ? 8
      : attempt.scorePercent === 100 && attempt.totalQuestions >= 2
        ? 3
        : 0;
  const mistakeBonus = attempt.mode === 'mistake_review' ? attempt.correctCount * 2 : 0;

  const raw = base + completionBonus + perfectBonus + mistakeBonus;

  if (attempt.mode === 'practice' && sameDayRepeatIndex >= 2) {
    const dampened = Math.round(raw * 0.25);
    return attempt.correctCount > 0 ? Math.max(2, dampened) : dampened;
  }

  return raw;
}

function buildTieredBadge(params: {
  id: string;
  title: string;
  description: string;
  emoji: string;
  tiers: readonly [number, number, number, number];
  value: number;
}): PassportBadge {
  const { id, title, description, emoji, tiers, value } = params;
  let tier: BadgeTier = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (value >= tiers[i]) {
      tier = (i + 1) as BadgeTier;
    }
  }
  const nextIndex = (tier < 4 ? tier : 3) as 0 | 1 | 2 | 3;
  const nextTarget = tiers[nextIndex];
  return {
    id,
    title,
    description,
    emoji,
    earned: tier >= 1,
    tier,
    tierLabel: TIER_LABELS[tier],
    tiers,
    rawValue: value,
    progressCurrent: Math.min(nextTarget, value),
    progressTarget: nextTarget,
    nextTierCoins: tier < 4 ? BADGE_TIER_COINS[nextIndex] : null,
  };
}

interface WeekAccumulator {
  days: Set<string>;
  correct: number;
  listeningCorrect: number;
  readingCorrect: number;
  distinctActivities: Set<string>;
  perfectLongSessions: number;
  mistakesCorrected: number;
}

function getOrCreateWeekAcc(map: Map<string, WeekAccumulator>, weekKey: string): WeekAccumulator {
  let acc = map.get(weekKey);
  if (!acc) {
    acc = {
      days: new Set<string>(),
      correct: 0,
      listeningCorrect: 0,
      readingCorrect: 0,
      distinctActivities: new Set<string>(),
      perfectLongSessions: 0,
      mistakesCorrected: 0,
    };
    map.set(weekKey, acc);
  }
  return acc;
}

function buildWeeklyMissions(weekKey: string, acc?: WeekAccumulator): WeeklyMission[] {
  const daysCount = acc?.days.size ?? 0;
  const correctCount = acc?.correct ?? 0;
  const listeningCount = acc?.listeningCorrect ?? 0;
  const readingCount = acc?.readingCorrect ?? 0;
  const activitiesCount = acc?.distinctActivities.size ?? 0;
  const challengeProgress = Math.max(
    acc && acc.perfectLongSessions >= 1 ? 3 : 0,
    acc?.mistakesCorrected ?? 0,
  );

  const slot = getWeekRotationIndex(weekKey) % 4;
  let rotatingMission: WeeklyMission;
  if (slot === 0) {
    rotatingMission = {
      id: 'weekly_listening',
      title: 'Oído Entrenado',
      description: 'Acierta 6 preguntas de Listening esta semana',
      emoji: '🎧',
      current: Math.min(6, listeningCount),
      target: 6,
      completed: listeningCount >= 6,
      rewardCoins: 35,
    };
  } else if (slot === 1) {
    rotatingMission = {
      id: 'weekly_reading',
      title: 'Club de Lectura',
      description: 'Acierta 6 preguntas de Reading esta semana',
      emoji: '📖',
      current: Math.min(6, readingCount),
      target: 6,
      completed: readingCount >= 6,
      rewardCoins: 35,
    };
  } else if (slot === 2) {
    rotatingMission = {
      id: 'weekly_variety',
      title: 'Explorador Variado',
      description: 'Completa 3 actividades distintas esta semana',
      emoji: '🧭',
      current: Math.min(3, activitiesCount),
      target: 3,
      completed: activitiesCount >= 3,
      rewardCoins: 35,
    };
  } else {
    rotatingMission = {
      id: 'weekly_precision',
      title: 'Precisión / Repaso',
      description: 'Corrige 3 errores o haz 1 sesión perfecta (≥ 5 preg.)',
      emoji: '🎯',
      current: Math.min(3, challengeProgress),
      target: 3,
      completed: challengeProgress >= 3,
      rewardCoins: 35,
    };
  }

  return [
    {
      id: 'weekly_days',
      title: 'Constancia Semanal',
      description: 'Practica 3 días distintos esta semana',
      emoji: '📅',
      current: Math.min(3, daysCount),
      target: 3,
      completed: daysCount >= 3,
      rewardCoins: 30,
    },
    {
      id: 'weekly_correct',
      title: 'Racha de Aciertos',
      description: 'Acierta 25 preguntas esta semana',
      emoji: '✅',
      current: Math.min(25, correctCount),
      target: 25,
      completed: correctCount >= 25,
      rewardCoins: 30,
    },
    rotatingMission,
  ];
}

export function computeStudentRewards(
  attempts: AttemptRecord[],
  options?: {
    now?: Date;
    lookupExercise?: (id: string) => ExerciseItem | undefined;
  },
): StudentRewardsSummary {
  const now = options?.now ?? new Date();
  const lookup = options?.lookupExercise;

  const completed = attempts
    .filter((a) => a.status === 'completed')
    .slice()
    .sort((a, b) => new Date(a.finishedAt).getTime() - new Date(b.finishedAt).getTime());

  const repeatCounter = new Map<string, number>();
  let totalXp = 0;
  let sessionCoins = 0;

  const bestStarsByUnit = new Map<string, number>();
  let examStarsSum = 0;

  const allPracticeDays = new Set<string>();
  const weekAccumulators = new Map<string, WeekAccumulator>();
  const currentMonday = getMondayStart(now);
  const currentMondayKey = toLocalDateKey(currentMonday);
  const todayKey = toLocalDateKey(now);

  let weeklyQuestions = 0;
  let totalCorrectAnswersCount = 0;
  let listeningCorrect = 0;
  let readingCorrect = 0;
  let irregularVerbCorrect = 0;
  let mistakesCorrected = 0;
  let perfectSessions = 0;
  let passedExams = 0;
  const distinctUnits = new Set<string>();
  const distinctActivityKeys = new Set<string>();
  const distinctSkillCategories = new Set<'vocabulary' | 'grammar' | 'listening' | 'reading'>();

  for (const attempt of completed) {
    const finishDate = new Date(attempt.finishedAt);
    const dayKey = toLocalDateKey(finishDate);
    allPracticeDays.add(dayKey);

    const repeatKey = `${dayKey}:${attempt.unitId ?? attempt.mode}`;
    const repeatIdx = repeatCounter.get(repeatKey) ?? 0;
    repeatCounter.set(repeatKey, repeatIdx + 1);

    totalXp += calculateAttemptXp(attempt, repeatIdx);
    sessionCoins += calculateAttemptCoins(attempt, repeatIdx);
    totalCorrectAnswersCount += attempt.correctCount;

    const classified = classifyAttemptActivity(attempt, lookup);
    distinctActivityKeys.add(classified.key);
    if (
      classified.category === 'vocabulary' ||
      classified.category === 'grammar' ||
      classified.category === 'listening' ||
      classified.category === 'reading'
    ) {
      distinctSkillCategories.add(classified.category);
    }

    if (attempt.mode === 'exam') {
      examStarsSum += attempt.stars;
      if (attempt.scorePercent >= 70) passedExams++;
    } else if (attempt.unitId && attempt.unitId !== 'mistakes') {
      const prevBest = bestStarsByUnit.get(attempt.unitId) ?? 0;
      if (attempt.stars > prevBest) {
        bestStarsByUnit.set(attempt.unitId, attempt.stars);
      }
      if (!attempt.unitId.startsWith('bank-')) {
        distinctUnits.add(attempt.unitId);
      }
    }

    if (attempt.scorePercent === 100 && attempt.totalQuestions >= 2) {
      perfectSessions++;
    }

    if (attempt.mode === 'mistake_review') {
      mistakesCorrected += attempt.correctCount;
    }

    const weekKey = toLocalDateKey(getMondayStart(finishDate));
    const weekAcc = getOrCreateWeekAcc(weekAccumulators, weekKey);
    weekAcc.days.add(dayKey);
    weekAcc.correct += attempt.correctCount;
    weekAcc.distinctActivities.add(classified.key);
    if (attempt.scorePercent === 100 && attempt.totalQuestions >= 5) {
      weekAcc.perfectLongSessions++;
    }
    if (attempt.mode === 'mistake_review') {
      weekAcc.mistakesCorrected += attempt.correctCount;
    }

    if (weekKey === currentMondayKey) {
      weeklyQuestions += attempt.totalQuestions;
    }

    for (const ans of attempt.answersDetail) {
      if (!ans.isCorrect) continue;
      const ex = lookup?.(ans.exerciseId);
      if (ex) {
        if (ex.type === 'listening_choice' || ex.type === 'listening_dictation') {
          listeningCorrect++;
          weekAcc.listeningCorrect++;
        }
        if (ex.type === 'reading_comprehension') {
          readingCorrect++;
          weekAcc.readingCorrect++;
        }
        if (ex.skill === 'irregular_verbs' || ans.unitId === 'bank-irregular-verbs') {
          irregularVerbCorrect++;
        }
      } else {
        if (ans.unitId === 'bank-irregular-verbs') {
          irregularVerbCorrect++;
        }
        if (ans.exerciseId.includes('-lc') || ans.exerciseId.includes('-ld')) {
          listeningCorrect++;
          weekAcc.listeningCorrect++;
        }
        if (ans.exerciseId.includes('-rd')) {
          readingCorrect++;
          weekAcc.readingCorrect++;
        }
      }
    }
  }

  let totalUnitStars = 0;
  for (const s of bestStarsByUnit.values()) totalUnitStars += s;
  const totalEarnedStars = totalUnitStars + examStarsSum;

  let rankIdx = 0;
  for (let i = EXPLORER_RANKS.length - 1; i >= 0; i--) {
    if (totalXp >= EXPLORER_RANKS[i].minXp) {
      rankIdx = i;
      break;
    }
  }
  const rank = EXPLORER_RANKS[rankIdx];
  const nextRank = rankIdx + 1 < EXPLORER_RANKS.length ? EXPLORER_RANKS[rankIdx + 1] : null;
  const xpIntoRank = totalXp - rank.minXp;
  const xpForNextRank = nextRank ? nextRank.minXp - rank.minXp : 0;
  const rankProgressPercent = nextRank
    ? Math.min(100, Math.round((xpIntoRank / xpForNextRank) * 100))
    : 100;

  const thisWeekAcc = weekAccumulators.get(currentMondayKey);
  const thisWeekDays = thisWeekAcc?.days ?? new Set<string>();
  const weekDaysStatus: WeekDayStatus[] = WEEK_LABELS.map((label, idx) => {
    const d = new Date(
      currentMonday.getFullYear(),
      currentMonday.getMonth(),
      currentMonday.getDate() + idx,
    );
    const dateKey = toLocalDateKey(d);
    return {
      label,
      dateKey,
      practiced: thisWeekDays.has(dateKey),
      isToday: dateKey === todayKey,
    };
  });

  const weeklyDaysPracticed = weekDaysStatus.filter((d) => d.practiced).length;
  const weeklyTargetDays = 3;

  let bestDaysInAnyWeek = 0;
  for (const acc of weekAccumulators.values()) {
    if (acc.days.size > bestDaysInAnyWeek) bestDaysInAnyWeek = acc.days.size;
  }

  const badges: PassportBadge[] = [
    buildTieredBadge({
      id: 'first_step',
      title: 'Explorador Activo',
      description: 'Completa rondas de práctica o exámenes.',
      emoji: '🌟',
      tiers: [1, 10, 25, 60],
      value: completed.length,
    }),
    buildTieredBadge({
      id: 'perfect_score',
      title: '100 % Perfecto',
      description: 'Completa sesiones sin ni un solo fallo.',
      emoji: '💯',
      tiers: [1, 5, 15, 30],
      value: perfectSessions,
    }),
    buildTieredBadge({
      id: 'listening_ear',
      title: 'Oído Fino',
      description: 'Acierta preguntas de Listening.',
      emoji: '🎧',
      tiers: [10, 35, 80, 150],
      value: listeningCorrect,
    }),
    buildTieredBadge({
      id: 'bookworm',
      title: 'Lector Curioso',
      description: 'Acierta preguntas de Reading.',
      emoji: '📖',
      tiers: [10, 35, 80, 150],
      value: readingCorrect,
    }),
    buildTieredBadge({
      id: 'mistake_hunter',
      title: 'Cazador de Errores',
      description: 'Corrige fallos en Repasar Errores.',
      emoji: '🛠️',
      tiers: [3, 15, 40, 80],
      value: mistakesCorrected,
    }),
    buildTieredBadge({
      id: 'verb_master',
      title: 'Maestro de Verbos',
      description: 'Acierta verbos irregulares.',
      emoji: '⚡',
      tiers: [15, 40, 90, 180],
      value: irregularVerbCorrect,
    }),
    buildTieredBadge({
      id: 'weekly_champ',
      title: 'Constancia',
      description: 'Días distintos practicados (o racha semanal de 3+ días).',
      emoji: '📅',
      tiers: [3, 10, 25, 50],
      value: Math.max(allPracticeDays.size, bestDaysInAnyWeek >= 3 ? 3 : 0),
    }),
    buildTieredBadge({
      id: 'exam_hero',
      title: 'Héroe de Examen',
      description: 'Aprueba exámenes asignados con al menos 70 %.',
      emoji: '🏆',
      tiers: [1, 3, 8, 15],
      value: passedExams,
    }),
    buildTieredBadge({
      id: 'star_collector',
      title: 'Cazador de Estrellas',
      description: 'Consigue estrellas (★) en unidades y exámenes.',
      emoji: '⭐',
      tiers: [15, 40, 80, 130],
      value: totalEarnedStars,
    }),
    buildTieredBadge({
      id: 'multi_explorer',
      title: 'Explorador Completo',
      description: 'Practica unidades distintas del currículo.',
      emoji: '🗺️',
      tiers: [5, 12, 24, 38],
      value: distinctUnits.size,
    }),
    buildTieredBadge({
      id: 'all_rounder',
      title: 'Todo Terreno',
      description: 'Acumula actividades distintas (Vocab, Gram, Listening, Reading...).',
      emoji: '🌈',
      tiers: [4, 15, 35, 70],
      value: Math.max(
        distinctActivityKeys.size,
        distinctSkillCategories.size >= 4 ? 4 : distinctSkillCategories.size,
      ),
    }),
  ];

  let badgeCoins = 0;
  let earnedBadgeTiersCount = 0;
  for (const b of badges) {
    earnedBadgeTiersCount += b.tier;
    for (let i = 0; i < b.tier; i++) {
      badgeCoins += BADGE_TIER_COINS[i];
    }
  }

  let missionCoins = 0;
  for (const [wKey, acc] of weekAccumulators.entries()) {
    const missions = buildWeeklyMissions(wKey, acc);
    for (const m of missions) {
      if (m.completed) missionCoins += m.rewardCoins;
    }
  }

  const weeklyMissions = buildWeeklyMissions(currentMondayKey, thisWeekAcc);
  const totalEarnedCoins = sessionCoins + badgeCoins + missionCoins;

  return {
    totalXp,
    rank,
    nextRank,
    xpIntoRank,
    xpForNextRank,
    rankProgressPercent,
    totalEarnedStars,
    completedSessionsCount: completed.length,
    totalPracticeDaysCount: allPracticeDays.size,
    totalCorrectAnswersCount,
    distinctActivitiesCount: distinctActivityKeys.size,
    completedSkillModesCount: distinctSkillCategories.size,
    weekDaysStatus,
    weeklyDaysPracticed,
    weeklyTargetDays,
    weeklyQuestions,
    badges,
    earnedBadgesCount: badges.filter((b) => b.earned).length,
    totalBadgesCount: badges.length,
    earnedBadgeTiersCount,
    totalBadgeTiersCount: badges.length * 4,
    weeklyMissions,
    sessionCoins,
    badgeCoins,
    missionCoins,
    totalEarnedCoins,
  };
}

export function getMetricCurrentValue(
  metric: FamilyRewardMetric,
  rewards: StudentRewardsSummary,
): number {
  switch (metric) {
    case 'stars':
      return rewards.totalEarnedStars;
    case 'sessions':
      return rewards.completedSessionsCount;
    case 'xp':
      return rewards.totalXp;
    case 'days':
      return rewards.totalPracticeDaysCount;
    case 'correct_answers':
      return rewards.totalCorrectAnswersCount;
    case 'distinct_activities':
      return rewards.distinctActivitiesCount;
  }
}

export function computeFamilyGoalProgress(
  goal: FamilyRewardGoal,
  rewards: StudentRewardsSummary,
): FamilyGoalProgress {
  const metricTotal = getMetricCurrentValue(goal.metric, rewards);
  const current = Math.max(0, metricTotal - goal.baselineValue);
  const target = Math.max(1, goal.targetValue);
  const percent = Math.min(100, Math.round((current / target) * 100));
  return {
    current,
    target,
    percent,
    reached: current >= target,
  };
}
