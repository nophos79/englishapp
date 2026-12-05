import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  BookCheck,
  CheckCircle2,
  ClipboardList,
  Gift,
  History,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { AVATARS, getAvatar } from '../../components/ui/Avatars';
import { useApp } from '../../context/AppContext';
import {
  COURSES,
  getAllExercises,
  getCourse,
  getExerciseById,
  getOrderedUnitsForCourse,
  getUnitById,
} from '../../data/curriculum';
import { describeAttempt, formatDurationEs } from '../../domain/attemptSummary';
import { generateExamExercises } from '../../domain/examGenerator';
import {
  computeFamilyGoalProgress,
  computeStudentRewards,
  FAMILY_REWARD_METRIC_OPTIONS,
  FAMILY_REWARD_METRICS,
  getMetricCurrentValue,
} from '../../domain/rewardsEngine';
import type {
  AttemptRecord,
  CourseId,
  CustomExam,
  FamilyRewardGoal,
  FamilyRewardMetric,
  SkillFocus,
} from '../../domain/types';
import { formatAuthError, getAuthRedirectUrl } from '../../services/authHelpers';
import { familyRepository } from '../../services/familyRepository';
import { supabase } from '../../services/supabaseClient';

type ParentTab = 'students' | 'units' | 'exams' | 'rewards' | 'history' | 'account';

const REWARD_PRESETS = [
  'Elegir la película del viernes',
  'Elegir la cena del sábado',
  '30 min extra de juego',
  'Hacer un postre juntos',
] as const;

