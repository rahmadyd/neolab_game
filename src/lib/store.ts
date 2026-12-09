"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { analyzeKraepelinCurve } from "@/engine/kraepelin";
import {
  computeCoinsEarned,
  computeStarsEarned,
  REVIEW_INTERVALS_DAYS,
} from "@/engine/scoring";
import { getDayDifference, getLocalDateKey, getWeekKey } from "@/lib/date";
import { GRADES, getWorldById } from "@/worlds/catalog";
import type {
  AccessorySlot,
  ActiveWorldId,
  AttemptRecord,
  AvatarId,
  ChildProfile,
  ClassicWorldId,
  FactStat,
  FruitKey,
  GradeGroup,
  KraepelinModeId,
  KraepelinSessionResult,
  LogikaGameId,
  LogikaSessionResult,
  ModeId,
  NeoLabV2State,
  ProfileSettings,
  SessionResult,
  TimbanganRow,
  WorldId,
} from "@/types/neolab";

const DEFAULT_SETTINGS: ProfileSettings = {
  theme: "light",
  soundEnabled: true,
  musicEnabled: true,
  hapticsEnabled: true,
  smartphoneMode: false,
  fontStyle: "standard",
  largeFont: false,
  reducedMotion: false,
  showKeypadOnDesktop: false,
};

