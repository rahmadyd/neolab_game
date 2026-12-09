import type {
  AvatarId,
  ClassicWorldId,
  GradeGroup,
  LogikaGameDef,
  ModeDefinition,
  ShopItem,
  StickerDef,
  WorldConfig,
  WorldLevelConfig,
} from "@/types/neolab";

function buildStandardLevels(
  titles: { title: string; desc: string; bossName?: string }[],
  durationSec = 60,
  targetAvgMs = 6000
): WorldLevelConfig[] {
  return titles.map((t, i) => {
    const lv = i + 1;
    const isBoss = lv === 5 || lv === 10;
    return {
      level: lv,
      title: t.title,
      description: t.desc,
      isBoss,
      bossName: t.bossName,
      questionCount: isBoss ? 12 : 10,
      durationSec: isBoss ? durationSec + 15 : durationSec,
      targetAvgMs,
    };
  });
}

export const WORLDS: WorldConfig[] = [
  {
    id: "penjumlahan",
    name: "Penjumlahan",
    operationLabel: "Tambah Cepat",
    symbol: "+",
    color: "#2ED573",
    darkTextOnColor: "#0D2B19",
    available: true,
    rivalName: "Tambah-Bot",
    levels: [
      { level: 1, title: "Pantai Angka Kecil", description: "1 digit + 1 digit (hasil s.d. 10)", isBoss: false, questionCount: 10, durationSec: 60, targetAvgMs: 5500 },
      { level: 2, title: "Jembatan Sepuluh", description: "1 digit + 1 digit (hasil s.d. 20)", isBoss: false, questionCount: 10, durationSec: 60, targetAvgMs: 5500 },
      { level: 3, title: "Bukit Puluhan", description: "2 digit + 1 digit tanpa menyimpan", isBoss: false, questionCount: 10, durationSec: 60, targetAvgMs: 5500 },
      { level: 4, title: "Lembah Simpan Satu", description: "2 digit + 1 digit dengan menyimpan", isBoss: false, questionCount: 12, durationSec: 60, targetAvgMs: 5500 },
      { level: 5, title: "Bos Pulau Tambah I", description: "Tantangan cepat + soal cerita Neo", isBoss: true, bossName: "Kepiting Tambah", questionCount: 12, durationSec: 70, targetAvgMs: 6000 },
      { level: 6, title: "Desa Kembar Puluhan", description: "2 digit + 2 digit tanpa menyimpan", isBoss: false, questionCount: 12, durationSec: 60, targetAvgMs: 5500 },
      { level: 7, title: "Menara Simpanan", description: "2 digit + 2 digit dengan menyimpan (ringan)", isBoss: false, questionCount: 12, durationSec: 65, targetAvgMs: 6000 },
      { level: 8, title: "Gua Hitung Cepat", description: "2 digit + 2 digit dengan menyimpan (penuh)", isBoss: false, questionCount: 12, durationSec: 65, targetAvgMs: 6200 },
      { level: 9, title: "Puncak Ratusan", description: "3 digit + 3 digit", isBoss: false, questionCount: 12, durationSec: 75, targetAvgMs: 7000 },
      { level: 10, title: "Bos Besar Pulau Tambah", description: "Soal cerita Neo + penjumlahan bertingkat", isBoss: true, bossName: "Raja Robot Tambah", questionCount: 14, durationSec: 80, targetAvgMs: 7200 },
    ],
  },
  {
    id: "perkalian",
    name: "Perkalian",
    operationLabel: "Kali Cepat",
    symbol: "×",
    color: "#FF9F43",
    darkTextOnColor: "#2B1704",
    available: true,
    rivalName: "Kali-Bot",
    levels: [
      { level: 1, title: "Kaki Gunung 2, 5, 10", description: "Tabel perkalian 2, 5, dan 10", isBoss: false, questionCount: 10, durationSec: 60, targetAvgMs: 5000 },
      { level: 2, title: "Jalur Tiga & Empat", description: "Tabel perkalian 3 dan 4", isBoss: false, questionCount: 10, durationSec: 60, targetAvgMs: 5200 },
      { level: 3, title: "Tebing Enam & Tujuh", description: "Tabel perkalian 6 dan 7", isBoss: false, questionCount: 12, durationSec: 60, targetAvgMs: 5400 },
      { level: 4, title: "Puncak Delapan & Sembilan", description: "Tabel perkalian 8 dan 9", isBoss: false, questionCount: 12, durationSec: 60, targetAvgMs: 5500 },
      { level: 5, title: "Bos Gunung Kali I", description: "Campuran tabel 2 sampai 10", isBoss: true, bossName: "Monster Kali-Bot", questionCount: 14, durationSec: 70, targetAvgMs: 5500 },
      { level: 6, title: "Lereng Sebelas & Dua Belas", description: "Tabel perkalian 11 dan 12", isBoss: false, questionCount: 12, durationSec: 65, targetAvgMs: 6000 },
      { level: 7, title: "Awan Puluhan Ringan", description: "2 digit × 1 digit tanpa menyimpan", isBoss: false, questionCount: 12, durationSec: 65, targetAvgMs: 6500 },
      { level: 8, title: "Kawah Simpanan", description: "2 digit × 1 digit dengan menyimpan", isBoss: false, questionCount: 12, durationSec: 70, targetAvgMs: 7000 },
      { level: 9, title: "Puncak Kembar", description: "2 digit × 2 digit sederhana", isBoss: false, questionCount: 10, durationSec: 80, targetAvgMs: 8500 },
      { level: 10, title: "Bos Besar Gunung Kali", description: "Campuran perkalian & soal cerita Neo", isBoss: true, bossName: "Golem Kali", questionCount: 14, durationSec: 85, targetAvgMs: 7800 },
    ],
  },
  {
    id: "pengurangan",
    name: "Pengurangan",
    operationLabel: "Kurang Cepat",
    symbol: "−",
    color: "#54A0FF",
    darkTextOnColor: "#0A203E",
    available: true,
    rivalName: "Kurang-Bot",
    levels: buildStandardLevels([
      { title: "Sungai Kecil", desc: "Pengurangan angka s.d. 10" },
      { title: "Padang Dua Puluh", desc: "Pengurangan angka s.d. 20" },
      { title: "Bukit Puluhan", desc: "2 digit - 1 digit tanpa meminjam" },
      { title: "Jembatan Pinjam", desc: "2 digit - 1 digit dengan meminjam" },
      { title: "Bos Lembah Kurang I", desc: "Campuran cepat + cerita Neo", bossName: "Kurang-Bot I" },
      { title: "Desa Selisih", desc: "2 digit - 2 digit tanpa meminjam" },
      { title: "Goa Pinjam Satu", desc: "2 digit - 2 digit dengan meminjam" },
      { title: "Tebing Selisih", desc: "Pengurangan 2 digit penuh" },
      { title: "Puncak Ratusan", desc: "3 digit - 2/3 digit" },
      { title: "Bos Besar Lembah Kurang", desc: "Tantangan penutup Lembah Kurang", bossName: "Raja Kurang" },
    ]),
  },
  {
    id: "pembagian",
    name: "Pembagian",
    operationLabel: "Bagi Cepat",
    symbol: "÷",
    color: "#A29BFE",
    darkTextOnColor: "#1D1947",
    available: true,
    rivalName: "Bagi-Bot",
    levels: buildStandardLevels([
      { title: "Pohon Bagi 2 & 5", desc: "Pembagian dasar oleh 2, 5, dan 10" },
      { title: "Jalur Bagi 3 & 4", desc: "Pembagian dasar oleh 3 dan 4" },
      { title: "Sungai Bagi 6 & 7", desc: "Pembagian dasar oleh 6 dan 7" },
      { title: "Rimba Bagi 8 & 9", desc: "Pembagian dasar oleh 8 dan 9" },
      { title: "Bos Hutan Bagi I", desc: "Campuran pembagian 2 s.d. 10", bossName: "Bagi-Bot I" },
      { title: "Pohon 11 & 12", desc: "Pembagian dengan faktor 11 dan 12" },
      { title: "Bukit Puluhan", desc: "2 digit ÷ 1 digit bersih" },
      { title: "Lembah Ratusan", desc: "3 digit ÷ 1 digit" },
      { title: "Ngarai Pembagi", desc: "3 digit ÷ 2 digit sederhana" },
      { title: "Bos Besar Hutan Bagi", desc: "Campuran pembagian & cerita Neo", bossName: "Raja Bagi" },
    ]),
  },
  {
    id: "kraepelin",
    name: "Kraepelin",
    operationLabel: "Konsentrasi & Tangga Hitung",
    symbol: "⇅",
    color: "#5F6CFF",
    darkTextOnColor: "#FFFFFF",
    available: true,
    rivalName: "Tangga-Bot",
    levels: [
      { level: 1, title: "Lantai Dasar 0-5", description: "Angka 0-5, kolom pendek, tempo santai", isBoss: false, questionCount: 10, durationSec: 35, targetAvgMs: 3500 },
      { level: 2, title: "Tangga Satu Digit", description: "Angka 0-5, lajur 35 detik", isBoss: false, questionCount: 12, durationSec: 35, targetAvgMs: 3200 },
      { level: 3, title: "Balkon Ritme", description: "Angka 0-5 lebih panjang, jaga ketelitian", isBoss: false, questionCount: 14, durationSec: 32, targetAvgMs: 3000 },
      { level: 4, title: "Menara Angka 0-9", description: "Angka 0-9 penuh, 30 detik per lajur", isBoss: false, questionCount: 18, durationSec: 30, targetAvgMs: 2800 },
      { level: 5, title: "Bos Tangga Neo I", description: "Uji ketahanan angka 0-9 bergantian", isBoss: true, bossName: "Menara-Bot", questionCount: 20, durationSec: 30, targetAvgMs: 2600 },
      { level: 6, title: "Lajur Stabil", description: "Latih kestabilan tiap pindah kolom", isBoss: false, questionCount: 20, durationSec: 30, targetAvgMs: 2500 },
      { level: 7, title: "Kraepelin Kurang", description: "Selisih dua angka bertetangga", isBoss: false, questionCount: 18, durationSec: 30, targetAvgMs: 2800 },
      { level: 8, title: "Campur Tambah-Kurang", description: "Operasi tambah dan kurang bergantian", isBoss: false, questionCount: 20, durationSec: 30, targetAvgMs: 2800 },
      { level: 9, title: "Kraepelin Kali", description: "Ambil angka satuan hasil perkalian", isBoss: false, questionCount: 18, durationSec: 28, targetAvgMs: 3000 },
      { level: 10, title: "Bos Lajur Cepat", description: "Campuran cepat penutup Menara Kraepelin", isBoss: true, bossName: "Kilat-Menara", questionCount: 22, durationSec: 25, targetAvgMs: 2400 },
    ],
  },
  {
    id: "logika",
    name: "Logika",
    operationLabel: "Penalaran & Teka-teki",
    symbol: "⚖",
    color: "#F9CA24",
    darkTextOnColor: "#2D2506",
    available: true,
    rivalName: "Nalar-Bot",
    levels: Array.from({ length: 10 }, (_, idx) => ({
      level: idx + 1,
      title: `Tantangan Logika ${idx + 1}`,
      description: "Latih nalar tanpa timer ketat",
      isBoss: idx + 1 === 5 || idx + 1 === 10,
      questionCount: 5,
      durationSec: 0,
      targetAvgMs: 8000,
    })),
  },
  {
    id: "pemrograman",
    name: "Pemrograman",
    operationLabel: "Logika Pemrograman",
    symbol: ">_",
    color: "#00B894",
    darkTextOnColor: "#04241C",
    available: true,
    rivalName: "Kode-Bot",
    levels: buildStandardLevels(
      [
        { title: "Urutan Perintah", desc: "Jalankan baris kode dari atas ke bawah" },
        { title: "Variabel Berubah", desc: "Simpan dan ganti nilai variabel" },
        { title: "Tukar Nilai", desc: "Tukar isi dua variabel dengan bantuan t" },
        { title: "Cabang Jika", desc: "Pilih hasil dari kondisi benar atau salah" },
        { title: "Bos Algoritma I", desc: "Gabungan urutan dan cabang", bossName: "Kode-Bot I" },
        { title: "Jika Genap", desc: "Kondisi bilangan genap dan ganjil" },
        { title: "Ulangi Perintah", desc: "Loop sederhana menambah nilai" },
        { title: "Hitung Total", desc: "Akumulasi nilai di dalam loop" },
        { title: "Sisa Bagi", desc: "Operator modulo untuk sisa pembagian" },
        { title: "Bos Kode Akhir", desc: "Loop dan kondisi dalam satu program", bossName: "Raja Algoritma" },
      ],
      120,
      12000
    ),
  },
  {
    id: "pecahan",
    name: "Pecahan",
    operationLabel: "Bagian dari Bilangan",
    symbol: "½",
    color: "#FF6B81",
    darkTextOnColor: "#2D0A10",
    available: true,
    rivalName: "Pecah-Bot",
    levels: buildStandardLevels([
      { title: "Separuh & Seperempat", desc: "1/2 dan 1/4 dari bilangan kecil" },
      { title: "Pecahan Sepertiga", desc: "1/3 dan 2/3 dari kelipatan 3" },
      { title: "Seperlima Ceria", desc: "1/5 sampai 4/5 dari kelipatan 5" },
      { title: "Pecahan Senilai", desc: "Sederhanakan & hitung bagian utuh" },
      { title: "Bos Kota Pecahan I", desc: "Tantangan pecahan dasar + cerita", bossName: "Pecah-Bot I" },
      { title: "Perbandingan Bagian", desc: "Bagian pecahan dari bilangan puluhan" },
      { title: "Seperenam & Seperdelapan", desc: "Bagian 1/6 dan 1/8 dari total" },
      { title: "Pecahan Campuran", desc: "Gabungan satuan utuh dan pecahan" },
      { title: "Kelipatan Ratusan", desc: "Hitung pecahan dari ratusan" },
      { title: "Bos Besar Kota Pecahan", desc: "Campuran pecahan penutup kota", bossName: "Raja Pecahan" },
    ], 70, 6800),
  },
  {
    id: "persen",
    name: "Persen",
    operationLabel: "Persen & Desimal",
    symbol: "%",
    color: "#00CEC9",
    darkTextOnColor: "#072928",
    available: true,
    rivalName: "Persen-Bot",
    levels: buildStandardLevels([
      { title: "Sepuluh & Lima Puluh", desc: "10% dan 50% dari angka bulat" },
      { title: "Seperempat Pantai", desc: "25% dan 75% dari kelipatan 4" },
      { title: "Kelipatan Dua Puluh", desc: "20%, 40%, 60%, 80%" },
      { title: "Diskon Ceria", desc: "Hitung potongan persen sederhana" },
      { title: "Bos Pantai Persen I", desc: "Campuran persen dasar + cerita", bossName: "Persen-Bot I" },
      { title: "Persen Kelipatan 5", desc: "5%, 15%, 35% dari ratusan" },
      { title: "Kali Desimal Ringan", desc: "0,5 atau 0,25 dikalikan bilangan bulat" },
      { title: "Persen Penuh", desc: "Berbagai persentase dari 200-500" },
      { title: "Perbandingan Nilai", desc: "Persen bertahap pada soal cerita" },
      { title: "Bos Besar Pantai Persen", desc: "Ujian persen & desimal penuh", bossName: "Raja Persen" },
    ], 70, 6800),
  },
  {
    id: "bulat",
    name: "Bilangan Bulat",
    operationLabel: "Plus-Minus",
    symbol: "±",
    color: "#74B9FF",
    darkTextOnColor: "#0A203E",
    available: true,
    rivalName: "Kutub-Bot",
    levels: buildStandardLevels([
      { title: "Suhu Nol Derajat", desc: "Tambah dan kurang menyeberangi nol" },
      { title: "Langkah Mundur", desc: "Penjumlahan dengan bilangan negatif" },
      { title: "Selisih Kutub", desc: "Pengurangan bilangan positif dan negatif" },
      { title: "Dua Tanda Minus", desc: "Kurang negatif menjadi tambah" },
      { title: "Bos Kutub I", desc: "Campuran tambah-kurang negatif", bossName: "Kutub-Bot I" },
      { title: "Kali Tanda Berbeda", desc: "Perkalian positif dan negatif" },
      { title: "Negatif Kali Negatif", desc: "Dua minus menghasilkan plus" },
      { title: "Bagi Bilangan Bulat", desc: "Pembagian bertanda positif/negatif" },
      { title: "Operasi Campuran", desc: "Dua langkah hitung bertanda" },
      { title: "Bos Besar Kutub", desc: "Tantangan penuh bilangan bulat", bossName: "Raja Kutub" },
    ], 70, 6800),
  },
  {
    id: "pangkat",
    name: "Pangkat",
    operationLabel: "Pangkat & Akar",
    symbol: "x²",
    color: "#FD79A8",
    darkTextOnColor: "#330B1B",
    available: true,
    rivalName: "Galaksi-Bot",
    levels: buildStandardLevels([
      { title: "Kuadrat Kecil", desc: "Pangkat dua dari 1 sampai 6" },
      { title: "Kuadrat Sepuluh", desc: "Pangkat dua dari 7 sampai 12" },
      { title: "Akar Dasar", desc: "Akar kuadrat sampai √100" },
      { title: "Pangkat Tiga", desc: "Kubik dari 1 sampai 5" },
      { title: "Bos Galaksi I", desc: "Campuran kuadrat dan akar", bossName: "Galaksi-Bot I" },
      { title: "Kuadrat Belasan", desc: "13² sampai 20²" },
      { title: "Akar Ratusan", desc: "Akar dari 121 sampai 400" },
      { title: "Operasi Kuadrat", desc: "Penjumlahan dan pengurangan pangkat" },
      { title: "Pangkat Dua & Tiga", desc: "Kombinasi x² dan x³" },
      { title: "Bos Besar Galaksi", desc: "Ujian penuh pangkat dan akar", bossName: "Raja Galaksi" },
    ], 70, 6800),
  },
];

