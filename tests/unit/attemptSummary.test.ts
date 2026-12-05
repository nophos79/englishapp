import { describe, expect, it } from 'vitest';
import { getUnitById } from '../../src/data/curriculum';
import { describeAttempt, formatDurationEs } from '../../src/domain/attemptSummary';
import type { AttemptRecord, CustomExam } from '../../src/domain/types';

function makeAttempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
  return {
    id: 'att-1',
    familyId: 'fam-1',
    studentId: 'stu-1',
    mode: 'practice',
    unitId: '3p-sa1-animals',
    status: 'completed',
    totalQuestions: 2,
    correctCount: 2,
    scorePercent: 100,
    stars: 3,
    startedAt: '2026-12-05T08:00:00.000Z',
    finishedAt: '2026-12-05T08:02:00.000Z',
    durationSeconds: 120,
    answersDetail: [],
    ...overrides,
  };
}

describe('attemptSummary', () => {
  it('describes a single-unit SA practice with course, term, block, unit and inferred focus', () => {
    const unit = getUnitById('3p-sa1-animals')!;
    const vocabEx = unit.exercises.find((e) => e.skill === 'vocabulary' && e.type === 'multiple_choice')!;

    const summary = describeAttempt(
      makeAttempt({
        unitId: '3p-sa1-animals',
        answersDetail: [
          {
            exerciseId: vocabEx.id,
            unitId: unit.id,
            submittedAnswer: vocabEx.acceptedAnswers[0],
            expectedAnswers: vocabEx.acceptedAnswers,
            isCorrect: true,
          },
        ],
      }),
    );

    expect(summary.modeLabel).toBe('Práctica SA');
    expect(summary.title).toBe('SA 1 · ANIMALS');
    expect(summary.courseLabel).toBe('3º de Primaria');
    expect(summary.courseIds).toEqual(['3p']);
    expect(summary.termLabel).toBe('1º Trimestre');
    expect(summary.blockLabel).toBe('Bloque #2');
    expect(summary.unitLabels).toEqual(['SA 1 · ANIMALS']);
    expect(summary.activityLabel).toBe('Vocabulario');
  });

  it('infers Listening, Reading, and Completo (Mixto) focus accurately', () => {
    const unit = getUnitById('5p-sa1-school')!;
    const listeningEx = unit.exercises.find((e) => e.type === 'listening_choice')!;
    const readingEx = unit.exercises.find((e) => e.type === 'reading_comprehension')!;

    const listeningOnly = describeAttempt(
      makeAttempt({
        unitId: unit.id,
        answersDetail: [
          {
            exerciseId: listeningEx.id,
            unitId: unit.id,
            submittedAnswer: listeningEx.acceptedAnswers[0],
            expectedAnswers: listeningEx.acceptedAnswers,
            isCorrect: true,
          },
        ],
      }),
    );
    expect(listeningOnly.activityLabel).toBe('Listening');
    expect(listeningOnly.courseLabel).toBe('5º de Primaria');

    const mixed = describeAttempt(
      makeAttempt({
        unitId: unit.id,
        answersDetail: [
          {
            exerciseId: listeningEx.id,
            unitId: unit.id,
            submittedAnswer: listeningEx.acceptedAnswers[0],
            expectedAnswers: listeningEx.acceptedAnswers,
            isCorrect: true,
          },
          {
            exerciseId: readingEx.id,
            unitId: unit.id,
            submittedAnswer: readingEx.acceptedAnswers[0],
            expectedAnswers: readingEx.acceptedAnswers,
            isCorrect: true,
          },
        ],
      }),
    );
    expect(mixed.activityLabel).toBe('Completo (Mixto)');
  });

  it('describes a custom exam across multiple units and blocks', () => {
    const exam: CustomExam = {
      id: 'exam-1',
      familyId: 'fam-1',
      studentId: 'stu-1',
      title: 'Control Tema 1 y 2',
      courseId: '4p',
      unitIds: ['4p-starter', '4p-sa1-community'],
      skillFocus: 'grammar',
      exerciseIds: [],
      status: 'completed',
      createdAt: '2026-12-05T07:00:00.000Z',
    };

    const summary = describeAttempt(
      makeAttempt({
        mode: 'exam',
        unitId: null,
        examId: 'exam-1',
      }),
      { 'exam-1': exam },
    );

    expect(summary.modeLabel).toBe('Examen');
    expect(summary.title).toBe('Control Tema 1 y 2');
    expect(summary.courseLabel).toBe('4º de Primaria');
    expect(summary.termLabel).toBe('1º Trimestre');
    expect(summary.blockLabel).toBe('Bloques #1, #2');
    expect(summary.unitLabels).toHaveLength(2);
    expect(summary.activityLabel).toBe('Gramática');
  });

  it('describes bank practices and mistake reviews', () => {
    const bankSummary = describeAttempt(
      makeAttempt({
        mode: 'bank_practice',
        unitId: 'bank-irregular-verbs',
      }),
    );
    expect(bankSummary.title).toBe('Banco: Verbos irregulares');
    expect(bankSummary.courseLabel).toBe('Banco común');
    expect(bankSummary.activityLabel).toBe('Verbos irregulares');

    const unit3 = getUnitById('3p-sa1-animals')!;
    const unit5 = getUnitById('5p-sa1-school')!;
    const mistakeSummary = describeAttempt(
      makeAttempt({
        mode: 'mistake_review',
        unitId: 'mistakes',
        answersDetail: [
          {
            exerciseId: unit3.exercises[0].id,
            unitId: unit3.id,
            submittedAnswer: 'x',
            expectedAnswers: ['y'],
            isCorrect: true,
          },
          {
            exerciseId: unit5.exercises[0].id,
            unitId: unit5.id,
            submittedAnswer: 'x',
            expectedAnswers: ['y'],
            isCorrect: false,
          },
        ],
      }),
    );
    expect(mistakeSummary.modeLabel).toBe('Repaso errores');
    expect(mistakeSummary.courseIds).toEqual(['3p', '5p']);
    expect(mistakeSummary.courseLabel).toBe('3º de Primaria y 5º de Primaria');
    expect(mistakeSummary.unitLabels).toEqual(['SA 1 · ANIMALS', 'SA 1 · SCHOOL']);
  });

  it('formats durations cleanly', () => {
    expect(formatDurationEs(45)).toBe('45s');
    expect(formatDurationEs(60)).toBe('1m');
    expect(formatDurationEs(135)).toBe('2m 15s');
  });
});
