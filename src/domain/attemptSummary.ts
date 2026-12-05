import { getCourse, getExerciseById, getUnitById } from '../data/curriculum';
import type {
  AttemptMode,
  AttemptRecord,
  CourseId,
  CustomExam,
  ExerciseItem,
  LearningUnit,
} from './types';

export interface AttemptSummary {
  modeLabel: string;
  title: string;
  courseLabel: string | null;
  courseIds: CourseId[];
  termLabel: string | null;
  blockLabel: string | null;
  unitLabels: string[];
  activityLabel: string | null;
}

const MODE_LABELS: Record<AttemptMode, string> = {
  exam: 'Examen',
  mistake_review: 'Repaso errores',
  bank_practice: 'Banco',
  practice: 'Práctica SA',
};

const BANK_LABELS: Record<string, string> = {
  'bank-irregular-verbs': 'Verbos irregulares',
  'bank-expressions': 'Expresiones útiles',
};

const SKILL_FOCUS_LABELS: Record<CustomExam['skillFocus'], string> = {
  vocabulary: 'Vocabulario',
  grammar: 'Gramática',
  mixed: 'Mixto',
};

const COURSE_ORDER: Record<CourseId, number> = {
  '3p': 3,
  '4p': 4,
  '5p': 5,
  '6p': 6,
};

function joinSpanishList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} y ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

function classifyExerciseActivity(
  ex: ExerciseItem,
): 'listening' | 'reading' | 'vocabulary' | 'grammar' {
  if (ex.type === 'listening_choice' || ex.type === 'listening_dictation') return 'listening';
  if (ex.type === 'reading_comprehension') return 'reading';
  if (ex.skill === 'vocabulary' || ex.skill === 'expressions') return 'vocabulary';
  return 'grammar';
}

function inferActivityLabel(attempt: AttemptRecord, exam?: CustomExam): string | null {
  if (exam) {
    return SKILL_FOCUS_LABELS[exam.skillFocus];
  }
  if (attempt.mode === 'bank_practice') {
    if (attempt.unitId === 'bank-irregular-verbs') return 'Verbos irregulares';
    if (attempt.unitId === 'bank-expressions') return 'Expresiones útiles';
    return null;
  }

  const categories = new Set<'listening' | 'reading' | 'vocabulary' | 'grammar'>();
  for (const ans of attempt.answersDetail) {
    const ex = getExerciseById(ans.exerciseId);
    if (ex) {
      categories.add(classifyExerciseActivity(ex));
    }
  }

  if (categories.size === 0) return null;
  if (categories.size === 1) {
    const only = [...categories][0];
    if (only === 'listening') return 'Listening';
    if (only === 'reading') return 'Reading';
    if (only === 'vocabulary') return 'Vocabulario';
    return 'Gramática';
  }
  return 'Completo (Mixto)';
}

function collectCandidateUnitIds(attempt: AttemptRecord, exam?: CustomExam): string[] {
  const seen = new Set<string>();
  const addId = (id?: string | null) => {
    if (id && id !== 'mistakes') {
      seen.add(id);
    }
  };

  if (attempt.mode === 'exam' && exam && exam.unitIds.length > 0) {
    for (const id of exam.unitIds) addId(id);
  } else if (attempt.mode === 'practice' || attempt.mode === 'bank_practice') {
    addId(attempt.unitId);
  }

  if (seen.size === 0 || attempt.mode === 'mistake_review') {
    for (const ans of attempt.answersDetail) {
      addId(ans.unitId);
    }
  }

  return [...seen];
}

export function describeAttempt(
  attempt: AttemptRecord,
  examsById?: Record<string, CustomExam>,
): AttemptSummary {
  const exam = attempt.examId ? examsById?.[attempt.examId] : undefined;
  const candidateIds = collectCandidateUnitIds(attempt, exam);

  const units: LearningUnit[] = [];
  const bankLabels: string[] = [];

  for (const id of candidateIds) {
    const unit = getUnitById(id);
    if (unit) {
      units.push(unit);
    } else if (BANK_LABELS[id] && !bankLabels.includes(BANK_LABELS[id])) {
      bankLabels.push(BANK_LABELS[id]);
    }
  }

  units.sort((a, b) => {
    const courseDiff = COURSE_ORDER[a.courseId] - COURSE_ORDER[b.courseId];
    return courseDiff !== 0 ? courseDiff : a.schoolOrder - b.schoolOrder;
  });

  const courseIds = [...new Set(units.map((u) => u.courseId))];
  if (courseIds.length === 0 && exam) {
    courseIds.push(exam.courseId);
  }

  const courseLabel =
    courseIds.length > 0
      ? joinSpanishList(courseIds.map((id) => getCourse(id).label))
      : bankLabels.length > 0
        ? 'Banco común'
        : null;

  const termNumbers = [...new Set(units.map((u) => u.termNumber))].sort((a, b) => a - b);
  const termLabel =
    termNumbers.length > 0 ? joinSpanishList(termNumbers.map((n) => `${n}º Trimestre`)) : null;

  const blocks = [...new Set(units.map((u) => u.schoolOrder))].sort((a, b) => a - b);
  const blockLabel =
    blocks.length === 1
      ? `Bloque #${blocks[0]}`
      : blocks.length > 1
        ? `Bloques ${blocks.map((b) => `#${b}`).join(', ')}`
        : null;

  const unitLabels = [
    ...units.map((u) => `${u.code} · ${u.title}`),
    ...bankLabels.map((b) => `Banco: ${b}`),
  ];

  let title: string;
  if (attempt.mode === 'exam') {
    title = exam?.title ?? (unitLabels.length > 0 ? unitLabels.join(' + ') : 'Examen asignado');
  } else if (attempt.mode === 'mistake_review') {
    title = 'Repaso de errores pendientes';
  } else if (attempt.mode === 'bank_practice') {
    title =
      bankLabels.length > 0
        ? `Banco: ${bankLabels[0]}`
        : 'Práctica en banco de recursos';
  } else if (units.length === 1) {
    title = `${units[0].code} · ${units[0].title}`;
  } else if (units.length > 1) {
    title = unitLabels.join(' + ');
  } else {
    title = 'Práctica libre';
  }

  return {
    modeLabel: MODE_LABELS[attempt.mode],
    title,
    courseLabel,
    courseIds,
    termLabel,
    blockLabel,
    unitLabels,
    activityLabel: inferActivityLabel(attempt, exam),
  };
}

export function formatDurationEs(durationSeconds: number): string {
  const safe = Math.max(0, Math.round(durationSeconds));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem === 0 ? `${mins}m` : `${mins}m ${rem}s`;
}