export const LOGIKA_GAMES: LogikaGameDef[] = [
  { id: "timbangan-ajaib", name: "Timbangan Ajaib", description: "Tebak nilai buah di atas timbangan seimbang.", available: true, questionCount: 4 },
  { id: "pola-angka", name: "Pola Angka", description: "Temukan angka yang pas untuk kotak kosong deret.", available: true, questionCount: 5 },
  { id: "kotak-ajaib", name: "Kotak Ajaib", description: "Isi kotak 3x3 agar jumlah tiap baris dan kolom sama.", available: true, questionCount: 4 },
  { id: "sudoku-mini", name: "Sudoku Angka Mini", description: "Lengkapi grid 4x4 dan 6x6 tanpa angka kembar.", available: true, questionCount: 4 },
  { id: "cari-tanda", name: "Cari Tanda", description: "Pilih tanda tambah, kurang, kali, atau bagi yang tepat.", available: true, questionCount: 5 },
  { id: "pohon-angka", name: "Pohon Angka", description: "Hitung nilai cabang dari dua angka di bawahnya.", available: true, questionCount: 5 },
  { id: "teka-teki-cerita", name: "Teka-teki Cerita", description: "Pecahkan soal cerita umur dan jumlah bersama Neo.", available: true, questionCount: 4 },
  { id: "benar-bohong", name: "Benar atau Bohong", description: "Tentukan apakah pernyataan hitung Neo benar atau keliru.", available: true, questionCount: 6 },
  { id: "target-24", name: "Target 24", description: "Gabungkan 4 angka dan operasi hitung agar menjadi 24.", available: true, questionCount: 4 },
  { id: "hitung-kubus", name: "Hitung Kubus", description: "Hitung jumlah balok pada tumpukan 3D sederhana.", available: true, questionCount: 4 },
];