function createBlankProfile(params: {
  id: string;
  nickname: string;
  avatar: AvatarId;
  grade: GradeGroup;
  nowISO: string;
  todayKey: string;
  weekKey: string;
}): ChildProfile {
  const gradeInfo = GRADES.find((g) => g.id === params.grade);
  const startLv = gradeInfo?.startLevel ?? 1;
  return {
    id: params.id,
    nickname: params.nickname,
    avatar: params.avatar,
    grade: params.grade,
    createdAt: params.nowISO,
    coins: 0,
    unlockedLevelByWorld: {
      penjumlahan: startLv,
      perkalian: params.grade === "sd_1_2" ? 1 : Math.min(4, startLv),
      kraepelin: params.grade === "smp" ? 4 : 1,
    },
    unlockedLogikaByGame: {},
    levelProgress: {},
    factStats: {},
    ownedItems: [],
    equipped: {},
    unlockedStickers: [],
    streak: {
      current: 0,
      longest: 0,
      lastDate: null,
      freezesLeft: 1,
      lastFreezeResetWeek: params.weekKey,
    },
    mission: {
      dateKey: params.todayKey,
      questionsAnswered: 0,
      starsEarnedToday: 0,
      worldsPlayedToday: [],
      claimedIds: [],
    },
    playTimeByDate: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

function updateStreakAndMission(
  active: ChildProfile,
  worldId: WorldId,
  questionsCount: number,
  starsEarned: number,
  durationSec: number,
  now: Date
) {
  const todayKey = getLocalDateKey(now);
  const weekKey = getWeekKey(now);

  let freezesLeft = active.streak.freezesLeft;
  let lastFreezeResetWeek = active.streak.lastFreezeResetWeek;
  if (lastFreezeResetWeek !== weekKey) {
    freezesLeft = 1;
    lastFreezeResetWeek = weekKey;
  }

  let streakCur = active.streak.current;
  if (!active.streak.lastDate) {
    streakCur = 1;
  } else {
    const diff = getDayDifference(active.streak.lastDate, todayKey);
    if (diff === 0) {
      streakCur = Math.max(1, streakCur);
    } else if (diff === 1) {
      streakCur += 1;
    } else if (diff === 2 && freezesLeft > 0) {
      freezesLeft -= 1;
      streakCur += 1;
    } else if (diff > 1) {
      streakCur = 1;
    }
  }

  const baseMission =
    active.mission.dateKey === todayKey
      ? active.mission
      : {
          dateKey: todayKey,
          questionsAnswered: 0,
          starsEarnedToday: 0,
          worldsPlayedToday: [] as WorldId[],
          claimedIds: [] as string[],
        };

  const worldsPlayedToday = baseMission.worldsPlayedToday.includes(worldId)
    ? baseMission.worldsPlayedToday
    : [...baseMission.worldsPlayedToday, worldId];

  return {
    streak: {
      current: streakCur,
      longest: Math.max(active.streak.longest, streakCur),
      lastDate: todayKey,
      freezesLeft,
      lastFreezeResetWeek,
    },
    mission: {
      ...baseMission,
      questionsAnswered: baseMission.questionsAnswered + questionsCount,
      starsEarnedToday: baseMission.starsEarnedToday + starsEarned,
      worldsPlayedToday,
    },
    playTimeByDate: {
      ...active.playTimeByDate,
      [todayKey]:
        (active.playTimeByDate[todayKey] ?? 0) +
        Math.max(5, Math.round(durationSec)),
    },
  };
}

export interface RecordLevelInput {
  worldId: ClassicWorldId;
  level: number;
  mode: ModeId;
  isFreePractice: boolean;
  selectedTables?: number[];
  durationSec: number;
  bestCombo: number;
  attempts: AttemptRecord[];
}

export interface RecordKraepelinInput {
  level: number;
  mode: KraepelinModeId;
  laneCount: 5 | 8 | 10;
  laneDurationSec: number;
  laneCorrectCounts: number[];
  laneTotalCounts: number[];
  durationSec: number;
}

export interface RecordLogikaInput {
  gameId: LogikaGameId;
  level: number;
  totalQuestions: number;
  correctFirstTryCount: number;
  maxHintTierUsed: 0 | 1 | 2 | 3;
  durationSec: number;
  featuredSolutionSteps: string[];
  featuredQuestionSummary: string;
  featuredRows?: TimbanganRow[];
  featuredTargetFruit?: FruitKey;
  featuredCorrectAnswer?: string;
}

interface NeoLabV2Store extends NeoLabV2State {
  hydrated: boolean;
  setHydrated: (v: boolean) => void;
  createProfile: (input: {
    nickname: string;
    avatar: AvatarId;
    grade: GradeGroup;
  }) => ChildProfile;
  switchProfile: (profileId: string) => void;
  updateSettings: (partial: Partial<ProfileSettings>) => void;
  toggleTheme: () => void;
  toggleSmartphoneMode: () => void;
  recordLevelCompletion: (input: RecordLevelInput) => SessionResult;
  recordKraepelinCompletion: (
    input: RecordKraepelinInput
  ) => KraepelinSessionResult;
  recordLogikaCompletion: (input: RecordLogikaInput) => LogikaSessionResult;
  claimMission: (missionId: string, rewardCoins: number) => boolean;
  buyOrEquipItem: (
    itemId: string,
    slot: AccessorySlot,
    price: number
  ) => "bought" | "equipped" | "unequipped" | "insufficient";
  setParentPin: (pin: string) => void;
  setDailyLimitMin: (minutes: number) => void;
  resetActiveProfileProgress: () => void;
}

export const selectActiveProfile = (s: NeoLabV2Store): ChildProfile | null => {
  if (!s.activeProfileId) return null;
  return s.profiles[s.activeProfileId] ?? null;
};

export function getTotalStars(profile: ChildProfile | null): number {
  if (!profile) return 0;
  return Object.values(profile.levelProgress).reduce(
    (sum, p) => sum + p.stars,
    0
  );
}

export function getWorldStars(
  profile: ChildProfile | null,
  worldId: ActiveWorldId
): number {
  if (!profile) return 0;
  const prefix = worldId === "logika" ? "logika:" : `${worldId}:`;
  return Object.entries(profile.levelProgress)
    .filter(([key]) => key.startsWith(prefix))
    .reduce((sum, [, val]) => sum + val.stars, 0);
}

export function getLogikaGameStars(
  profile: ChildProfile | null,
  gameId: LogikaGameId
): number {
  if (!profile) return 0;
  const prefix = `logika:${gameId}:`;
  return Object.entries(profile.levelProgress)
    .filter(([key]) => key.startsWith(prefix))
    .reduce((sum, [, val]) => sum + val.stars, 0);
}

function evaluateStickers(
  existing: string[],
  tag: {
    worldId: WorldId;
    level: number;
    starsEarned: number;
    isFreePractice?: boolean;
  }
): { nextStickers: string[]; newlyUnlocked: string[] } {
  const owned = new Set(existing);
  const newlyUnlocked: string[] = [];
  const grant = (id: string) => {
    if (!owned.has(id)) {
      owned.add(id);
      newlyUnlocked.push(id);
    }
  };

  if (!tag.isFreePractice && tag.starsEarned >= 1) {
    if (tag.worldId === "penjumlahan") {
      if (tag.level >= 1) grant("st_tambah_start");
      if (tag.level >= 5) grant("st_tambah_boss1");
      if (tag.level >= 10) grant("st_tambah_boss2");
    }
    if (tag.worldId === "perkalian") {
      if (tag.level >= 1) grant("st_kali_start");
      if (tag.level >= 5) grant("st_kali_boss1");
      if (tag.level >= 10) grant("st_kali_boss2");
    }
    if (tag.worldId === "kraepelin") {
      grant("st_kraepelin_start");
    }
    if (tag.worldId === "logika") {
      grant("st_logika_start");
    }
    if (tag.worldId === "pemrograman") {
      if (tag.level >= 1) grant("st_koding_start");
      if (tag.level >= 10) grant("st_koding_boss");
    }
  }
  if (tag.starsEarned === 3) {
    grant("st_bintang_sempurna");
  }

  return {
    nextStickers: Array.from(owned),
    newlyUnlocked,
  };
}

export const useNeoLabStore = create<NeoLabV2Store>()(
  persist(
    (set, get) => ({
      profiles: {},
      activeProfileId: null,
      parentPin: null,
      dailyLimitMin: 0,
      lastResult: null,
      recentResults: [],
      lastKraepelinResult: null,
      kraepelinHistory: [],
      lastLogikaResult: null,
      hydrated: false,

      setHydrated: (v) => set({ hydrated: v }),

      createProfile: ({ nickname, avatar, grade }) => {
        const now = new Date();
        const id = `anak-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
        const profile = createBlankProfile({
          id,
          nickname: nickname.trim().slice(0, 20) || "Teman Neo",
          avatar,
          grade,
          nowISO: now.toISOString(),
          todayKey: getLocalDateKey(now),
          weekKey: getWeekKey(now),
        });
        set((state) => ({
          profiles: { ...state.profiles, [id]: profile },
          activeProfileId: id,
        }));
        return profile;
      },

      switchProfile: (profileId) =>
        set((state) => {
          if (!state.profiles[profileId]) return state;
          return { activeProfileId: profileId };
        }),

      updateSettings: (partial) =>
        set((state) => {
          const active = selectActiveProfile(state);
          if (!active) return state;
          return {
            profiles: {
              ...state.profiles,
              [active.id]: {
                ...active,
                settings: { ...active.settings, ...partial },
              },
            },
          };
        }),

      toggleTheme: () =>
        set((state) => {
          const active = selectActiveProfile(state);
          if (!active) return state;
          return {
            profiles: {
              ...state.profiles,
              [active.id]: {
                ...active,
                settings: {
                  ...active.settings,
                  theme: active.settings.theme === "light" ? "dark" : "light",
                },
              },
            },
          };
        }),

      toggleSmartphoneMode: () =>
        set((state) => {
          const now = new Date();
          let active = selectActiveProfile(state);
          if (!active) {
            active = createBlankProfile({
              id: "anak-utama",
              nickname: "Penjelajah",
              avatar: "robot_ungu",
              grade: "umum",
              nowISO: now.toISOString(),
              todayKey: getLocalDateKey(now),
              weekKey: getWeekKey(now),
            });
          }
          const nextMode = !(active.settings.smartphoneMode ?? false);
          return {
            profiles: {
              ...state.profiles,
              [active.id]: {
                ...active,
                settings: {
                  ...active.settings,
                  smartphoneMode: nextMode,
                },
              },
            },
            activeProfileId: active.id,
          };
        }),

      recordLevelCompletion: (input) => {
        const state = get();
        const now = new Date();
        const nowISO = now.toISOString();
        const todayKey = getLocalDateKey(now);
        const weekKey = getWeekKey(now);

        let active = selectActiveProfile(state);
        if (!active) {
          active = createBlankProfile({
            id: "anak-utama",
            nickname: "Penjelajah",
            avatar: "robot_ungu",
            grade: "umum",
            nowISO,
            todayKey,
            weekKey,
          });
        }

        const worldConfig = getWorldById(input.worldId);
        const levelCfg = worldConfig?.levels.find(
          (l) => l.level === input.level
        );
        const targetAvgMs = levelCfg?.targetAvgMs ?? 5500;

        const totalQuestions = input.attempts.length;
        const correctCount = input.attempts.filter((a) => a.correct).length;
        const accuracy =
          totalQuestions > 0
            ? Math.round((correctCount / totalQuestions) * 100)
            : 0;
        const avgTimeMs =
          totalQuestions > 0
            ? Math.round(
                input.attempts.reduce((sum, a) => sum + a.timeMs, 0) /
                  totalQuestions
              )
            : 0;

        const starsEarned = computeStarsEarned(
          input.attempts,
          targetAvgMs,
          input.mode === "santai"
        );
        const coinsEarned = computeCoinsEarned(correctCount, starsEarned);

        const nextLevelProgress = { ...active.levelProgress };
        let unlockedNextLevel = false;
        const nextUnlockedByWorld = { ...(active.unlockedLevelByWorld ?? {}) };

        if (!input.isFreePractice && starsEarned >= 1) {
          const key = `${input.worldId}:${input.level}`;
          const prev = nextLevelProgress[key];
          nextLevelProgress[key] = {
            stars: Math.max(prev?.stars ?? 0, starsEarned),
            bestTimeMs:
              prev?.bestTimeMs != null
                ? Math.min(prev.bestTimeMs, avgTimeMs)
                : avgTimeMs,
            bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
          };
          const currentMax = nextUnlockedByWorld[input.worldId] ?? 1;
          if (input.level >= currentMax && input.level < 10) {
            nextUnlockedByWorld[input.worldId] = input.level + 1;
            unlockedNextLevel = true;
          }
        }

        const nextFactStats: Record<string, FactStat> = { ...active.factStats };
        const missedSet = new Set<string>();
        for (const att of input.attempts) {
          const statKey = `${input.worldId}:${att.factKey}`;
          const existing = nextFactStats[statKey];
          const prevInterval = existing?.intervalDays ?? 1;
          let nextInterval = 1;
          if (att.correct) {
            const idx = REVIEW_INTERVALS_DAYS.findIndex(
              (d) => d >= prevInterval
            );
            const nextIdx =
              idx === -1
                ? REVIEW_INTERVALS_DAYS.length - 1
                : Math.min(REVIEW_INTERVALS_DAYS.length - 1, idx + 1);
            nextInterval = REVIEW_INTERVALS_DAYS[nextIdx];
          } else {
            missedSet.add(
              input.worldId === "perkalian"
                ? att.factKey.replace("x", "×")
                : att.factKey
            );
          }
          const nextReview = new Date(now);
          nextReview.setDate(nextReview.getDate() + nextInterval);
          nextFactStats[statKey] = {
            factKey: att.factKey,
            worldId: input.worldId,
            correct: (existing?.correct ?? 0) + (att.correct ? 1 : 0),
            wrong: (existing?.wrong ?? 0) + (att.correct ? 0 : 1),
            totalTimeMs: (existing?.totalTimeMs ?? 0) + att.timeMs,
            lastPracticedAt: nowISO,
            nextReviewAt: nextReview.toISOString(),
            intervalDays: nextInterval,
          };
        }

        const { nextStickers, newlyUnlocked } = evaluateStickers(
          active.unlockedStickers,
          {
            worldId: input.worldId,
            level: input.level,
            starsEarned,
            isFreePractice: input.isFreePractice,
          }
        );

        const shared =
          totalQuestions > 0
            ? updateStreakAndMission(
                active,
                input.worldId,
                totalQuestions,
                starsEarned,
                input.durationSec,
                now
              )
            : {
                streak: active.streak,
                mission: active.mission,
                playTimeByDate: active.playTimeByDate,
              };

        const updatedProfile: ChildProfile = {
          ...active,
          coins: active.coins + coinsEarned,
          unlockedLevelByWorld: nextUnlockedByWorld,
          levelProgress: nextLevelProgress,
          factStats: nextFactStats,
          unlockedStickers: nextStickers,
          ...shared,
        };

        const result: SessionResult = {
          id: `res-${Date.now().toString(36)}`,
          profileId: updatedProfile.id,
          worldId: input.worldId,
          level: input.level,
          mode: input.mode,
          isFreePractice: input.isFreePractice,
          selectedTables: input.selectedTables,
          dateISO: nowISO,
          totalQuestions,
          correctCount,
          accuracy,
          avgTimeMs,
          durationSec: input.durationSec,
          starsEarned,
          coinsEarned,
          bestCombo: input.bestCombo,
          struggledFacts: Array.from(missedSet).slice(0, 4),
          unlockedNextLevel,
          unlockedStickers: newlyUnlocked,
          attempts: input.attempts,
        };

        set({
          profiles: { ...state.profiles, [updatedProfile.id]: updatedProfile },
          activeProfileId: updatedProfile.id,
          lastResult: result,
          recentResults: [result, ...state.recentResults].slice(0, 40),
        });
        return result;
      },

      recordKraepelinCompletion: (input) => {
        const state = get();
        const now = new Date();
        const nowISO = now.toISOString();
        const todayKey = getLocalDateKey(now);
        const weekKey = getWeekKey(now);

        let active = selectActiveProfile(state);
        if (!active) {
          active = createBlankProfile({
            id: "anak-utama",
            nickname: "Penjelajah",
            avatar: "robot_ungu",
            grade: "umum",
            nowISO,
            todayKey,
            weekKey,
          });
        }

        const totalAnswered = input.laneTotalCounts.reduce((a, b) => a + b, 0);
        const totalCorrect = input.laneCorrectCounts.reduce((a, b) => a + b, 0);
        const accuracy =
          totalAnswered > 0
            ? Math.round((totalCorrect / totalAnswered) * 100)
            : 0;
        const avgPerLane = Number(
          (totalCorrect / Math.max(1, input.laneCount)).toFixed(1)
        );

        const curve = analyzeKraepelinCurve(input.laneCorrectCounts);

        const hasAnswers = totalAnswered > 0;
        const starsEarned = !hasAnswers
          ? 0
          : accuracy >= 90 && avgPerLane >= 6
            ? 3
            : accuracy >= 78
              ? 2
              : 1;
        const coinsEarned = hasAnswers
          ? totalCorrect + (starsEarned === 3 ? 20 : starsEarned === 2 ? 12 : 6)
          : 0;

        const prevSameProfile = state.kraepelinHistory.find(
          (h) => h.profileId === active.id
        );
        const prevSessionDiffPerLane = prevSameProfile
          ? Number((avgPerLane - prevSameProfile.avgPerLane).toFixed(1))
          : null;
        const prevSessionDiffAccuracy = prevSameProfile
          ? accuracy - prevSameProfile.accuracy
          : null;

        const nextLevelProgress = { ...active.levelProgress };
        let nextUnlockedByWorld = active.unlockedLevelByWorld;
        let nextStickers = active.unlockedStickers;
        let shared = {
          streak: active.streak,
          mission: active.mission,
          playTimeByDate: active.playTimeByDate,
        };

        if (hasAnswers) {
          const key = `kraepelin:${input.level}`;
          const prevProg = nextLevelProgress[key];
          nextLevelProgress[key] = {
            stars: Math.max(prevProg?.stars ?? 0, starsEarned),
            bestTimeMs: null,
            bestAccuracy: Math.max(prevProg?.bestAccuracy ?? 0, accuracy),
          };

          nextUnlockedByWorld = {
            ...(active.unlockedLevelByWorld ?? {}),
            kraepelin: Math.max(
              active.unlockedLevelByWorld?.kraepelin ?? 1,
              input.level < 10 ? input.level + 1 : 10
            ),
          };

          nextStickers = evaluateStickers(active.unlockedStickers, {
            worldId: "kraepelin",
            level: input.level,
            starsEarned,
          }).nextStickers;

          shared = updateStreakAndMission(
            active,
            "kraepelin",
            totalAnswered,
            starsEarned,
            input.durationSec,
            now
          );
        }

        const updatedProfile: ChildProfile = {
          ...active,
          coins: active.coins + coinsEarned,
          unlockedLevelByWorld: nextUnlockedByWorld,
          levelProgress: nextLevelProgress,
          unlockedStickers: nextStickers,
          ...shared,
        };

        const result: KraepelinSessionResult = {
          id: `kr-${Date.now().toString(36)}`,
          profileId: updatedProfile.id,
          level: input.level,
          mode: input.mode,
          laneCount: input.laneCount,
          laneDurationSec: input.laneDurationSec,
          dateISO: nowISO,
          laneCorrectCounts: input.laneCorrectCounts,
          laneTotalCounts: input.laneTotalCounts,
          totalAnswered,
          totalCorrect,
          accuracy,
          avgPerLane,
          stabilityLabel: curve.stabilityLabel,
          bestLaneNumber: curve.bestLaneNumber,
          bestLaneCorrect: curve.bestLaneCorrect,
          endLaneDropped: curve.endLaneDropped,
          starsEarned,
          coinsEarned,
          prevSessionDiffPerLane,
          prevSessionDiffAccuracy,
        };

        set({
          profiles: { ...state.profiles, [updatedProfile.id]: updatedProfile },
          activeProfileId: updatedProfile.id,
          lastKraepelinResult: result,
          kraepelinHistory: hasAnswers
            ? [result, ...state.kraepelinHistory].slice(0, 20)
            : state.kraepelinHistory,
        });
        return result;
      },

      recordLogikaCompletion: (input) => {
        const state = get();
        const now = new Date();
        const nowISO = now.toISOString();
        const todayKey = getLocalDateKey(now);
        const weekKey = getWeekKey(now);

        let active = selectActiveProfile(state);
        if (!active) {
          active = createBlankProfile({
            id: "anak-utama",
            nickname: "Penjelajah",
            avatar: "robot_ungu",
            grade: "umum",
            nowISO,
            todayKey,
            weekKey,
          });
        }

        const starsEarned =
          input.maxHintTierUsed === 0
            ? 3
            : input.maxHintTierUsed <= 2
              ? 2
              : 1;
        const coinsEarned = input.totalQuestions * 3 + starsEarned * 6;

        const nextLevelProgress = { ...active.levelProgress };
        const key = `logika:${input.gameId}:${input.level}`;
        const prev = nextLevelProgress[key];
        nextLevelProgress[key] = {
          stars: Math.max(prev?.stars ?? 0, starsEarned),
          bestTimeMs: null,
          bestAccuracy: Math.max(
            prev?.bestAccuracy ?? 0,
            Math.round(
              (input.correctFirstTryCount / Math.max(1, input.totalQuestions)) *
                100
            )
          ),
        };

        const unlockedLogika = {
          ...(active.unlockedLogikaByGame ?? {}),
          [input.gameId]: Math.max(
            active.unlockedLogikaByGame?.[input.gameId] ?? 1,
            input.level < 10 ? input.level + 1 : 10
          ),
        };

        const { nextStickers } = evaluateStickers(active.unlockedStickers, {
          worldId: "logika",
          level: input.level,
          starsEarned,
        });

        const shared = updateStreakAndMission(
          active,
          "logika",
          input.totalQuestions,
          starsEarned,
          input.durationSec,
          now
        );

        const updatedProfile: ChildProfile = {
          ...active,
          coins: active.coins + coinsEarned,
          unlockedLogikaByGame: unlockedLogika,
          levelProgress: nextLevelProgress,
          unlockedStickers: nextStickers,
          ...shared,
        };

        const result: LogikaSessionResult = {
          id: `lg-${Date.now().toString(36)}`,
          profileId: updatedProfile.id,
          gameId: input.gameId,
          level: input.level,
          dateISO: nowISO,
          totalQuestions: input.totalQuestions,
          correctFirstTryCount: input.correctFirstTryCount,
          maxHintTierUsed: input.maxHintTierUsed,
          starsEarned,
          coinsEarned,
          durationSec: input.durationSec,
          featuredSolutionSteps: input.featuredSolutionSteps,
          featuredQuestionSummary: input.featuredQuestionSummary,
          featuredRows: input.featuredRows,
          featuredTargetFruit: input.featuredTargetFruit,
          featuredCorrectAnswer: input.featuredCorrectAnswer,
        };

        set({
          profiles: { ...state.profiles, [updatedProfile.id]: updatedProfile },
          activeProfileId: updatedProfile.id,
          lastLogikaResult: result,
        });
        return result;
      },

      claimMission: (missionId, rewardCoins) => {
        const state = get();
        const active = selectActiveProfile(state);
        if (!active) return false;
        const todayKey = getLocalDateKey();
        if (active.mission.dateKey !== todayKey) return false;
        if (active.mission.claimedIds.includes(missionId)) return false;

        set({
          profiles: {
            ...state.profiles,
            [active.id]: {
              ...active,
              coins: active.coins + rewardCoins,
              mission: {
                ...active.mission,
                claimedIds: [...active.mission.claimedIds, missionId],
              },
            },
          },
        });
        return true;
      },

      buyOrEquipItem: (itemId, slot, price) => {
        const state = get();
        const active = selectActiveProfile(state);
        if (!active) return "insufficient";

        const isOwned = active.ownedItems.includes(itemId);
        const isEquipped = active.equipped[slot] === itemId;

        if (isOwned) {
          const nextEquipped = { ...active.equipped };
          if (isEquipped) {
            delete nextEquipped[slot];
          } else {
            nextEquipped[slot] = itemId;
          }
          set({
            profiles: {
              ...state.profiles,
              [active.id]: { ...active, equipped: nextEquipped },
            },
          });
          return isEquipped ? "unequipped" : "equipped";
        }

        if (active.coins < price) return "insufficient";

        set({
          profiles: {
            ...state.profiles,
            [active.id]: {
              ...active,
              coins: active.coins - price,
              ownedItems: [...active.ownedItems, itemId],
              equipped: { ...active.equipped, [slot]: itemId },
            },
          },
        });
        return "bought";
      },

      setParentPin: (pin) => set({ parentPin: pin }),
      setDailyLimitMin: (minutes) => set({ dailyLimitMin: minutes }),

      resetActiveProfileProgress: () =>
        set((state) => {
          const active = selectActiveProfile(state);
          if (!active) return state;
          const now = new Date();
          const fresh = createBlankProfile({
            id: active.id,
            nickname: active.nickname,
            avatar: active.avatar,
            grade: active.grade,
            nowISO: now.toISOString(),
            todayKey: getLocalDateKey(now),
            weekKey: getWeekKey(now),
          });
          fresh.settings = active.settings;
          return {
            profiles: { ...state.profiles, [active.id]: fresh },
            lastResult: null,
            recentResults: state.recentResults.filter(
              (r) => r.profileId !== active.id
            ),
            lastKraepelinResult: null,
            kraepelinHistory: state.kraepelinHistory.filter(
              (h) => h.profileId !== active.id
            ),
            lastLogikaResult: null,
          };
        }),
    }),
    {
      name: "neolab-v2-storage",
      version: 2,
      migrate: (persistedState, version) => {
        const state = persistedState as Partial<NeoLabV2State> | undefined;
        if (!state?.profiles) {
          return persistedState as NeoLabV2State;
        }
        if (version < 2) {
          const profiles: Record<string, ChildProfile> = {};
          for (const [id, profile] of Object.entries(state.profiles)) {
            profiles[id] = {
              ...profile,
              settings: { ...profile.settings, musicEnabled: true },
            };
          }
          return { ...state, profiles } as NeoLabV2State;
        }
        return persistedState as NeoLabV2State;
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
