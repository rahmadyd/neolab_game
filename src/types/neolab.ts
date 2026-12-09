export type ClassicWorldId =
  | "penjumlahan"
  | "perkalian"
  | "pengurangan"
  | "pembagian"
  | "pecahan"
  | "persen"
  | "bulat"
  | "pangkat"
  | "pemrograman";

export type WorldId = ClassicWorldId | "kraepelin" | "logika";

export type ActiveWorldId = WorldId;

export type ModeId = "kilat" | "pilih" | "hilang" | "santai";

export type KraepelinModeId = "tangga" | "genap" | "balik";

export type LogikaGameId =
  | "timbangan-ajaib"
  | "pola-angka"
  | "kotak-ajaib"
  | "sudoku-mini"
  | "cari-tanda"
  | "pohon-angka"
  | "teka-teki-cerita"
  | "benar-bohong"
  | "target-24"
  | "hitung-kubus";

export type ActiveLogikaGameId = LogikaGameId;

export type FruitKey = "apel" | "pisang" | "jeruk" | "anggur";

export type GradeGroup = "umum" | "sd_1_2" | "sd_3_4" | "sd_5_6" | "smp";

export type NeoExpression =
  | "senang"
  | "berpikir"
  | "semangat"
  | "bangga"
  | "sedih";

export type AvatarId =
  | "robot_ungu"
  | "kucing_tosca"
  | "dino_hijau"
  | "roket_oranye"
  | "bintang_kuning"
  | "panda_biru";

export type AccessorySlot = "hat" | "glasses" | "color" | "bg";

export interface ShopItem {
  id: string;
  slot: AccessorySlot;
  name: string;
  description: string;
  price: number;
  previewHex?: string;
}

export interface StickerDef {
  id: string;
  name: string;
  description: string;
  worldId: WorldId | "all";
  color: string;
}

export interface WorldLevelConfig {
  level: number;
  title: string;
  description: string;
  isBoss: boolean;
  bossName?: string;
  questionCount: number;
  durationSec: number;
  targetAvgMs: number;
}

export interface WorldConfig {
  id: WorldId;
  name: string;
  operationLabel: string;
  symbol: string;
  color: string;
  darkTextOnColor: string;
  available: boolean;
  rivalName: string;
  levels: WorldLevelConfig[];
}

export interface ModeDefinition {
  id: ModeId;
  name: string;
  shortName: string;
  description: string;
  badgeText: string;
}

export interface LogikaGameDef {
  id: LogikaGameId;
  name: string;
  description: string;
  available: boolean;
  questionCount: number;
}

export interface GeneratedQuestion {
  id: string;
  worldId: ClassicWorldId;
  level: number;
  factKey: string;
  prompt: string;
  storyText?: string;
  inputType: "numeric" | "choice";
  allowNegative?: boolean;
  correctAnswer: string;
  options?: string[];
  hint: string;
  visualExplanation: {
    kind: "addition_blocks" | "multiplication_grid" | "text_steps";
    a: number;
    b: number;
    summary: string;
  };
  expectedDigits?: number;
}

export interface KraepelinLane {
  laneIndex: number;
  digits: number[];
  ops: ("+" | "-" | "×")[];
  expectedAnswers: number[];
}

export interface KraepelinAttempt {
  laneIndex: number;
  pairIndex: number;
  a: number;
  b: number;
  op: "+" | "-" | "×";
  userDigit: number;
  correctDigit: number;
  correct: boolean;
}

export interface KraepelinSessionResult {
  id: string;
  profileId: string;
  level: number;
  mode: KraepelinModeId;
  laneCount: 5 | 8 | 10;
  laneDurationSec: number;
  dateISO: string;
  laneCorrectCounts: number[];
  laneTotalCounts: number[];
  totalAnswered: number;
  totalCorrect: number;
  accuracy: number;
  avgPerLane: number;
  stabilityLabel: "Sangat Stabil" | "Makin Ngebut" | "Perlu Tarik Napas";
  bestLaneNumber: number;
  bestLaneCorrect: number;
  endLaneDropped: boolean;
  starsEarned: number;
  coinsEarned: number;
  prevSessionDiffPerLane: number | null;
  prevSessionDiffAccuracy: number | null;
}