export const MODES: ModeDefinition[] = [
  { id: "kilat", name: "Kilat 60 Detik", shortName: "Kilat", description: "Jawab sebanyak mungkin dengan keypad cepat sebelum waktu habis.", badgeText: "Cepat" },
  { id: "pilih", name: "Pilih Jawaban", shortName: "Pilihan", description: "Pilih 1 dari 4 tombol besar berwarna. Pas untuk pemula semua usia.", badgeText: "Ramah Anak" },
  { id: "hilang", name: "Isi yang Hilang", shortName: "Teka-Teki", description: "Temukan angka yang hilang di dalam persamaan, seperti ? + 5 = 12.", badgeText: "Logika" },
  { id: "santai", name: "Mode Santai", shortName: "Santai", description: "Tanpa timer sama sekali, lengkap dengan tombol Petunjuk dan Kenapa.", badgeText: "Tanpa Timer" },
];

export const AVATARS: { id: AvatarId; label: string; color: string }[] = [
  { id: "robot_ungu", label: "Neo Ungu", color: "#6C5CE7" },
  { id: "kucing_tosca", label: "Kucing Tosca", color: "#00CEC9" },
  { id: "dino_hijau", label: "Dino Hijau", color: "#2ED573" },
  { id: "roket_oranye", label: "Roket Oranye", color: "#FF9F43" },
  { id: "bintang_kuning", label: "Bintang Kuning", color: "#FFD43B" },
  { id: "panda_biru", label: "Panda Biru", color: "#54A0FF" },
];

