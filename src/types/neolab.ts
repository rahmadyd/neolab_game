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

export type NeoExpression =
  "senang" | "berpikir" | "semangat" | "bangga" | "sedih";

export type AvatarId =
  | "robot_ungu"
  | "kucing_tosca"
  | "dino_hijau"
  | "roket_oranye"
  | "bintang_kuning"
  | "panda_biru";

export type AccessorySlot = "hat" | "glasses" | "color" | "bg";

export interface WorldConfig {
  id: WorldId;
  name: string;
  operationLabel: string;
  symbol: string;
  color: string;
  darkTextOnColor: string;
  available: boolean;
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

  promptTitle: string;
  storyBody?: string;
  rows?: TimbanganRow[];
  targetFruit?: FruitKey;
  fruitValues?: Partial<Record<FruitKey, number>>;
  sequence?: (number | null)[];
  magicGrid?: (number | null)[]; // 9 cells for 3x3
  sudokuGrid?: {
    size: 4 | 6;
    cells: (number | null)[];
    highlightIndex: number;
  };
  pohon?: PohonNodeData;
  expressionPrompt?: string;
  cubeHeights?: number[][]; // 2D height map for Hitung Kubus
  options: string[];
  correctAnswer: string;
  hints: [string, string, string];
  solutionSteps: string[];
}

export interface Settings {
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
