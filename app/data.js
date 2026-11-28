/* DompetKeluarga — data contoh keluarga + state tersimpan.
   Semua angka di sini nyata dan bisa dilacak sumbernya (lihat halaman
   Tips & Sumber). Tidak ada data yang diambil dari jaringan: semua
   tersimpan di file ini dan di localStorage peramban pengguna. */

'use strict';

/* Keluarga contoh: Keluarga Santoso, Jakarta, 4 jiwa.
   Penghasilan = 2 x UMP DKI Jakarta 2026 (Rp 5.729.876). */
const SAMPLE = {
  household: {
    name: 'Keluarga Santoso',
    city: 'Jakarta',
    members: 4,
    month: 'November 2026',
    monthKey: '2026-11'
  },
  incomes: [
    { label: 'Gaji Ayah (UMP DKI Jakarta 2026)', amount: 5729876 },
    { label: 'Gaji Ibu (UMP DKI Jakarta 2026)', amount: 5729876 }
  ],
  /* Anggaran bulanan. Total rencana = total penghasilan. */
  categories: [
    { id: 'makanan',     name: 'Makanan & dapur',      group: 'need',    budget: 2600000, color: '#2f7d4f' },
    { id: 'perumahan',   name: 'Perumahan',            group: 'need',    budget: 2815000, color: '#1e5631' },
    { id: 'transportasi',name: 'Transportasi',         group: 'need',    budget: 2050000, color: '#c47f17' },
    { id: 'pendidikan',  name: 'Pendidikan anak',      group: 'need',    budget: 1000000, color: '#3b6ea5' },
    { id: 'kesehatan',   name: 'Kesehatan',            group: 'need',    budget: 500000,  color: '#7a4a8f' },
    { id: 'tagihan',     name: 'Tagihan & langganan',  group: 'need',    budget: 600000,  color: '#5b7a6a' },
    { id: 'hiburan',     name: 'Hiburan & makan luar', group: 'want',    budget: 700000,  color: '#b8452e' },
    { id: 'tabungan',    name: 'Tabungan & dana darurat', group: 'save', budget: 1194752, color: '#8a6d1b' }
  ],
  /* Pengeluaran nyata November 2026 (31 catatan). Jumlah per kategori
     sama dengan yang ditampilkan di dasbor. */
  expenses: [
    { date: '2026-11-01', cat: 'perumahan',   amount: 1800000, note: 'Kontrakan November' },
    { date: '2026-11-01', cat: 'makanan',     amount: 485000,  note: 'Belanja mingguan pasar' },
    { date: '2026-11-02', cat: 'hiburan',     amount: 320000,  note: 'Makan di luar sekeluarga' },
    { date: '2026-11-03', cat: 'transportasi',amount: 150000,  note: 'Bensin motor' },
    { date: '2026-11-04', cat: 'makanan',     amount: 1120000, note: 'Belanja bulanan supermarket' },
    { date: '2026-11-05', cat: 'pendidikan',  amount: 650000,  note: 'SPP anak pertama' },
    { date: '2026-11-07', cat: 'transportasi',amount: 150000,  note: 'Bensin motor' },
    { date: '2026-11-08', cat: 'makanan',     amount: 460000,  note: 'Belanja mingguan pasar' },
    { date: '2026-11-08', cat: 'pendidikan',  amount: 180000,  note: 'Buku & alat tulis' },
    { date: '2026-11-09', cat: 'hiburan',     amount: 210000,  note: 'Nonton bioskop' },
    { date: '2026-11-10', cat: 'perumahan',   amount: 350000,  note: 'Internet & TV kabel' },
    { date: '2026-11-10', cat: 'kesehatan',   amount: 400000,  note: 'Iuran BPJS kelas 2 (4 jiwa)' },
    { date: '2026-11-10', cat: 'tagihan',     amount: 200000,  note: 'Pulsa & paket data' },
    { date: '2026-11-12', cat: 'transportasi',amount: 850000,  note: 'Cicilan motor' },
    { date: '2026-11-12', cat: 'transportasi',amount: 300000,  note: 'Bensin mobil' },
    { date: '2026-11-14', cat: 'transportasi',amount: 280000,  note: 'KRL + Transjakarta' },
    { date: '2026-11-15', cat: 'makanan',     amount: 495000,  note: 'Belanja mingguan pasar' },
    { date: '2026-11-15', cat: 'perumahan',   amount: 150000,  note: 'Air PDAM' },
    { date: '2026-11-16', cat: 'pendidikan',  amount: 150000,  note: 'Les bahasa Inggris' },
    { date: '2026-11-16', cat: 'hiburan',     amount: 185000,  note: 'Makan di luar' },
    { date: '2026-11-18', cat: 'transportasi',amount: 150000,  note: 'Bensin motor' },
    { date: '2026-11-18', cat: 'tagihan',     amount: 150000,  note: 'Langganan streaming' },
    { date: '2026-11-19', cat: 'kesehatan',   amount: 60000,   note: 'Obat & vitamin' },
    { date: '2026-11-20', cat: 'perumahan',   amount: 375000,  note: 'Token listrik 1.300 VA' },
    { date: '2026-11-21', cat: 'tagihan',     amount: 140000,  note: 'Pulsa Ibu' },
    { date: '2026-11-22', cat: 'makanan',     amount: 490000,  note: 'Belanja mingguan pasar' },
    { date: '2026-11-23', cat: 'hiburan',     amount: 175000,  note: 'Mainan anak' },
    { date: '2026-11-24', cat: 'transportasi',amount: 130000,  note: 'Parkir & tol' },
    { date: '2026-11-25', cat: 'perumahan',   amount: 140000,  note: 'Iuran RT & kebersihan' },
    { date: '2026-11-26', cat: 'tagihan',     amount: 150000,  note: 'Langganan aplikasi belajar' },
    { date: '2026-11-27', cat: 'transportasi',amount: 150000,  note: 'Bensin motor' }
  ],
  /* Tren 6 bulan: belanja nyata per bulan (penghasilan tetap). */
  trend: [
    { month: 'Jun 26', spend: 9850000 },
    { month: 'Jul 26', spend: 10050000 },
    { month: 'Agu 26', spend: 10300000 },
    { month: 'Sep 26', spend: 9950000 },
    { month: 'Okt 26', spend: 10420000 },
    { month: 'Nov 26', spend: 10995000 }
  ],
  goals: [
    { id: 'g1', name: 'Dana darurat',        target: 20000000, saved: 12400000, note: 'Target 3x belanja bulanan' },
    { id: 'g2', name: 'DP rumah',            target: 50000000, saved: 18750000, note: 'Menabung Rp 750.000/bulan' },
    { id: 'g3', name: 'Liburan keluarga',    target: 6000000,  saved: 4200000,  note: 'Berangkat Desember 2026' }
  ],
  bills: [
    { id: 'b1', name: 'Kontrakan',           amount: 1800000, due: '2026-11-01', paid: true },
    { id: 'b2', name: 'SPP anak pertama',    amount: 650000,  due: '2026-11-05', paid: true },
    { id: 'b3', name: 'BPJS Kesehatan (4 jiwa)', amount: 400000, due: '2026-11-10', paid: true },
    { id: 'b4', name: 'Internet & TV kabel', amount: 350000,  due: '2026-11-10', paid: true },
    { id: 'b5', name: 'Cicilan motor',       amount: 850000,  due: '2026-11-12', paid: true },
    { id: 'b6', name: 'Air PDAM',            amount: 150000,  due: '2026-11-15', paid: true },
    { id: 'b7', name: 'Langganan streaming', amount: 150000,  due: '2026-11-18', paid: false },
    { id: 'b8', name: 'Listrik PLN 1.300 VA', amount: 375000, due: '2026-11-20', paid: false }
  ]
};