export const GRADES: { id: GradeGroup; label: string; startLevel: number }[] = [
  { id: "umum", label: "Umum (Semua Usia)", startLevel: 1 },
];

export const SHOP_ITEMS: ShopItem[] = [
  { id: "hat_topi_ilmuwan", slot: "hat", name: "Topi Penjelajah", description: "Topi biru keren untuk petualangan Neo.", price: 35 },
  { id: "hat_mahkota", slot: "hat", name: "Mahkota Bintang", description: "Mahkota emas juara markas.", price: 75 },
  { id: "glasses_bintang", slot: "glasses", name: "Kacamata Pintar", description: "Kacamata bulat penuh gaya.", price: 30 },
  { id: "glasses_visor", slot: "glasses", name: "Visor Siber", description: "Visor tosca neon untuk fokus hitung.", price: 60 },
  { id: "color_tosca", slot: "color", name: "Cat Badan Tosca", description: "Ubah warna badan Neo jadi tosca cerah.", price: 45, previewHex: "#00CEC9" },
  { id: "color_oranye", slot: "color", name: "Cat Badan Oranye", description: "Ubah warna badan Neo jadi oranye ceria.", price: 45, previewHex: "#FF9F43" },
  { id: "bg_luar_angkasa", slot: "bg", name: "Latar Luar Angkasa", description: "Latar markas bertabur bintang.", price: 50 },
];

