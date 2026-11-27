// data.js — one internally consistent dataset for the Mahendra household.
// Every summary number on the site is computed from these rows at runtime,
// so the dashboard, budgets and reports can never disagree with each other.
// All figures are Indonesian rupiah (IDR). Fictional household, invented names.
'use strict';

const HOUSEHOLD = {
  name: 'Keluarga Mahendra',
  members: ['Andi Mahendra', 'Sari Mahendra', 'Bimo (9 thn)', 'Kirana (6 thn)'],
  home: 'Jakarta Selatan',
  currency: 'IDR',
  month: '2026-11',
};

const CATEGORIES = [
  { id: 'belanja',    label: 'Belanja Harian',      color: '#2e7d32', icon: '🛒' },
  { id: 'makan',      label: 'Makan di Luar',       color: '#e65100', icon: '🍜' },
  { id: 'transport',  label: 'Transportasi',        color: '#1565c0', icon: '🚌' },
  { id: 'tagihan',    label: 'Tagihan & Utilitas',  color: '#6a1b9a', icon: '💡' },
  { id: 'pendidikan', label: 'Pendidikan',          color: '#00838f', icon: '📚' },
  { id: 'kesehatan',  label: 'Kesehatan',           color: '#c62828', icon: '💊' },
  { id: 'hiburan',    label: 'Hiburan',             color: '#b58900', icon: '🎬' },
];

const INCOME_CATEGORIES = [
  { id: 'gaji',      label: 'Gaji' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'lainnya',   label: 'Lainnya' },
];

// Monthly budget per spending category (November 2026).
const BUDGETS = {
  belanja: 3500000,
  makan: 1200000,
  transport: 1500000,
  tagihan: 2000000,
  pendidikan: 1000000,
  kesehatan: 750000,
  hiburan: 800000,
};

// Savings goals. `saved` is the amount already set aside.
const GOALS = [
  { id: 'darurat', name: 'Dana Darurat', target: 30000000, saved: 18750000, note: '6 bulan biaya hidup' },
  { id: 'liburan', name: 'Liburan Keluarga', target: 12000000, saved: 7200000, note: 'Yogyakarta, Juni 2027' },
  { id: 'rumah',   name: 'DP Rumah', target: 150000000, saved: 42500000, note: 'Target 2028' },
];

// Monthly history, January–November 2026 (income vs spending, IDR).
const MONTHLY = [
  { month: '2026-01', income: 21800000, spending: 14900000 },
  { month: '2026-02', income: 21800000, spending: 13850000 },
  { month: '2026-03', income: 22500000, spending: 16200000 },
  { month: '2026-04', income: 22500000, spending: 14750000 },
  { month: '2026-05', income: 22500000, spending: 15800000 },
  { month: '2026-06', income: 23100000, spending: 17400000 },
  { month: '2026-07', income: 22500000, spending: 15100000 },
  { month: '2026-08', income: 22500000, spending: 14600000 },
  { month: '2026-09', income: 22500000, spending: 15950000 },
  { month: '2026-10', income: 22500000, spending: 15200000 },
  { month: '2026-11', income: 22500000, spending: 0 }, // November spending is summed from TRANSACTIONS below
];

