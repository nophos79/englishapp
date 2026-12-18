import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Coins,
  Gift,
  Palette,
  ShoppingBag,
  Sparkles,
  Tag,
  Target,
  Trophy,
} from 'lucide-react';
import { AvatarBadge } from '../../components/ui/AvatarBadge';
import {
  ALL_AVATARS,
  AVATAR_FRAMES,
  computeSpentCoins,
  getShopRarity,
  getStudentTheme,
  getStudentTitle,
  isItemOwned,
  shopItemKey,
  STUDENT_THEMES,
  STUDENT_TITLES,
  type AvatarFrameId,
  type StudentThemeId,
} from '../../components/ui/Avatars';
import { ThemeBackdrop, ThemeSceneBanner } from '../../components/ui/ThemeDecor';
import { useApp } from '../../context/AppContext';
import { getExerciseById } from '../../data/curriculum';
import {
  computeFamilyGoalProgress,
  computeStudentRewards,
  FAMILY_REWARD_METRICS,
} from '../../domain/rewardsEngine';
import type { AttemptRecord, FamilyRewardGoal, StudentCosmetics } from '../../domain/types';
import { familyRepository } from '../../services/familyRepository';

type RewardsTab = 'passport' | 'customize' | 'family';
type ShopSubTab = 'avatars' | 'themes' | 'frames' | 'titles';

function isRewardsTab(v: string | null): v is RewardsTab {
  return v === 'passport' || v === 'customize' || v === 'family';
}

const TIER_STYLES: Record<
  0 | 1 | 2 | 3 | 4,
  { pill: string; card: string; dot: string; nextText: string }
> = {
  0: {
    pill: 'bg-slate-100 text-slate-500',
    card: 'border-slate-200 bg-white/85',
    dot: 'bg-slate-200',
    nextText: 'Bronce',
  },
  1: {
    pill: 'bg-amber-100 text-amber-900',
    card: 'border-amber-300 bg-gradient-to-br from-amber-50/80 to-white shadow-xs',
    dot: 'bg-amber-600',
    nextText: 'Plata',
  },
  2: {
    pill: 'bg-slate-200 text-slate-800',
    card: 'border-slate-300 bg-gradient-to-br from-slate-100 to-white shadow-xs',
    dot: 'bg-slate-500',
    nextText: 'Oro',
  },
  3: {
    pill: 'bg-yellow-100 text-yellow-900',
    card: 'border-yellow-400 bg-gradient-to-br from-yellow-50 to-white shadow-xs',
    dot: 'bg-yellow-500',
    nextText: 'Diamante',
  },
  4: {
    pill: 'bg-cyan-100 text-cyan-900',
    card: 'border-cyan-400 bg-gradient-to-br from-cyan-50 via-sky-50 to-white shadow-sm',
    dot: 'bg-cyan-500',
    nextText: 'Máximo',
  },
};