export const STICKERS: StickerDef[] = [
  { id: "st_tambah_start", name: "Penjelajah Pulau", description: "Selesaikan Level 1 di Pulau Tambah.", worldId: "penjumlahan", color: "#2ED573" },
  { id: "st_tambah_boss1", name: "Penakluk Kepiting", description: "Kalahkan Bos Level 5 Pulau Tambah.", worldId: "penjumlahan", color: "#2ED573" },
  { id: "st_tambah_boss2", name: "Juara Pulau Tambah", description: "Kalahkan Bos Level 10 Pulau Tambah.", worldId: "penjumlahan", color: "#FFD43B" },
  { id: "st_kali_start", name: "Pendaki Gunung Kali", description: "Selesaikan Level 1 di Gunung Kali.", worldId: "perkalian", color: "#FF9F43" },
  { id: "st_kali_boss1", name: "Penakluk Kali-Bot", description: "Kalahkan Bos Level 5 Gunung Kali.", worldId: "perkalian", color: "#FF9F43" },
  { id: "st_kali_boss2", name: "Juara Gunung Kali", description: "Kalahkan Bos Level 10 Gunung Kali.", worldId: "perkalian", color: "#FFD43B" },
  { id: "st_kraepelin_start", name: "Pemanjat Tangga Neo", description: "Selesaikan sesi Menara Kraepelin.", worldId: "kraepelin", color: "#5F6CFF" },
  { id: "st_logika_start", name: "Detektif Kota Logika", description: "Selesaikan teka-teki di Kota Logika.", worldId: "logika", color: "#F9CA24" },
  { id: "st_koding_start", name: "Pemikir Kode", description: "Selesaikan Level 1 di Lab Kode.", worldId: "pemrograman", color: "#00B894" },
  { id: "st_koding_boss", name: "Debugger Cilik", description: "Kalahkan Bos Level 10 Lab Kode.", worldId: "pemrograman", color: "#FFD43B" },
  { id: "st_bintang_sempurna", name: "Kolektor 3 Bintang", description: "Raih 3 bintang di level mana saja.", worldId: "all", color: "#6C5CE7" },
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