// Transactions. `type` is 'out' (spending) or 'in' (income).
// November rows are the current month; October rows give the log some depth.
const TRANSACTIONS = [
  // ---- November 2026: income ----
  { id: 't001', date: '2026-11-01', desc: 'Gaji Andi — PT Nusantara Digital', amount: 12500000, type: 'in', cat: 'gaji' },
  { id: 't002', date: '2026-11-01', desc: 'Gaji Sari — RS Sehat Selalu', amount: 8750000, type: 'in', cat: 'gaji' },
  { id: 't003', date: '2026-11-14', desc: 'Freelance desain — logo kafe', amount: 1250000, type: 'in', cat: 'freelance' },
  // ---- November 2026: spending ----
  { id: 't004', date: '2026-11-01', desc: 'Belanja mingguan — Super Indo', amount: 685000, type: 'out', cat: 'belanja' },
  { id: 't005', date: '2026-11-02', desc: 'Bensin Pertalite — Avanza', amount: 250000, type: 'out', cat: 'transport' },
  { id: 't006', date: '2026-11-03', desc: 'Listrik PLN', amount: 612000, type: 'out', cat: 'tagihan' },
  { id: 't007', date: '2026-11-03', desc: 'Makan malam — Ayam Geprek Sambal', amount: 128000, type: 'out', cat: 'makan' },
  { id: 't008', date: '2026-11-05', desc: 'SPP Bimo — SD Pelita Bangsa', amount: 850000, type: 'out', cat: 'pendidikan' },
  { id: 't009', date: '2026-11-06', desc: 'Belanja mingguan — pasar tradisional', amount: 542000, type: 'out', cat: 'belanja' },
  { id: 't010', date: '2026-11-07', desc: 'Nonton — bioskop (4 tiket)', amount: 220000, type: 'out', cat: 'hiburan' },
  { id: 't011', date: '2026-11-08', desc: 'Tol + parkir — kunjungan orang tua', amount: 185000, type: 'out', cat: 'transport' },
  { id: 't012', date: '2026-11-09', desc: 'Internet IndiHome', amount: 385000, type: 'out', cat: 'tagihan' },
  { id: 't013', date: '2026-11-10', desc: 'Obat flu + vitamin — Apotek K24', amount: 156000, type: 'out', cat: 'kesehatan' },
  { id: 't014', date: '2026-11-11', desc: 'Belanja mingguan — Super Indo', amount: 712000, type: 'out', cat: 'belanja' },
  { id: 't015', date: '2026-11-12', desc: 'Gojek — antar Bimo les renang', amount: 64000, type: 'out', cat: 'transport' },
  { id: 't016', date: '2026-11-13', desc: 'Makan siang keluarga — Sate Khas Senayan', amount: 342000, type: 'out', cat: 'makan' },
  { id: 't017', date: '2026-11-14', desc: 'Buku + alat tulis Kirana', amount: 178000, type: 'out', cat: 'pendidikan' },
  { id: 't018', date: '2026-11-15', desc: 'Air PDAM', amount: 214000, type: 'out', cat: 'tagihan' },
  { id: 't019', date: '2026-11-16', desc: 'Belanja mingguan — Super Indo', amount: 658000, type: 'out', cat: 'belanja' },
  { id: 't020', date: '2026-11-17', desc: 'Servis AC — 2 unit', amount: 300000, type: 'out', cat: 'tagihan' },
  { id: 't021', date: '2026-11-18', desc: 'Bensin Pertalite — Avanza', amount: 250000, type: 'out', cat: 'transport' },
  { id: 't022', date: '2026-11-19', desc: 'Makan malam — Bakso Malang Karapitan', amount: 96000, type: 'out', cat: 'makan' },
  { id: 't023', date: '2026-11-20', desc: 'Les piano Kirana — November', amount: 450000, type: 'out', cat: 'pendidikan' },
  { id: 't024', date: '2026-11-21', desc: 'Langganan streaming — keluarga', amount: 149000, type: 'out', cat: 'hiburan' },
  { id: 't025', date: '2026-11-22', desc: 'Belanja mingguan — pasar tradisional', amount: 589000, type: 'out', cat: 'belanja' },
  { id: 't026', date: '2026-11-23', desc: 'Periksa gigi Bimo — klinik', amount: 275000, type: 'out', cat: 'kesehatan' },
  { id: 't027', date: '2026-11-24', desc: 'Makan siang — Warteg Bahari', amount: 87000, type: 'out', cat: 'makan' },
  { id: 't028', date: '2026-11-25', desc: 'Token listrik — isi ulang', amount: 200000, type: 'out', cat: 'tagihan' },
  { id: 't029', date: '2026-11-25', desc: 'Ojek online — Sari lembur', amount: 48000, type: 'out', cat: 'transport' },
  { id: 't030', date: '2026-11-26', desc: 'Belanja mingguan — Super Indo', amount: 634000, type: 'out', cat: 'belanja' },
  { id: 't031', date: '2026-11-26', desc: 'Buku cerita anak — Gramedia', amount: 132000, type: 'out', cat: 'hiburan' },
  { id: 't032', date: '2026-11-27', desc: 'Makan malam — Nasi Padang Sederhana', amount: 174000, type: 'out', cat: 'makan' },
  // ---- October 2026 (previous month, for the log + comparison) ----
  { id: 't101', date: '2026-10-01', desc: 'Gaji Andi — PT Nusantara Digital', amount: 12500000, type: 'in', cat: 'gaji' },
  { id: 't102', date: '2026-10-01', desc: 'Gaji Sari — RS Sehat Selalu', amount: 8750000, type: 'in', cat: 'gaji' },
  { id: 't103', date: '2026-10-03', desc: 'Belanja mingguan — Super Indo', amount: 701000, type: 'out', cat: 'belanja' },
  { id: 't104', date: '2026-10-05', desc: 'Listrik PLN', amount: 598000, type: 'out', cat: 'tagihan' },
  { id: 't105', date: '2026-10-07', desc: 'SPP Bimo — SD Pelita Bangsa', amount: 850000, type: 'out', cat: 'pendidikan' },
  { id: 't106', date: '2026-10-10', desc: 'Bensin Pertalite — Avanza', amount: 250000, type: 'out', cat: 'transport' },
  { id: 't107', date: '2026-10-12', desc: 'Makan malam — Pizza Hut', amount: 289000, type: 'out', cat: 'makan' },
  { id: 't108', date: '2026-10-15', desc: 'Belanja mingguan — pasar tradisional', amount: 563000, type: 'out', cat: 'belanja' },
  { id: 't109', date: '2026-10-18', desc: 'Servis mobil — ganti oli', amount: 650000, type: 'out', cat: 'transport' },
  { id: 't110', date: '2026-10-21', desc: 'Belanja mingguan — Super Indo', amount: 674000, type: 'out', cat: 'belanja' },
  { id: 't111', date: '2026-10-24', desc: 'Nonton + popcorn — bioskop', amount: 245000, type: 'out', cat: 'hiburan' },
  { id: 't112', date: '2026-10-27', desc: 'Internet IndiHome', amount: 385000, type: 'out', cat: 'tagihan' },
];

// --- Derived helpers: every figure on the site comes from these. ---
function monthOf(dateStr) { return dateStr.slice(0, 7); }

function transactionsIn(month) {
  return TRANSACTIONS.filter((t) => monthOf(t.date) === month);
}

function sumBy(rows, type) {
  return rows.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
}

function spendingByCategory(month) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of transactionsIn(month)) {
    if (t.type === 'out' && out[t.cat] !== undefined) out[t.cat] += t.amount;
  }
  return out;
}

function monthlySummary(month) {
  const rows = transactionsIn(month);
  const income = sumBy(rows, 'in');
  const spending = sumBy(rows, 'out');
  return { income, spending, saved: income - spending, rate: income > 0 ? (income - spending) / income : 0 };
}

// Fill November's spending in MONTHLY from the transaction rows, so the
// chart and the dashboard always agree.
(function syncNovember() {
  const nov = MONTHLY.find((m) => m.month === '2026-11');
  if (nov) nov.spending = monthlySummary('2026-11').spending;
})();