/* ---- state: dimuat dari localStorage, kembali ke contoh bila kosong ---- */
const STORE_KEY = 'dompetkeluarga-v1';

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.expenses) && Array.isArray(parsed.goals)) return parsed;
    }
  } catch (e) { /* penyimpanan tidak tersedia: pakai contoh */ }
  return null;
}

function saveState(state) {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* abaikan */ }
}

function freshState() {
  return JSON.parse(JSON.stringify(SAMPLE));
}

const state = loadState() || freshState();

/* ---- hitung-hitungan ---- */
function totalIncome() {
  return state.incomes.reduce((s, x) => s + x.amount, 0);
}

function totalBudget() {
  return state.categories.reduce((s, c) => s + c.budget, 0);
}

function spendByCategory() {
  const out = {};
  for (const c of state.categories) out[c.id] = 0;
  for (const e of state.expenses) {
    if (out[e.cat] === undefined) out[e.cat] = 0;
    out[e.cat] += e.amount;
  }
  return out;
}

function totalSpend() {
  return state.expenses.reduce((s, e) => s + e.amount, 0);
}

/* Pembagian anggaran rencana menurut aturan 50/30/20 (dari anggaran,
   bukan dari belanja nyata): kebutuhan, keinginan, tabungan. */
function groupTotals() {
  const groups = { need: 0, want: 0, save: 0 };
  for (const c of state.categories) groups[c.group] += c.budget;
  return groups;
}

function fmt(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

function fmtShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return fmt(n);
}

function fmtDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function pct(part, whole) {
  if (!whole) return 0;
  return (part / whole) * 100;
}
