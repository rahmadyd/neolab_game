import type {
  WorldConfig,
  ClassicWorldId,
  LogikaGameDef,
} from "@/types/neolab";
export const WORLDS: WorldConfig[] = [
  {
    id: "penjumlahan",
    name: "Penjumlahan",
    operationLabel: "Tambah Cepat",
    symbol: "+",
    color: "#2ED573",
    darkTextOnColor: "#0D2B19",
    available: true,
  },
  {
    id: "perkalian",
    name: "Perkalian",
    operationLabel: "Kali Cepat",
    symbol: "×",
    color: "#FF9F43",
    darkTextOnColor: "#2B1704",
    available: true,
  },
  {
    id: "pengurangan",
    name: "Pengurangan",
    operationLabel: "Kurang Cepat",
    symbol: "−",
    color: "#54A0FF",
    darkTextOnColor: "#0A203E",
    available: true,
  },
  {
    id: "pembagian",
    name: "Pembagian",
    operationLabel: "Bagi Cepat",
    symbol: "÷",
    color: "#A29BFE",
    darkTextOnColor: "#1D1947",
    available: true,
  },
  {
    id: "kraepelin",
    name: "Kraepelin",
    operationLabel: "Konsentrasi & Tangga Hitung",
    symbol: "⇅",
    color: "#5F6CFF",
    darkTextOnColor: "#FFFFFF",
    available: true,
  },
  {
    id: "logika",
    name: "Logika",
    operationLabel: "Penalaran & Teka-teki",
    symbol: "⚖",
    color: "#F9CA24",
    darkTextOnColor: "#2D2506",
    available: true,
  },
  {
    id: "pemrograman",
    name: "Pemrograman",
    operationLabel: "Logika Pemrograman",
    symbol: ">_",
    color: "#00B894",
    darkTextOnColor: "#04241C",
    available: true,
  },
  {
    id: "pecahan",
    name: "Pecahan",
    operationLabel: "Bagian dari Bilangan",
    symbol: "½",
    color: "#FF6B81",
    darkTextOnColor: "#2D0A10",
    available: true,
  },
  {
    id: "persen",
    name: "Persen",
    operationLabel: "Persen & Desimal",
    symbol: "%",
    color: "#00CEC9",
    darkTextOnColor: "#072928",
    available: true,
  },
  {
    id: "bulat",
    name: "Bilangan Bulat",
    operationLabel: "Plus-Minus",
    symbol: "±",
    color: "#74B9FF",
    darkTextOnColor: "#0A203E",
    available: true,
  },
  {
    id: "pangkat",
    name: "Pangkat",
    operationLabel: "Pangkat & Akar",
    symbol: "x²",
    color: "#FD79A8",
    darkTextOnColor: "#330B1B",
    available: true,
  },
];

export const LOGIKA_GAMES: LogikaGameDef[] = [
  {
    id: "timbangan-ajaib",
    name: "Timbangan Ajaib",
    description: "Tebak nilai buah di atas timbangan seimbang.",
    available: true,
    questionCount: 4,
  },
  {
    id: "pola-angka",
    name: "Pola Angka",
    description: "Temukan angka yang pas untuk kotak kosong deret.",
    available: true,
    questionCount: 5,
  },
  {
    id: "kotak-ajaib",
    name: "Kotak Ajaib",
    description: "Isi kotak 3x3 agar jumlah tiap baris dan kolom sama.",
    available: true,
    questionCount: 4,
  },
  {
    id: "sudoku-mini",
    name: "Sudoku Angka Mini",
    description: "Lengkapi grid 4x4 dan 6x6 tanpa angka kembar.",
    available: true,
    questionCount: 4,
  },
  {
    id: "cari-tanda",
    name: "Cari Tanda",
    description: "Pilih tanda tambah, kurang, kali, atau bagi yang tepat.",
    available: true,
    questionCount: 5,
  },
  {
    id: "pohon-angka",
    name: "Pohon Angka",
    description: "Hitung nilai cabang dari dua angka di bawahnya.",
    available: true,
    questionCount: 5,
  },
  {
    id: "teka-teki-cerita",
    name: "Teka-teki Cerita",
    description: "Pecahkan soal cerita umur dan jumlah bersama Neo.",
    available: true,
    questionCount: 4,
  },
  {
    id: "benar-bohong",
    name: "Benar atau Bohong",
    description: "Tentukan apakah pernyataan hitung Neo benar atau keliru.",
    available: true,
    questionCount: 6,
  },
  {
    id: "target-24",
    name: "Target 24",
    description: "Gabungkan 4 angka dan operasi hitung agar menjadi 24.",
    available: true,
    questionCount: 4,
  },
  {
    id: "hitung-kubus",
    name: "Hitung Kubus",
    description: "Hitung jumlah balok pada tumpukan 3D sederhana.",
    available: true,
    questionCount: 4,
  },
];

export function getWorldById(id: string): WorldConfig | undefined {
  return WORLDS.find((w) => w.id === id);
}

export function isClassicWorldId(id: string): id is ClassicWorldId {
  return (
    id === "penjumlahan" ||
    id === "perkalian" ||
    id === "pengurangan" ||
    id === "pembagian" ||
    id === "pecahan" ||
    id === "persen" ||
    id === "bulat" ||
    id === "pangkat" ||
    id === "pemrograman"
  );
}