export interface TimbanganRow {
  leftFruits: FruitKey[];
  rightValue: number;
}

export interface PohonNodeData {
  top: number | null;
  left: number | null;
  right: number | null;
  op: "+" | "×";
}

export interface LogikaQuestion {
  id: string;
  gameId: LogikaGameId;
  level: number;
  promptTitle: string;
  storyBody?: string;
  rows?: TimbanganRow[];
  targetFruit?: FruitKey;
  fruitValues?: Partial<Record<FruitKey, number>>;
  sequence?: (number | null)[];
  magicGrid?: (number | null)[]; // 9 cells for 3x3
  sudokuGrid?: { size: 4 | 6; cells: (number | null)[]; highlightIndex: number };
  pohon?: PohonNodeData;
  expressionPrompt?: string;
  cubeHeights?: number[][]; // 2D height map for Hitung Kubus
  options: string[];
  correctAnswer: string;
  hints: [string, string, string];
  solutionSteps: string[];
}

export interface LogikaSessionResult {
  id: string;
  profileId: string;
  gameId: LogikaGameId;
  level: number;
  dateISO: string;
  totalQuestions: number;
  correctFirstTryCount: number;
  maxHintTierUsed: 0 | 1 | 2 | 3;
  starsEarned: number;
  coinsEarned: number;
  durationSec: number;
  featuredSolutionSteps: string[];
  featuredQuestionSummary: string;
  featuredRows?: TimbanganRow[];
  featuredTargetFruit?: FruitKey;
  featuredCorrectAnswer?: string;
}

export interface LevelProgress {
  stars: number; // 0..3
  bestTimeMs: number | null;
  bestAccuracy: number;
}

export interface FactStat {
  factKey: string;
  worldId: ClassicWorldId;
  correct: number;
  wrong: number;
  totalTimeMs: number;
  lastPracticedAt: string;
  nextReviewAt: string;
  intervalDays: number;
}

export interface AttemptRecord {
  id: string;
  factKey: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  correct: boolean;
  timeMs: number;
  usedHint: boolean;
}

export interface SessionResult {
  id: string;
  profileId: string;
  worldId: ClassicWorldId;
  level: number;
  mode: ModeId;
  isFreePractice: boolean;
  selectedTables?: number[];
  dateISO: string;
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  avgTimeMs: number;
  durationSec: number;
  starsEarned: number;
  coinsEarned: number;
  bestCombo: number;
  struggledFacts: string[];
  unlockedNextLevel: boolean;
  unlockedStickers: string[];
  attempts: AttemptRecord[];
}

export interface MissionProgress {
  dateKey: string;
  questionsAnswered: number;
  starsEarnedToday: number;
  worldsPlayedToday: WorldId[];
  claimedIds: string[];
}

export interface ProfileSettings {
  theme: "light" | "dark";
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  smartphoneMode: boolean;
  fontStyle: "standard" | "dyslexic";
  largeFont: boolean;
  reducedMotion: boolean;
  showKeypadOnDesktop: boolean;
}

export interface ChildProfile {
  id: string;
  nickname: string;
  avatar: AvatarId;
  grade: GradeGroup;
  createdAt: string;
  coins: number;
  unlockedLevelByWorld: Partial<Record<WorldId, number>>;
  unlockedLogikaByGame: Partial<Record<LogikaGameId, number>>;
  levelProgress: Record<string, LevelProgress>;
  factStats: Record<string, FactStat>;
  ownedItems: string[];
  equipped: Partial<Record<AccessorySlot, string>>;
  unlockedStickers: string[];
  streak: {
    current: number;
    longest: number;
    lastDate: string | null;
    freezesLeft: number;
    lastFreezeResetWeek: string | null;
  };
  mission: MissionProgress;
  playTimeByDate: Record<string, number>;
  settings: ProfileSettings;
}

export interface NeoLabV2State {
  profiles: Record<string, ChildProfile>;
  activeProfileId: string | null;
  parentPin: string | null;
  dailyLimitMin: number;
  lastResult: SessionResult | null;
  recentResults: SessionResult[];
  lastKraepelinResult: KraepelinSessionResult | null;
  kraepelinHistory: KraepelinSessionResult[];
  lastLogikaResult: LogikaSessionResult | null;
}