export function ParentDashboardPage() {
  const { students, refreshAll, signOutFamily, localMode, user } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ParentTab>('units');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id ?? '');
  const [managingCourseId, setManagingCourseId] = useState<CourseId>(students[0]?.courseId ?? '5p');
  const [unitAccess, setUnitAccess] = useState<Record<string, boolean>>({});
  const [exams, setExams] = useState<CustomExam[]>([]);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [familyRewards, setFamilyRewards] = useState<FamilyRewardGoal[]>([]);
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(null);
  const [historyModeFilter, setHistoryModeFilter] = useState<'all' | 'practice' | 'exam' | 'other'>('all');
  const [historyCourseFilter, setHistoryCourseFilter] = useState<'all' | CourseId>('all');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Add student form
  const [newNickname, setNewNickname] = useState('');
  const [newAvatar, setNewAvatar] = useState<string>(AVATARS[1].id);
  const [newCourse, setNewCourse] = useState<CourseId>('3p');

  // Exam generator form
  const [examTitle, setExamTitle] = useState('');
  const [selectedExamUnits, setSelectedExamUnits] = useState<string[]>([]);
  const [skillFocus, setSkillFocus] = useState<SkillFocus>('mixed');
  const [questionCount, setQuestionCount] = useState(10);

  // Family reward goal form
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardMetric, setRewardMetric] = useState<FamilyRewardMetric>('distinct_activities');
  const [rewardTarget, setRewardTarget] = useState(
    FAMILY_REWARD_METRICS.distinct_activities.defaultTarget,
  );

  // Account security forms (password + parental PIN)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [sendingPasswordEmail, setSendingPasswordEmail] = useState(false);

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinSaving, setPinSaving] = useState(false);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? students[0] ?? null,
    [students, selectedStudentId],
  );

  useEffect(() => {
    if (!selectedStudent && students[0]) {
      setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudent]);

  useEffect(() => {
    if (!selectedStudent) return;
    setManagingCourseId(selectedStudent.courseId);
    let active = true;
    async function loadStudentData() {
      await familyRepository.refreshFromRemote();
      const [access, examList, attemptList, rewardList] = await Promise.all([
        familyRepository.getUnitAccess(selectedStudent!.id),
        familyRepository.listExams(selectedStudent!.id),
        familyRepository.listAttempts(selectedStudent!.id),
        familyRepository.listFamilyRewards(selectedStudent!.id),
      ]);
      if (!active) return;
      setUnitAccess(access);
      setExams(examList);
      setAttempts(attemptList);
      setFamilyRewards(rewardList);
      setSelectedExamUnits([]);
    }
    void loadStudentData();
    return () => {
      active = false;
    };
  }, [selectedStudent, tab]);

  useEffect(() => {
    setHistoryModeFilter('all');
    setHistoryCourseFilter('all');
    setExpandedAttemptId(null);
  }, [selectedStudentId]);

  const studentRewards = useMemo(
    () => computeStudentRewards(attempts, { lookupExercise: getExerciseById }),
    [attempts],
  );

  const examsById = useMemo(
    () => Object.fromEntries(exams.map((ex) => [ex.id, ex])) as Record<string, CustomExam>,
    [exams],
  );

  const enrichedAttempts = useMemo(
    () => attempts.map((attempt) => ({ attempt, summary: describeAttempt(attempt, examsById) })),
    [attempts, examsById],
  );

  const availableHistoryCourses = useMemo(() => {
    const ids = new Set<CourseId>();
    for (const item of enrichedAttempts) {
      for (const cid of item.summary.courseIds) ids.add(cid);
    }
    return COURSES.filter((c) => ids.has(c.id));
  }, [enrichedAttempts]);

  const filteredAttempts = useMemo(
    () =>
      enrichedAttempts.filter(({ attempt, summary }) => {
        if (historyModeFilter === 'practice' && attempt.mode !== 'practice') return false;
        if (historyModeFilter === 'exam' && attempt.mode !== 'exam') return false;
        if (
          historyModeFilter === 'other' &&
          attempt.mode !== 'mistake_review' &&
          attempt.mode !== 'bank_practice'
        ) {
          return false;
        }
        if (historyCourseFilter !== 'all' && !summary.courseIds.includes(historyCourseFilter)) {
          return false;
        }
        return true;
      }),
    [enrichedAttempts, historyModeFilter, historyCourseFilter],
  );

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const courseUnits = selectedStudent ? getOrderedUnitsForCourse(managingCourseId) : [];
  const allExercises = useMemo(() => getAllExercises(), []);

  const handleToggleUnit = async (unitId: string) => {
    if (!selectedStudent) return;
    const next = !unitAccess[unitId];
    setUnitAccess((prev) => ({ ...prev, [unitId]: next }));
    await familyRepository.setUnitAccess(selectedStudent.id, { [unitId]: next });
  };

  const handleEnableUpTo = async (schoolOrder: number) => {
    if (!selectedStudent) return;
    const updates: Record<string, boolean> = {};
    for (const u of courseUnits) {
      updates[u.id] = u.schoolOrder <= schoolOrder;
    }
    setUnitAccess((prev) => ({ ...prev, ...updates }));
    await familyRepository.setUnitAccess(selectedStudent.id, updates);
    showToast(
      `Unidades de ${getCourse(managingCourseId).label} activadas hasta el bloque ${schoolOrder}.`,
    );
  };

  const handleSetWholeCourse = async (enabled: boolean) => {
    if (!selectedStudent) return;
    const updates: Record<string, boolean> = {};
    for (const u of courseUnits) {
      updates[u.id] = enabled;
    }
    setUnitAccess((prev) => ({ ...prev, ...updates }));
    await familyRepository.setUnitAccess(selectedStudent.id, updates);
    showToast(
      enabled
        ? `Todo ${getCourse(managingCourseId).label} activado para repaso.`
        : `Todo ${getCourse(managingCourseId).label} bloqueado.`,
    );
  };

  const handleAddStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!newNickname.trim()) return;
    const created = await familyRepository.createStudent({
      nickname: newNickname,
      avatarId: newAvatar,
      courseId: newCourse,
    });
    const units = getOrderedUnitsForCourse(newCourse);
    const defaults: Record<string, boolean> = {};
    units.forEach((u, i) => {
      defaults[u.id] = i < 2;
    });
    await familyRepository.setUnitAccess(created.id, defaults);
    setNewNickname('');
    await refreshAll();
    setSelectedStudentId(created.id);
    showToast(`Perfil de ${created.nickname} creado.`);
  };

  const handleResetProgress = async (studentId: string, nickname: string) => {
    const pin = window.prompt(`Introduce tu PIN parental para reiniciar TODO el progreso de ${nickname}:`);
    if (!pin) return;
    try {
      await familyRepository.resetStudentProgress(studentId, pin);
      setAttempts([]);
      setExams([]);
      setFamilyRewards([]);
      showToast(`Progreso de ${nickname} reiniciado.`);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'PIN incorrecto.');
    }
  };

  const handleDeleteStudent = async (studentId: string, nickname: string) => {
    if (students.length <= 1) {
      window.alert('Debe existir al menos un perfil de alumno.');
      return;
    }
    const pin = window.prompt(`Introduce tu PIN parental para ELIMINAR el perfil de ${nickname}:`);
    if (!pin) return;
    try {
      await familyRepository.deleteStudent(studentId, pin);
      await refreshAll();
      showToast(`Perfil de ${nickname} eliminado.`);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'PIN incorrecto.');
    }
  };

  const handleCreateRewardGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !rewardTitle.trim()) return;
    const baselineValue = getMetricCurrentValue(rewardMetric, studentRewards);

    await familyRepository.createFamilyReward({
      studentId: selectedStudent.id,
      title: rewardTitle.trim(),
      metric: rewardMetric,
      targetValue: rewardTarget,
      baselineValue,
    });
    const updated = await familyRepository.listFamilyRewards(selectedStudent.id);
    setFamilyRewards(updated);
    setRewardTitle('');
    showToast(`Premio familiar creado para ${selectedStudent.nickname}.`);
  };

  const handleRedeemReward = async (rewardId: string) => {
    if (!selectedStudent) return;
    await familyRepository.redeemFamilyReward(rewardId);
    const updated = await familyRepository.listFamilyRewards(selectedStudent.id);
    setFamilyRewards(updated);
    showToast('¡Premio marcado como entregado!');
  };

  const handleDeleteReward = async (rewardId: string) => {
    if (!selectedStudent) return;
    await familyRepository.deleteFamilyReward(rewardId);
    const updated = await familyRepository.listFamilyRewards(selectedStudent.id);
    setFamilyRewards(updated);
    showToast('Meta familiar eliminada.');
  };

  const toggleExamUnit = (unitId: string) => {
    setSelectedExamUnits((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId],
    );
  };

  const toggleExamTerm = (termUnitIds: string[]) => {
    setSelectedExamUnits((prev) => {
      const allSelected =
        termUnitIds.length > 0 && termUnitIds.every((id) => prev.includes(id));
      if (allSelected) {
        return prev.filter((id) => !termUnitIds.includes(id));
      }
      const next = new Set(prev);
      for (const id of termUnitIds) next.add(id);
      return [...next];
    });
  };

  const handleGenerateExam = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || selectedExamUnits.length === 0) return;

    const generated = generateExamExercises({
      courseId: managingCourseId,
      unitIds: selectedExamUnits,
      skillFocus,
      questionCount,
      pool: allExercises,
    });

    if (generated.exerciseIds.length === 0) {
      showToast('No hay ejercicios para esa combinación de unidades y enfoque. Prueba con "Mixto".');
      return;
    }

    const defaultTitle =
      examTitle.trim() ||
      `Examen ${getCourse(managingCourseId).label} (${selectedExamUnits.length} ${
        selectedExamUnits.length === 1 ? 'unidad' : 'unidades'
      })`;

    const created = await familyRepository.createExam({
      studentId: selectedStudent.id,
      title: defaultTitle,
      courseId: managingCourseId,
      unitIds: selectedExamUnits,
      skillFocus,
      exerciseIds: generated.exerciseIds,
    });

    setExams((prev) => [created, ...prev]);
    setExamTitle('');
    setSelectedExamUnits([]);
    showToast(
      generated.adjusted
        ? `Examen asignado con el máximo disponible (${generated.availableCount} preguntas).`
        : `Examen "${created.title}" asignado a ${selectedStudent.nickname} (${created.exerciseIds.length} preguntas).`,
    );
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !user?.email) return;
    setPasswordError(null);

    if (newPassword.length < 6) {
      setPasswordError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('Las contraseñas nuevas no coinciden.');
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError('La nueva contraseña debe ser distinta a la actual.');
      return;
    }

    setPasswordSaving(true);
    try {
      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (verifyErr) {
        setPasswordError('La contraseña actual no es correcta.');
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updateErr) throw updateErr;

      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Contraseña de la cuenta familiar actualizada correctamente.');
    } catch (err) {
      setPasswordError(formatAuthError(err, 'No se pudo actualizar la contraseña.'));
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleSendResetFromDashboard = async () => {
    if (!supabase || !user?.email) return;
    setPasswordError(null);
    setSendingPasswordEmail(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: getAuthRedirectUrl(),
      });
      if (error) throw error;
      showToast(`Enlace de recuperación enviado a ${user.email}. Revisa tu correo.`);
    } catch (err) {
      setPasswordError(formatAuthError(err, 'No se pudo enviar el enlace de recuperación.'));
    } finally {
      setSendingPasswordEmail(false);
    }
  };

  const handleChangePin = async (e: FormEvent) => {
    e.preventDefault();
    setPinError(null);

    if (!/^[0-9]{4,6}$/.test(newPin)) {
      setPinError('El nuevo PIN debe tener entre 4 y 6 dígitos.');
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinError('Los PIN nuevos no coinciden.');
      return;
    }

    setPinSaving(true);
    try {
      const valid = await familyRepository.verifyParentPin(currentPin);
      if (!valid) {
        setPinError('El PIN actual no es correcto.');
        return;
      }
      await familyRepository.setParentPin(newPin);
      setCurrentPin('');
      setNewPin('');
      setConfirmNewPin('');
      showToast('PIN parental actualizado correctamente.');
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'No se pudo actualizar el PIN.');
    } finally {
      setPinSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
              <Lock className="h-3 w-3" /> Zona Padres
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Panel de Control Familiar</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigate('/', { replace: true });
              }}
              className="touch-target rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Salir a Perfiles
            </button>
            {!localMode && (
              <button
                type="button"
                onClick={async () => {
                  await signOutFamily();
                  navigate('/');
                }}
                className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-sm font-bold text-white hover:bg-slate-900"
              >
                <LogOut className="h-4 w-4" /> Cerrar cuenta
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {feedbackMsg && (
          <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
            {feedbackMsg}
          </div>
        )}

        {/* Student Selector Bar */}
        {students.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3">
            <span className="px-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              Alumno seleccionado:
            </span>
            {students.map((st) => {
              const av = getAvatar(st.avatarId);
              const active = selectedStudent?.id === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStudentId(st.id)}
                  className={`touch-target inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                    active
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{av.emoji}</span>
                  <span>{st.nickname}</span>
                  <span className="text-xs opacity-80">({getCourse(st.courseId).label})</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { id: 'units', label: 'Ritmo escolar (SA)', icon: BookCheck },
            { id: 'exams', label: 'Crear Exámenes', icon: ClipboardList },
            { id: 'rewards', label: 'Premios', icon: Gift },
            { id: 'history', label: 'Historial y Notas', icon: History },
            { id: 'students', label: 'Alumnos', icon: Users },
            { id: 'account', label: 'Cuenta', icon: KeyRound },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as ParentTab)}
                className={`touch-target flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-bold transition ${
                  active
                    ? 'border-blue-600 bg-blue-700 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: UNIT ACCESS IN EXACT SCHOOL ORDER */}
        {tab === 'units' && selectedStudent && (
          <section className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Unidades activas para {selectedStudent.nickname}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Puedes activar unidades de su curso actual ({getCourse(selectedStudent.courseId).label}) o de otros
                    cursos para repaso.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSetWholeCourse(true)}
                    className="touch-target rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Activar todo {getCourse(managingCourseId).label}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetWholeCourse(false)}
                    className="touch-target rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Bloquear todo
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {COURSES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setManagingCourseId(c.id)}
                    className={`touch-target rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                      managingCourseId === c.id
                        ? 'border-blue-600 bg-blue-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {c.label} {c.id === selectedStudent.courseId ? '★' : ''}
                  </button>
                ))}
              </div>

              <div className="mt-5 space-y-6">
                {getCourse(managingCourseId).terms.map((term) => (
                  <div key={term.id}>
                    <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wider text-blue-800">
                      {term.number}º Trimestre · {term.label}
                    </h3>
                    <div className="space-y-2">
                      {term.units.map((unit) => {
                        const enabled = Boolean(unitAccess[unit.id]);
                        return (
                          <div
                            key={unit.id}
                            className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-lg bg-white px-2 py-0.5 text-xs font-bold text-slate-700 shadow-xs">
                                  #{unit.schoolOrder} · {unit.code}
                                </span>
                                <span className="font-bold text-slate-900">{unit.title}</span>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                {unit.grammarSummary.join(' · ')}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEnableUpTo(unit.schoolOrder)}
                                className="touch-target whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                Activar hasta aquí
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleUnit(unit.id)}
                                className={`touch-target w-24 whitespace-nowrap rounded-xl px-3 py-1.5 text-center text-xs font-bold transition ${
                                  enabled
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                    : 'bg-slate-300 text-slate-800 hover:bg-slate-400'
                                }`}
                              >
                                {enabled ? 'Activa' : 'Bloqueada'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: CUSTOM EXAM GENERATOR */}
        {tab === 'exams' && selectedStudent && (
          <section className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={handleGenerateExam} className="rounded-3xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                Generar examen para {selectedStudent.nickname}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Elige las unidades a evaluar. El alumno no podrá ver soluciones ni bancos de consulta durante el examen.
              </p>

              <div className="mt-4 space-y-4">
                <div>
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Curso del examen
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {COURSES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setManagingCourseId(c.id);
                          setSelectedExamUnits([]);
                        }}
                        className={`touch-target rounded-xl border px-2 py-1.5 text-xs font-extrabold transition ${
                          managingCourseId === c.id
                            ? 'border-blue-600 bg-blue-700 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="exam-title" className="mb-1 block text-sm font-semibold text-slate-700">
                    Título del examen (opcional)
                  </label>
                  <input
                    id="exam-title"
                    type="text"
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    placeholder="Ej. Repaso 1er Trimestre (SA 1 + SA 2)"
                    className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-700">
                      Unidades y bancos incluidos ({selectedExamUnits.length} seleccionados)
                    </span>
                    {selectedExamUnits.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedExamUnits([])}
                        className="text-xs font-bold text-slate-500 underline hover:text-slate-700"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                  <div className="max-h-96 space-y-4 overflow-y-auto rounded-2xl border border-slate-200 p-3">
                    {getCourse(managingCourseId).terms.map((term) => {
                      const termUnitIds = term.units.map((u) => u.id);
                      const allTermSelected =
                        termUnitIds.length > 0 &&
                        termUnitIds.every((id) => selectedExamUnits.includes(id));
                      return (
                        <div key={term.id} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-blue-800">
                              {term.number}º Trimestre · {term.label}
                            </h3>
                            <button
                              type="button"
                              onClick={() => toggleExamTerm(termUnitIds)}
                              className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-50"
                            >
                              {allTermSelected ? 'Quitar todo' : 'Todo el trimestre'}
                            </button>
                          </div>
                          {term.units.map((u) => {
                            const isEnabled = Boolean(unitAccess[u.id]);
                            return (
                              <label
                                key={u.id}
                                className="flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 hover:bg-slate-50"
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={selectedExamUnits.includes(u.id)}
                                    onChange={() => toggleExamUnit(u.id)}
                                    className="h-5 w-5 shrink-0 rounded border-slate-300 text-blue-700"
                                  />
                                  <span className="text-sm font-medium text-slate-800">
                                    <span className="mr-1.5 text-xs font-bold text-slate-500">
                                      #{u.schoolOrder}
                                    </span>
                                    <strong>{u.code}:</strong> {u.title}{' '}
                                    <span className="text-xs text-slate-500">
                                      ({u.exercises.length} ej.)
                                    </span>
                                  </span>
                                </div>
                                {isEnabled && (
                                  <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                    Activa
                                  </span>
                                )}
                              </label>
                            );
                          })}
                        </div>
                      );
                    })}

                    <div className="space-y-1 border-t border-slate-200 pt-3">
                      <h3 className="pb-1 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        Bancos de recursos
                      </h3>
                      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={selectedExamUnits.includes('bank-irregular-verbs')}
                          onChange={() => toggleExamUnit('bank-irregular-verbs')}
                          className="h-5 w-5 shrink-0 rounded border-slate-300 text-blue-700"
                        />
                        <span className="text-sm font-medium text-slate-800">
                          <strong>BANCO:</strong> Verbos Irregulares (Past Simple)
                        </span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={selectedExamUnits.includes('bank-expressions')}
                          onChange={() => toggleExamUnit('bank-expressions')}
                          className="h-5 w-5 shrink-0 rounded border-slate-300 text-blue-700"
                        />
                        <span className="text-sm font-medium text-slate-800">
                          <strong>BANCO:</strong> Expresiones Útiles
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="exam-focus" className="mb-1 block text-sm font-semibold text-slate-700">
                      Enfoque
                    </label>
                    <select
                      id="exam-focus"
                      value={skillFocus}
                      onChange={(e) => setSkillFocus(e.target.value as SkillFocus)}
                      className="touch-target w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="mixed">Mixto (Todo)</option>
                      <option value="vocabulary">Solo Vocabulario</option>
                      <option value="grammar">Solo Gramática / Verbos</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="exam-count" className="mb-1 block text-sm font-semibold text-slate-700">
                      Nº preguntas
                    </label>
                    <input
                      id="exam-count"
                      type="number"
                      min={3}
                      max={30}
                      value={questionCount}
                      onChange={(e) => setQuestionCount(Number(e.target.value))}
                      className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={selectedExamUnits.length === 0}
                  className="touch-target w-full rounded-2xl bg-blue-700 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-40"
                >
                  Generar y asignar examen
                </button>
              </div>
            </form>

            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <h3 className="text-lg font-extrabold text-slate-900">Exámenes asignados</h3>
              {exams.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">Todavía no has creado exámenes para este alumno.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {exams.map((ex) => {
                    const examUnitLabels = ex.unitIds
                      .map((id) => getUnitById(id)?.code)
                      .filter((code): code is string => Boolean(code));
                    const focusLabel =
                      ex.skillFocus === 'vocabulary'
                        ? 'Vocabulario'
                        : ex.skillFocus === 'grammar'
                          ? 'Gramática'
                          : 'Mixto';
                    return (
                      <div key={ex.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">{ex.title}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              ex.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ex.status === 'abandoned'
                                  ? 'bg-rose-100 text-rose-800'
                                  : ex.status === 'in_progress'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {ex.status === 'pending'
                              ? 'Pendiente'
                              : ex.status === 'in_progress'
                                ? 'En curso'
                                : ex.status === 'completed'
                                  ? 'Entregado'
                                  : 'Abandonado'}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                          <span className="rounded-md bg-white px-2 py-0.5 text-slate-700 ring-1 ring-slate-200">
                            {getCourse(ex.courseId).label}
                          </span>
                          {examUnitLabels.length > 0 && (
                            <span className="rounded-md bg-white px-2 py-0.5 text-slate-700 ring-1 ring-slate-200">
                              {examUnitLabels.join(', ')}
                            </span>
                          )}
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-blue-800">
                            {focusLabel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-600">
                          {ex.exerciseIds.length} preguntas · Creado el {new Date(ex.createdAt).toLocaleString('es-ES')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 3: IMMUTABLE ATTEMPT HISTORY */}
        {tab === 'history' && selectedStudent && (
          <section className="rounded-3xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-extrabold text-slate-900">
              Historial inmutable de {selectedStudent.nickname}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Todos los intentos de práctica, exámenes entregados y abandonos quedan registrados con su curso, bloque, unidad y respuestas.
            </p>

            {attempts.length === 0 ? (
              <p className="mt-6 rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                Aún no hay sesiones ni exámenes registrados para este alumno.
              </p>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'all', label: 'Todos' },
                      { id: 'practice', label: 'Prácticas SA' },
                      { id: 'exam', label: 'Exámenes' },
                      { id: 'other', label: 'Repaso / Banco' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setHistoryModeFilter(opt.id as 'all' | 'practice' | 'exam' | 'other')
                        }
                        className={`touch-target rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          historyModeFilter === opt.id
                            ? 'bg-blue-700 text-white shadow-xs'
                            : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {availableHistoryCourses.length > 0 && (
                      <select
                        aria-label="Filtrar por curso"
                        value={historyCourseFilter}
                        onChange={(e) => setHistoryCourseFilter(e.target.value as 'all' | CourseId)}
                        className="touch-target rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
                      >
                        <option value="all">Todos los cursos</option>
                        {availableHistoryCourses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    )}
                    <span className="text-xs font-semibold text-slate-500">
                      Mostrando {filteredAttempts.length} de {attempts.length}
                    </span>
                  </div>
                </div>

                {filteredAttempts.length === 0 ? (
                  <p className="mt-4 rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                    No hay registros que coincidan con el filtro seleccionado.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {filteredAttempts.map(({ attempt: att, summary }) => {
                      const isExpanded = expandedAttemptId === att.id;
                      return (
                        <div key={att.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                          <button
                            type="button"
                            onClick={() => setExpandedAttemptId(isExpanded ? null : att.id)}
                            className="flex w-full flex-wrap items-start justify-between gap-3 text-left"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`rounded-lg px-2 py-0.5 text-xs font-bold uppercase ${
                                    att.mode === 'exam'
                                      ? 'bg-purple-100 text-purple-800'
                                      : att.mode === 'mistake_review'
                                        ? 'bg-amber-100 text-amber-900'
                                        : att.mode === 'bank_practice'
                                          ? 'bg-teal-100 text-teal-800'
                                          : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {summary.modeLabel}
                                </span>
                                {summary.activityLabel && (
                                  <span className="rounded-lg bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-900">
                                    {summary.activityLabel}
                                  </span>
                                )}
                                {att.status === 'abandoned' && (
                                  <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">
                                    ABANDONADO
                                  </span>
                                )}
                                {att.mode === 'exam' && (att.focusLossCount ?? 0) > 0 && (
                                  <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                                    ⚠️ Salió de la app {att.focusLossCount}{' '}
                                    {att.focusLossCount === 1 ? 'vez' : 'veces'} ({att.focusLossSeconds ?? 0}s)
                                  </span>
                                )}
                                {att.mode === 'exam' && (att.focusLossCount ?? 0) === 0 && att.status === 'completed' && (
                                  <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                                    ✓ Sin salidas de la app
                                  </span>
                                )}
                              </div>

                              <p className="mt-1.5 text-base font-extrabold text-slate-900">
                                {summary.title}
                              </p>

                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-700">
                                {summary.courseLabel && (
                                  <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-slate-200">
                                    Curso: {summary.courseLabel}
                                  </span>
                                )}
                                {summary.termLabel && (
                                  <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-slate-200">
                                    {summary.termLabel}
                                  </span>
                                )}
                                {summary.blockLabel && (
                                  <span className="rounded-md bg-white px-2 py-0.5 ring-1 ring-slate-200">
                                    {summary.blockLabel}
                                  </span>
                                )}
                              </div>

                              {(att.mode === 'exam' || att.mode === 'mistake_review') &&
                                summary.unitLabels.length > 0 && (
                                  <div className="mt-1.5 flex flex-wrap gap-1 text-[11px] font-semibold text-slate-600">
                                    {summary.unitLabels.map((lbl) => (
                                      <span
                                        key={lbl}
                                        className="rounded-md bg-slate-200/70 px-2 py-0.5 text-slate-700"
                                      >
                                        {lbl}
                                      </span>
                                    ))}
                                  </div>
                                )}

                              <p className="mt-1.5 text-xs text-slate-600">
                                {new Date(att.finishedAt).toLocaleString('es-ES')} · Duración:{' '}
                                {formatDurationEs(att.durationSeconds)}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <span
                                className={`rounded-xl px-2.5 py-1 text-sm font-extrabold ${
                                  att.scorePercent >= 70
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : att.scorePercent >= 50
                                      ? 'bg-amber-100 text-amber-900'
                                      : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {att.correctCount}/{att.totalQuestions} ({att.scorePercent}%)
                              </span>
                              <span className="text-xs font-bold text-blue-700">
                                {isExpanded ? 'Ocultar detalle ▲' : 'Ver respuestas ▼'}
                              </span>
                            </div>
                          </button>

                          {isExpanded && (
                            <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                              {att.answersDetail.map((ans, idx) => {
                                const ex = getExerciseById(ans.exerciseId);
                                const unit = getUnitById(ans.unitId);
                                return (
                                  <div
                                    key={`${att.id}-${idx}`}
                                    className="flex items-start gap-2.5 rounded-xl bg-white p-3 text-xs"
                                  >
                                    {ans.isCorrect ? (
                                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                    ) : (
                                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                                    )}
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="font-bold text-slate-500">#{idx + 1}</span>
                                        {unit && (
                                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-700">
                                            {getCourse(unit.courseId).label} · {unit.code}
                                          </span>
                                        )}
                                      </div>
                                      {ex && (
                                        <p className="font-semibold text-slate-900">
                                          {ex.promptEs}
                                          {ex.promptEn ? ` — "${ex.promptEn}"` : ''}
                                        </p>
                                      )}
                                      <p className="font-semibold text-slate-700">
                                        Respuesta alumno:{' '}
                                        <span className="font-mono">{ans.submittedAnswer || '(vacía)'}</span>
                                      </p>
                                      {!ans.isCorrect && (
                                        <p className="font-semibold text-emerald-700">
                                          Esperada:{' '}
                                          <span className="font-mono">{ans.expectedAnswers.join(' / ')}</span>
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* TAB 4: STUDENT PROFILES MANAGER */}
        {tab === 'rewards' && selectedStudent && (() => {
          const activeGoal = familyRewards.find(
            (g) => g.status === 'active' || g.status === 'claimed',
          );
          const activeGoalProgress = activeGoal
            ? computeFamilyGoalProgress(activeGoal, studentRewards)
            : null;
          const redeemedGoals = familyRewards.filter((g) => g.status === 'redeemed');

          return (
            <section className="space-y-6">
              {/* Student Passport Snapshot */}
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <Award className="h-5 w-5 text-amber-600" />
                  Pasaporte de {selectedStudent.nickname}
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl bg-sky-50 p-3 text-center">
                    <p className="text-xl font-black text-sky-900">
                      {studentRewards.rank.emoji} Nv.{studentRewards.rank.level}
                    </p>
                    <p className="text-xs font-bold text-sky-700">{studentRewards.rank.title}</p>
                  </div>
                  <div className="rounded-2xl bg-amber-50 p-3 text-center">
                    <p className="text-xl font-black text-amber-900">{studentRewards.totalXp} XP</p>
                    <p className="text-xs font-bold text-amber-700">Puntos totales</p>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 p-3 text-center">
                    <p className="text-xl font-black text-emerald-900">
                      {studentRewards.weeklyDaysPracticed}/{studentRewards.weeklyTargetDays} días
                    </p>
                    <p className="text-xs font-bold text-emerald-700">Meta semanal</p>
                  </div>
                  <div className="rounded-2xl bg-violet-50 p-3 text-center">
                    <p className="text-xl font-black text-violet-900">
                      {studentRewards.earnedBadgesCount}/{studentRewards.totalBadgesCount}
                    </p>
                    <p className="text-xs font-bold text-violet-700">
                      Sellos · {studentRewards.totalEarnedStars} ★
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-center text-xs font-semibold text-slate-500">
                  {studentRewards.distinctActivitiesCount} actividades distintas completadas ·{' '}
                  {studentRewards.totalPracticeDaysCount} días totales ·{' '}
                  {studentRewards.totalCorrectAnswersCount} aciertos
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Active / Claimed Goal */}
                <div className="rounded-3xl border border-slate-200 bg-white p-5">
                  <h2 className="text-lg font-extrabold text-slate-900">Meta Familiar Activa</h2>
                  {activeGoal && activeGoalProgress ? (
                    <div
                      className={`mt-4 rounded-2xl border-2 p-4 ${
                        activeGoal.status === 'claimed'
                          ? 'border-emerald-300 bg-emerald-50'
                          : 'border-amber-200 bg-amber-50/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase ${
                              activeGoal.status === 'claimed'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-amber-200 text-amber-900'
                            }`}
                          >
                            {activeGoal.status === 'claimed'
                              ? '¡Reclamado por el alumno!'
                              : 'En progreso'}
                          </span>
                          <p className="mt-1.5 text-lg font-black text-slate-900">
                            🎁 {activeGoal.title}
                          </p>
                          <p className="text-xs font-semibold text-slate-600">
                            Meta: {FAMILY_REWARD_METRICS[activeGoal.metric].formatGoalText(activeGoal.targetValue)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteReward(activeGoal.id)}
                          title="Eliminar meta"
                          className="touch-target rounded-xl border border-rose-200 bg-white p-2 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3">
                        <div className="mb-1 flex justify-between text-xs font-bold text-slate-700">
                          <span>Avance</span>
                          <span>
                            {activeGoalProgress.current} / {activeGoalProgress.target}{' '}
                            {FAMILY_REWARD_METRICS[activeGoal.metric].shortUnit} (
                            {activeGoalProgress.percent}%)
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-white p-0.5">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500"
                            style={{ width: `${activeGoalProgress.percent}%` }}
                          />
                        </div>
                      </div>

                      {activeGoal.status === 'claimed' && (
                        <button
                          type="button"
                          onClick={() => void handleRedeemReward(activeGoal.id)}
                          className="touch-target mt-4 w-full rounded-2xl bg-emerald-600 py-2.5 text-sm font-extrabold text-white hover:bg-emerald-700"
                        >
                          ✅ Marcar premio como entregado
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-slate-600">
                      Todavía no hay una meta activa para {selectedStudent.nickname}. Crea una en el
                      formulario de la derecha.
                    </p>
                  )}

                  {redeemedGoals.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-sm font-extrabold text-slate-700">
                        Premios ya entregados ({redeemedGoals.length})
                      </h3>
                      <div className="mt-2 space-y-2">
                        {redeemedGoals.map((g) => (
                          <div
                            key={g.id}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                          >
                            <span className="font-bold text-slate-800">🎁 {g.title}</span>
                            <span className="text-slate-500">
                              {new Date(g.redeemedAt ?? g.createdAt).toLocaleDateString('es-ES')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Create New Family Reward Goal */}
                <form
                  onSubmit={handleCreateRewardGoal}
                  className="rounded-3xl border border-slate-200 bg-white p-5"
                >
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    <Gift className="h-5 w-5 text-amber-600" /> Acordar nuevo Premio Familiar
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Sustituye cualquier meta activa pendiente. El contador empezará desde cero a
                    partir del progreso actual del alumno.
                  </p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <span className="mb-1.5 block text-xs font-bold text-slate-600">
                        Ideas rápidas:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {REWARD_PRESETS.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setRewardTitle(preset)}
                            className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Premio acordado
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={rewardTitle}
                        onChange={(e) => setRewardTitle(e.target.value)}
                        placeholder="Ej: Elegir la película del viernes"
                        className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Objetivo medido en
                        </label>
                        <select
                          value={rewardMetric}
                          onChange={(e) => {
                            const nextMetric = e.target.value as FamilyRewardMetric;
                            setRewardMetric(nextMetric);
                            setRewardTarget(FAMILY_REWARD_METRICS[nextMetric].defaultTarget);
                          }}
                          className="touch-target w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          {FAMILY_REWARD_METRIC_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Cantidad objetivo ({FAMILY_REWARD_METRICS[rewardMetric].shortUnit})
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={FAMILY_REWARD_METRICS[rewardMetric].maxTarget}
                          value={rewardTarget}
                          onChange={(e) => setRewardTarget(Number(e.target.value))}
                          className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="touch-target w-full rounded-2xl bg-amber-600 py-3 text-sm font-extrabold text-white hover:bg-amber-700"
                    >
                      Activar meta para {selectedStudent.nickname}
                    </button>
                  </div>
                </form>
              </div>
            </section>
          );
        })()}

        {tab === 'students' && (
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-extrabold text-slate-900">Perfiles de Alumno</h2>
              <div className="mt-4 space-y-3">
                {students.map((st) => {
                  const av = getAvatar(st.avatarId);
                  return (
                    <div
                      key={st.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{av.emoji}</span>
                        <div>
                          <p className="font-bold text-slate-900">{st.nickname}</p>
                          <p className="text-xs text-slate-600">{getCourse(st.courseId).label}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleResetProgress(st.id, st.nickname)}
                          title="Reiniciar progreso (requiere PIN)"
                          className="touch-target inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(st.id, st.nickname)}
                          title="Eliminar perfil (requiere PIN)"
                          className="touch-target inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleAddStudent} className="rounded-3xl border border-slate-200 bg-white p-5">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <Plus className="h-5 w-5 text-blue-700" /> Añadir otro alumno
              </h2>
              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  placeholder="Apodo del alumno"
                  className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-6 gap-1.5">
                  {AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setNewAvatar(av.id)}
                      className={`touch-target rounded-xl border-2 text-xl ${
                        newAvatar === av.id ? 'border-blue-600 bg-blue-50' : 'border-slate-200'
                      }`}
                    >
                      {av.emoji}
                    </button>
                  ))}
                </div>
                <select
                  value={newCourse}
                  onChange={(e) => setNewCourse(e.target.value as CourseId)}
                  className="touch-target w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {COURSES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="touch-target w-full rounded-2xl bg-blue-700 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
                >
                  Crear perfil
                </button>
              </div>
            </form>
          </section>
        )}

        {tab === 'account' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Seguridad de la cuenta familiar</h2>
                  <p className="text-sm text-slate-600">
                    {!localMode && user?.email
                      ? `Cuenta conectada: ${user.email}`
                      : 'Modo local (sin cuenta en la nube): solo usa PIN parental en este dispositivo.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {!localMode && user?.email ? (
                <form
                  onSubmit={handleChangePassword}
                  className="rounded-3xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    <KeyRound className="h-5 w-5 text-blue-700" /> Cambiar contraseña de la cuenta
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Actualiza la contraseña con la que inicias sesión en nuevos dispositivos.
                  </p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label htmlFor="parent-current-pwd" className="mb-1 block text-xs font-bold text-slate-700">
                        Contraseña actual
                      </label>
                      <input
                        id="parent-current-pwd"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Tu contraseña actual"
                        className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="parent-new-pwd" className="mb-1 block text-xs font-bold text-slate-700">
                        Nueva contraseña
                      </label>
                      <input
                        id="parent-new-pwd"
                        type="password"
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="parent-confirm-pwd" className="mb-1 block text-xs font-bold text-slate-700">
                        Repetir nueva contraseña
                      </label>
                      <input
                        id="parent-confirm-pwd"
                        type="password"
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder="Vuelve a escribir la nueva contraseña"
                        className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    {passwordError && (
                      <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                        {passwordError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={passwordSaving}
                      className="touch-target w-full rounded-2xl bg-blue-700 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                    >
                      {passwordSaving ? 'Guardando...' : 'Guardar nueva contraseña'}
                    </button>
                  </div>

                  <div className="mt-5 border-t border-slate-200 pt-4">
                    <p className="text-xs font-semibold text-slate-600">
                      ¿No recuerdas tu contraseña actual?
                    </p>
                    <button
                      type="button"
                      disabled={sendingPasswordEmail}
                      onClick={handleSendResetFromDashboard}
                      className="touch-target mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                    >
                      <Mail className="h-4 w-4 text-blue-700" />
                      {sendingPasswordEmail
                        ? 'Enviando enlace...'
                        : `Enviar enlace de recuperación a ${user.email}`}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-3xl border border-slate-200 bg-white p-5">
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    <KeyRound className="h-5 w-5 text-slate-500" /> Contraseña de la cuenta
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Actualmente estás usando el modo local sin cuenta en la nube, por lo que no hay email ni contraseña asociados.
                  </p>
                </div>
              )}

              <form onSubmit={handleChangePin} className="rounded-3xl border border-slate-200 bg-white p-5">
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                  <Lock className="h-5 w-5 text-blue-700" /> Cambiar PIN parental
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  El PIN protege la entrada a esta Zona Padres y el borrado o reinicio de alumnos.
                </p>

                <div className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="parent-current-pin" className="mb-1 block text-xs font-bold text-slate-700">
                      PIN actual
                    </label>
                    <input
                      id="parent-current-pin"
                      type="password"
                      inputMode="numeric"
                      required
                      pattern="[0-9]{4,6}"
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value)}
                      placeholder="4 a 6 dígitos"
                      className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="parent-new-pin" className="mb-1 block text-xs font-bold text-slate-700">
                      Nuevo PIN (4 a 6 dígitos)
                    </label>
                    <input
                      id="parent-new-pin"
                      type="password"
                      inputMode="numeric"
                      required
                      pattern="[0-9]{4,6}"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="Nuevo PIN numérico"
                      className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="parent-confirm-pin" className="mb-1 block text-xs font-bold text-slate-700">
                      Repetir nuevo PIN
                    </label>
                    <input
                      id="parent-confirm-pin"
                      type="password"
                      inputMode="numeric"
                      required
                      pattern="[0-9]{4,6}"
                      value={confirmNewPin}
                      onChange={(e) => setConfirmNewPin(e.target.value)}
                      placeholder="Repite el nuevo PIN"
                      className="touch-target w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  {pinError && (
                    <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                      {pinError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={pinSaving}
                    className="touch-target w-full rounded-2xl bg-slate-800 py-2.5 text-sm font-bold text-white hover:bg-slate-900 disabled:opacity-50"
                  >
                    {pinSaving ? 'Actualizando PIN...' : 'Guardar nuevo PIN'}
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