export function StudentRewardsPage() {
  const { activeStudent, refreshAll } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const paramTab = searchParams.get('tab');
  const [tab, setTab] = useState<RewardsTab>(() => (isRewardsTab(paramTab) ? paramTab : 'passport'));
  const [shopTab, setShopTab] = useState<ShopSubTab>('avatars');
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [familyRewards, setFamilyRewards] = useState<FamilyRewardGoal[]>([]);
  const [cosmetics, setCosmetics] = useState<StudentCosmetics | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const activeStudentId = activeStudent?.id;

  useEffect(() => {
    if (!activeStudentId) {
      navigate('/');
      return;
    }

    let cancelled = false;
    async function load() {
      await familyRepository.refreshFromRemote();
      const [attemptList, rewardList, studentCosmetics] = await Promise.all([
        familyRepository.listAttempts(activeStudentId!),
        familyRepository.listFamilyRewards(activeStudentId!),
        familyRepository.getStudentCosmetics(activeStudentId!),
      ]);
      if (!cancelled) {
        setAttempts(attemptList);
        setFamilyRewards(rewardList);
        setCosmetics(studentCosmetics);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [activeStudentId, navigate]);

  const rewards = useMemo(
    () => computeStudentRewards(attempts, { lookupExercise: getExerciseById }),
    [attempts],
  );

  if (!activeStudent) return null;

  const currentThemeId = (cosmetics?.equippedTheme ?? 'sky') as StudentThemeId;
  const activeTheme = getStudentTheme(currentThemeId);
  const currentFrameId = (cosmetics?.equippedFrame ?? 'classic') as AvatarFrameId;
  const equippedTitle = getStudentTitle(cosmetics?.equippedTitle);

  const spentCoins = computeSpentCoins(cosmetics?.ownedItems ?? []);
  const availableCoins = Math.max(0, rewards.totalEarnedCoins - spentCoins);

  const showToast = (msg: string) => {
    setErrorMsg(null);
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const showError = (msg: string) => {
    setToast(null);
    setErrorMsg(msg);
    window.setTimeout(() => setErrorMsg(null), 4000);
  };

  const handleSelectTab = (next: RewardsTab) => {
    setTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  const handleAvatarAction = async (avatarId: string, label: string, price: number) => {
    const key = shopItemKey('avatar', avatarId);
    const owned = isItemOwned(key, cosmetics, activeStudent.avatarId);
    setBusyKey(key);
    try {
      if (owned) {
        await familyRepository.updateStudentAvatar(activeStudent.id, avatarId);
        await refreshAll();
        showToast(`¡Avatar cambiado a ${label}!`);
      } else {
        const updated = await familyRepository.purchaseCosmeticItem(
          activeStudent.id,
          key,
          availableCoins,
          price,
          { avatarId },
        );
        setCosmetics(updated);
        await refreshAll();
        showToast(`¡Has comprado y equipado el avatar ${label}! (-${price} 🪙)`);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'No se pudo completar la operación.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleThemeAction = async (themeId: StudentThemeId, label: string, price: number) => {
    const key = shopItemKey('theme', themeId);
    const owned = isItemOwned(key, cosmetics, activeStudent.avatarId);
    setBusyKey(key);
    try {
      if (owned) {
        const updated = await familyRepository.saveStudentCosmetics(activeStudent.id, {
          equippedTheme: themeId,
        });
        setCosmetics(updated);
        showToast(`Tema "${label}" activado.`);
      } else {
        const updated = await familyRepository.purchaseCosmeticItem(
          activeStudent.id,
          key,
          availableCoins,
          price,
          { themeId },
        );
        setCosmetics(updated);
        showToast(`¡Tema "${label}" comprado y activado! (-${price} 🪙)`);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'No se pudo completar la operación.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleFrameAction = async (frameId: AvatarFrameId, label: string, price: number) => {
    const key = shopItemKey('frame', frameId);
    const owned = isItemOwned(key, cosmetics, activeStudent.avatarId);
    setBusyKey(key);
    try {
      if (owned) {
        const updated = await familyRepository.saveStudentCosmetics(activeStudent.id, {
          equippedFrame: frameId,
        });
        setCosmetics(updated);
        showToast(`Marco "${label}" equipado.`);
      } else {
        const updated = await familyRepository.purchaseCosmeticItem(
          activeStudent.id,
          key,
          availableCoins,
          price,
          { frameId },
        );
        setCosmetics(updated);
        showToast(`¡Marco "${label}" comprado y equipado! (-${price} 🪙)`);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'No se pudo completar la operación.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleTitleAction = async (titleId: string | null, label: string, price: number) => {
    if (!titleId) {
      setBusyKey('title:none');
      try {
        const updated = await familyRepository.saveStudentCosmetics(activeStudent.id, {
          equippedTitle: null,
        });
        setCosmetics(updated);
        showToast('Título retirado.');
      } finally {
        setBusyKey(null);
      }
      return;
    }

    const key = shopItemKey('title', titleId);
    const owned = isItemOwned(key, cosmetics, activeStudent.avatarId);
    setBusyKey(key);
    try {
      if (owned) {
        const updated = await familyRepository.saveStudentCosmetics(activeStudent.id, {
          equippedTitle: titleId,
        });
        setCosmetics(updated);
        showToast(`Título "${label}" equipado.`);
      } else {
        const updated = await familyRepository.purchaseCosmeticItem(
          activeStudent.id,
          key,
          availableCoins,
          price,
          { titleId },
        );
        setCosmetics(updated);
        showToast(`¡Título "${label}" comprado y equipado! (-${price} 🪙)`);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'No se pudo completar la operación.');
    } finally {
      setBusyKey(null);
    }
  };

  const activeOrClaimedGoal = familyRewards.find(
    (g) => g.status === 'active' || g.status === 'claimed',
  );
  const redeemedGoals = familyRewards.filter((g) => g.status === 'redeemed');
  const activeGoalProgress = activeOrClaimedGoal
    ? computeFamilyGoalProgress(activeOrClaimedGoal, rewards)
    : null;

  const handleClaimGoal = async (goalId: string) => {
    await familyRepository.claimFamilyReward(goalId);
    const updated = await familyRepository.listFamilyRewards(activeStudent.id);
    setFamilyRewards(updated);
    showToast('¡Premio reclamado! Enséñaselo a papá o mamá.');
  };

  return (
    <div className={`relative min-h-screen overflow-x-clip bg-gradient-to-b ${activeTheme.bgClass} pb-12`}>
      <ThemeBackdrop themeId={activeTheme.id} />
      <header className={`sticky top-0 z-20 border-b-2 backdrop-blur ${activeTheme.headerClass}`}>
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/student')}
              className="btn-duo btn-duo-white inline-flex items-center gap-1.5 px-3 text-sm text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" /> Volver
            </button>
            <AvatarBadge avatarId={activeStudent.avatarId} frameId={currentFrameId} size="sm" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className={`text-lg font-black sm:text-xl ${activeTheme.headerTitleClass}`}>
                  Pasaporte de {activeStudent.nickname}
                </h1>
                {equippedTitle && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-black ${equippedTitle.badgeClass}`}
                  >
                    {equippedTitle.emoji} {equippedTitle.label}
                  </span>
                )}
              </div>
              <p className={`text-xs font-extrabold ${activeTheme.headerSubtitleClass}`}>
                {rewards.rank.emoji} Nv.{rewards.rank.level} · {rewards.rank.title}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-xs font-black text-yellow-900 ring-1 ring-yellow-300">
              🪙 {availableCoins}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-800">
              ⚡ {rewards.totalXp} XP
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
              <Award className="h-3.5 w-3.5" /> {rewards.earnedBadgeTiersCount}/
              {rewards.totalBadgeTiersCount}
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl px-4 pt-6">
        {toast && (
          <div className="mb-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-extrabold text-emerald-900">
            {toast}
          </div>
        )}
        {errorMsg && (
          <div className="mb-4 rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-3 text-sm font-extrabold text-rose-900">
            {errorMsg}
          </div>
        )}

        <div className="mb-6 grid grid-cols-3 gap-2">
          {[
            { id: 'passport', label: 'Pasaporte y Misiones', icon: Trophy },
            { id: 'customize', label: 'Tienda y Estilo', icon: ShoppingBag },
            { id: 'family', label: 'Premio Familiar', icon: Gift },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id as RewardsTab)}
                className={`btn-duo flex items-center justify-center gap-1.5 px-2.5 py-2.5 text-xs sm:text-sm ${
                  active ? 'btn-duo-blue' : 'btn-duo-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PASAPORTE, MISIONES Y SELLOS POR NIVELES */}
        {tab === 'passport' && (
          <div className="space-y-6">
            {/* Explorer Rank Card */}
            <section className={`rounded-3xl border-2 ${activeTheme.cardAccentBorder} bg-white p-5 shadow-sm`}>
              <div className="mb-4">
                <ThemeSceneBanner themeId={activeTheme.id} nickname={activeStudent.nickname} compact />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-3xl">
                    {rewards.rank.emoji}
                  </div>
                  <div>
                    <p className="text-xs font-black uppercase tracking-wide text-sky-600">
                      Rango actual · Nivel {rewards.rank.level} de 10
                    </p>
                    <h2 className="text-xl font-black text-slate-900">{rewards.rank.title}</h2>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-amber-600">{rewards.totalXp} XP</p>
                  <p className="text-xs font-bold text-slate-600">
                    🪙 {availableCoins} monedas disponibles · {rewards.totalEarnedStars} ★
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-xs font-extrabold text-slate-600">
                  <span>
                    {rewards.nextRank
                      ? `Próximo rango: ${rewards.nextRank.emoji} ${rewards.nextRank.title}`
                      : '¡Has alcanzado el rango máximo de Explorador!'}
                  </span>
                  <span>
                    {rewards.nextRank
                      ? `Faltan ${rewards.nextRank.minXp - rewards.totalXp} XP`
                      : 'Nv. 10 Máximo'}
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-200 p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
                    style={{ width: `${rewards.rankProgressPercent}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Weekly Missions */}
            <section className="rounded-3xl border-2 border-indigo-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h2 className="text-base font-black text-slate-900">Misiones de esta semana</h2>
                    <p className="text-xs font-semibold text-slate-600">
                      Se renuevan cada lunes y dan monedas extra para la Tienda
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-black text-indigo-800">
                  {rewards.weeklyMissions.filter((m) => m.completed).length}/3 completadas
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {rewards.weeklyMissions.map((m) => {
                  const pct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 ${
                        m.completed
                          ? 'border-emerald-300 bg-emerald-50/80'
                          : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xl">{m.emoji}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                              m.completed
                                ? 'bg-emerald-200 text-emerald-900'
                                : 'bg-yellow-100 text-yellow-900'
                            }`}
                          >
                            {m.completed ? '✓ Conseguido' : `+${m.rewardCoins} 🪙`}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-black text-slate-900">{m.title}</h3>
                        <p className="mt-0.5 text-xs font-semibold text-slate-600">{m.description}</p>
                      </div>
                      <div className="mt-3">
                        <div className="mb-1 flex justify-between text-[11px] font-extrabold text-slate-600">
                          <span>Progreso</span>
                          <span>
                            {m.current}/{m.target}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full ${
                              m.completed ? 'bg-emerald-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Weekly Friendly Goal */}
            <section className="rounded-3xl border-2 border-emerald-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-slate-900">Meta semanal amable</h2>
                  <p className="text-xs font-semibold text-slate-600">
                    Practica {rewards.weeklyTargetDays} días esta semana · Nunca pierdes tu progreso si descansas un día
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
                  {rewards.weeklyDaysPracticed} / {rewards.weeklyTargetDays} días
                </span>
              </div>

              <div className="mt-4 grid grid-cols-7 gap-2">
                {rewards.weekDaysStatus.map((day) => (
                  <div
                    key={day.dateKey}
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 py-2.5 ${
                      day.practiced
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                        : day.isToday
                          ? 'border-sky-300 bg-sky-50 text-sky-800'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <span className="text-xs font-black">{day.label}</span>
                    <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full">
                      {day.practiced ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <span className="h-2.5 w-2.5 rounded-full bg-current opacity-30" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 11 Tiered Passport Stamps (44 hits total) */}
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className={`text-lg font-black ${activeTheme.sectionHeadingClass}`}>
                  Sellos de tu Pasaporte ({rewards.earnedBadgeTiersCount}/{rewards.totalBadgeTiersCount} hitos)
                </h2>
                <span className={`text-xs font-bold ${activeTheme.sectionLabelClass}`}>
                  Bronce (+15 🪙) → Plata (+35 🪙) → Oro (+70 🪙) → Diamante (+120 🪙)
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {rewards.badges.map((badge) => {
                  const st = TIER_STYLES[badge.tier];
                  const pct = Math.min(
                    100,
                    Math.round((badge.progressCurrent / Math.max(1, badge.progressTarget)) * 100),
                  );
                  return (
                    <div key={badge.id} className={`rounded-3xl border-2 p-4 transition ${st.card}`}>
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${
                            badge.earned ? 'bg-amber-100' : 'bg-slate-100 grayscale'
                          }`}
                        >
                          {badge.emoji}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <h3 className="text-sm font-black text-slate-900">{badge.title}</h3>
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${st.pill}`}>
                              {badge.tier === 0 ? 'Sin sello' : `${badge.tierLabel} (${badge.tier}/4)`}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-semibold text-slate-600">{badge.description}</p>

                          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-extrabold text-slate-600">
                            <div className="flex items-center gap-1" title="Niveles Bronce, Plata, Oro, Diamante">
                              {[1, 2, 3, 4].map((t) => (
                                <span
                                  key={t}
                                  className={`h-2.5 w-2.5 rounded-full ${
                                    badge.tier >= t ? st.dot : 'bg-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                            {badge.tier < 4 ? (
                              <span>
                                {badge.progressCurrent}/{badge.progressTarget} · {st.nextText} (+{badge.nextTierCoins} 🪙)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-cyan-800">
                                <Check className="h-3 w-3" /> ¡Diamante completado!
                              </span>
                            )}
                          </div>

                          {badge.tier < 4 && (
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                              <div className="h-full rounded-full bg-sky-500" style={{ width: `${pct}%` }} />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: TIENDA Y PERSONALIZACIÓN */}
        {tab === 'customize' && (
          <div className="space-y-5">
            {/* Wallet Banner */}
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-white p-5 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-2xl ring-2 ring-yellow-300">
                  🪙
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-amber-700">
                    Tu Monedero de Tienda
                  </p>
                  <p className="text-2xl font-black text-slate-900">{availableCoins} monedas</p>
                </div>
              </div>
              <div className="text-xs font-semibold text-slate-600 sm:text-right">
                <p>Ganas monedas en cada práctica, al subir sellos y en misiones semanales.</p>
                <p className="mt-0.5 font-bold text-slate-500">
                  Acumuladas en total: {rewards.totalEarnedCoins} 🪙 · Invertidas: {spentCoins} 🪙
                </p>
              </div>
            </section>

            {/* Shop Sub-tabs */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { id: 'avatars', label: `Avatares (${ALL_AVATARS.length})`, icon: Sparkles },
                { id: 'themes', label: `Temas (${STUDENT_THEMES.length})`, icon: Palette },
                { id: 'frames', label: `Marcos (${AVATAR_FRAMES.length})`, icon: Coins },
                { id: 'titles', label: `Títulos (${STUDENT_TITLES.length})`, icon: Tag },
              ].map((st) => {
                const Icon = st.icon;
                const active = shopTab === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setShopTab(st.id as ShopSubTab)}
                    className={`touch-target flex items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-xs font-black transition ${
                      active
                        ? 'border-sky-500 bg-sky-600 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{st.label}</span>
                  </button>
                );
              })}
            </div>

            {shopTab === 'avatars' && (
              <section className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="text-lg font-black text-slate-900">Avatares de Explorador</h2>
                <p className="mt-0.5 text-xs font-semibold text-slate-600">
                  Compra nuevos personajes con tus monedas o cambia entre los que ya tienes.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {ALL_AVATARS.map((av) => {
                    const key = shopItemKey('avatar', av.id);
                    const owned = isItemOwned(key, cosmetics, activeStudent.avatarId);
                    const isCurrent = activeStudent.avatarId === av.id;
                    const canAfford = availableCoins >= av.price;
                    const busy = busyKey === key;
                    const rarity = getShopRarity(av.price);
                    const missing = Math.max(0, av.price - availableCoins);

                    return (
                      <button
                        key={av.id}
                        type="button"
                        disabled={busy || isCurrent || (!owned && !canAfford)}
                        onClick={() => void handleAvatarAction(av.id, av.label, av.price)}
                        className={`btn-duo relative flex flex-col items-center justify-center p-3 text-center ${
                          isCurrent
                            ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-900'
                            : owned
                              ? 'btn-duo-white hover:border-sky-400'
                              : canAfford
                                ? 'border-2 border-amber-300 bg-amber-50/70 hover:border-amber-500'
                                : 'border-2 border-slate-200 bg-slate-100 text-slate-400 opacity-85'
                        }`}
                      >
                        {av.price > 0 && (
                          <span
                            className={`mb-1.5 rounded-full px-2 py-0.5 text-[10px] font-black ${rarity.pillClass}`}
                          >
                            {rarity.label}
                          </span>
                        )}
                        <AvatarBadge
                          avatarId={av.id}
                          frameId={currentFrameId}
                          size="sm"
                          grayscale={!owned && !canAfford}
                        />
                        <span className="mt-2 text-xs font-black text-slate-900">{av.label}</span>
                        <span className="mt-0.5 text-[11px] font-extrabold">
                          {isCurrent ? (
                            <span className="text-emerald-700">En uso ✓</span>
                          ) : owned ? (
                            <span className="text-sky-700">Equipar</span>
                          ) : canAfford ? (
                            <span className="text-amber-800">
                              Comprar · {av.price.toLocaleString('es-ES')} 🪙
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              {av.price.toLocaleString('es-ES')} 🪙 · Faltan{' '}
                              {missing.toLocaleString('es-ES')}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {shopTab === 'themes' && (
              <section className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="text-lg font-black text-slate-900">Temas y Escenarios Ilustrados</h2>
                <p className="mt-0.5 text-xs font-semibold text-slate-600">
                  Cambia los paisajes, colores y cabeceras de toda tu zona de estudio.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {STUDENT_THEMES.map((t) => {
                    const key = shopItemKey('theme', t.id);
                    const owned = isItemOwned(key, cosmetics, activeStudent.avatarId);
                    const isCurrent = currentThemeId === t.id;
                    const canAfford = availableCoins >= t.price;
                    const busy = busyKey === key;
                    const rarity = getShopRarity(t.price);
                    const missing = Math.max(0, t.price - availableCoins);

                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={busy || isCurrent || (!owned && !canAfford)}
                        onClick={() => void handleThemeAction(t.id, t.label, t.price)}
                        className={`btn-duo flex flex-col gap-2.5 p-3 text-left ${
                          isCurrent
                            ? 'border-2 border-sky-500 bg-sky-50'
                            : owned
                              ? 'btn-duo-white hover:border-sky-300'
                              : canAfford
                                ? 'border-2 border-amber-300 bg-amber-50/50 hover:border-amber-500'
                                : 'border-2 border-slate-200 bg-slate-100 opacity-85'
                        }`}
                      >
                        <div className={!owned && !canAfford ? 'w-full grayscale-[45%]' : 'w-full'}>
                          <ThemeSceneBanner themeId={t.id} previewOnly />
                        </div>
                        <div className="flex w-full items-center justify-between gap-2 px-1">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="text-sm font-black text-slate-900">
                                {t.emoji} {t.label}
                              </p>
                              {t.price > 0 && (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-black ${rarity.pillClass}`}
                                >
                                  {rarity.label}
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs font-bold text-slate-500">{t.tagline}</p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black ${
                              isCurrent
                                ? 'bg-emerald-100 text-emerald-800'
                                : owned
                                  ? 'bg-sky-100 text-sky-800'
                                  : canAfford
                                    ? 'bg-amber-200 text-amber-950'
                                    : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {isCurrent
                              ? 'Activo ✓'
                              : owned
                                ? 'Activar'
                                : canAfford
                                  ? `${t.price.toLocaleString('es-ES')} 🪙`
                                  : `${t.price.toLocaleString('es-ES')} 🪙 · Faltan ${missing.toLocaleString('es-ES')}`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {shopTab === 'frames' && (
              <section className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="text-lg font-black text-slate-900">Marcos para tu Avatar</h2>
                <p className="mt-0.5 text-xs font-semibold text-slate-600">
                  Lucirás este marco en el selector de perfiles, tu ruta de unidades y tu pasaporte.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {AVATAR_FRAMES.map((frame) => {
                    const key = shopItemKey('frame', frame.id);
                    const owned = isItemOwned(key, cosmetics, activeStudent.avatarId);
                    const isCurrent = currentFrameId === frame.id;
                    const canAfford = availableCoins >= frame.price;
                    const busy = busyKey === key;
                    const rarity = getShopRarity(frame.price);
                    const missing = Math.max(0, frame.price - availableCoins);

                    return (
                      <button
                        key={frame.id}
                        type="button"
                        disabled={busy || isCurrent || (!owned && !canAfford)}
                        onClick={() => void handleFrameAction(frame.id, frame.label, frame.price)}
                        className={`btn-duo flex flex-col items-center justify-center p-3 text-center ${
                          isCurrent
                            ? 'border-2 border-emerald-500 bg-emerald-50'
                            : owned
                              ? 'btn-duo-white hover:border-sky-400'
                              : canAfford
                                ? 'border-2 border-amber-300 bg-amber-50/70 hover:border-amber-500'
                                : 'border-2 border-slate-200 bg-slate-100 opacity-85'
                        }`}
                      >
                        {frame.price > 0 && (
                          <span
                            className={`mb-1.5 rounded-full px-2 py-0.5 text-[10px] font-black ${rarity.pillClass}`}
                          >
                            {rarity.label}
                          </span>
                        )}
                        <AvatarBadge
                          avatarId={activeStudent.avatarId}
                          frameId={frame.id}
                          size="sm"
                          grayscale={!owned && !canAfford}
                        />
                        <span className="mt-2 text-xs font-black text-slate-900">
                          {frame.emoji} {frame.label}
                        </span>
                        <span className="mt-0.5 text-[11px] font-extrabold">
                          {isCurrent ? (
                            <span className="text-emerald-700">Equipado ✓</span>
                          ) : owned ? (
                            <span className="text-sky-700">Equipar</span>
                          ) : canAfford ? (
                            <span className="text-amber-800">
                              Comprar · {frame.price.toLocaleString('es-ES')} 🪙
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              {frame.price.toLocaleString('es-ES')} 🪙 · Faltan{' '}
                              {missing.toLocaleString('es-ES')}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {shopTab === 'titles' && (
              <section className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Títulos de Explorador</h2>
                    <p className="mt-0.5 text-xs font-semibold text-slate-600">
                      Aparece junto a tu nombre en el selector de perfiles y tu cabecera.
                    </p>
                  </div>
                  {cosmetics?.equippedTitle && (
                    <button
                      type="button"
                      disabled={busyKey === 'title:none'}
                      onClick={() => void handleTitleAction(null, 'Sin título', 0)}
                      className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Quitar título
                    </button>
                  )}
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {STUDENT_TITLES.map((t) => {
                    const key = shopItemKey('title', t.id);
                    const owned = isItemOwned(key, cosmetics, activeStudent.avatarId);
                    const isCurrent = cosmetics?.equippedTitle === t.id;
                    const canAfford = availableCoins >= t.price;
                    const busy = busyKey === key;
                    const rarity = getShopRarity(t.price);
                    const missing = Math.max(0, t.price - availableCoins);

                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={busy || isCurrent || (!owned && !canAfford)}
                        onClick={() => void handleTitleAction(t.id, t.label, t.price)}
                        className={`btn-duo flex items-center justify-between gap-3 px-4 py-3 text-left ${
                          isCurrent
                            ? 'border-2 border-emerald-500 bg-emerald-50'
                            : owned
                              ? 'btn-duo-white hover:border-sky-400'
                              : canAfford
                                ? 'border-2 border-amber-300 bg-amber-50/70 hover:border-amber-500'
                                : 'border-2 border-slate-200 bg-slate-100 opacity-85'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black ${t.badgeClass}`}
                          >
                            {t.emoji} {t.label}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-black ${rarity.pillClass}`}
                          >
                            {rarity.label}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs font-black">
                          {isCurrent ? (
                            <span className="text-emerald-700">Equipado ✓</span>
                          ) : owned ? (
                            <span className="text-sky-700">Equipar</span>
                          ) : canAfford ? (
                            <span className="text-amber-800">
                              Comprar · {t.price.toLocaleString('es-ES')} 🪙
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              {t.price.toLocaleString('es-ES')} 🪙 · Faltan{' '}
                              {missing.toLocaleString('es-ES')}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* TAB 3: PREMIO FAMILIAR */}
        {tab === 'family' && (
          <div className="space-y-6">
            {activeOrClaimedGoal && activeGoalProgress ? (
              <section className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-amber-700">
                  <Sparkles className="h-4 w-4" /> Tu meta familiar actual
                </div>
                <h2 className="mt-1 text-2xl font-black text-slate-900">
                  🎁 {activeOrClaimedGoal.title}
                </h2>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  Objetivo:{' '}
                  {FAMILY_REWARD_METRICS[activeOrClaimedGoal.metric].formatGoalText(
                    activeOrClaimedGoal.targetValue,
                  )}
                </p>

                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-xs font-black text-slate-700">
                    <span>Progreso</span>
                    <span>
                      {activeGoalProgress.current} / {activeGoalProgress.target}{' '}
                      {FAMILY_REWARD_METRICS[activeOrClaimedGoal.metric].shortUnit} (
                      {activeGoalProgress.percent} %)
                    </span>
                  </div>
                  <div className="h-4 w-full overflow-hidden rounded-full bg-amber-100 p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all"
                      style={{ width: `${activeGoalProgress.percent}%` }}
                    />
                  </div>
                </div>

                {activeOrClaimedGoal.status === 'active' && activeGoalProgress.reached && (
                  <button
                    type="button"
                    onClick={() => void handleClaimGoal(activeOrClaimedGoal.id)}
                    className="btn-duo btn-duo-green mt-5 w-full py-3 text-base"
                  >
                    🎉 ¡Meta conseguida! Avisar a papá / mamá
                  </button>
                )}

                {activeOrClaimedGoal.status === 'claimed' && (
                  <div className="mt-5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 text-center text-sm font-extrabold text-emerald-900">
                    🎁 ¡Premio reclamado! Enséñale esta pantalla a papá o mamá para que lo marquen como entregado en la Zona Padres.
                  </div>
                )}
              </section>
            ) : (
              <section className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-8 text-center">
                <Gift className="mx-auto mb-3 h-10 w-10 text-amber-500" />
                <h2 className="text-lg font-black text-slate-900">Aún no hay ningún premio familiar activo</h2>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  Papá o mamá pueden acordar contigo un premio especial desde la pestaña <strong>Premios</strong> de la Zona Padres.
                </p>
              </section>
            )}

            {redeemedGoals.length > 0 && (
              <section className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="text-base font-black text-slate-900">Premios ya conseguidos</h3>
                <div className="mt-3 space-y-2">
                  {redeemedGoals.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-sm"
                    >
                      <span className="font-extrabold text-slate-900">🎁 {g.title}</span>
                      <span className="text-xs font-bold text-emerald-800">
                        Canjeado el {new Date(g.redeemedAt ?? g.createdAt).toLocaleDateString('es-ES')}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
