// main.js — router + interactions. No libraries, no network: everything runs
// from the files under app/. Added transactions, budget edits and goal
// deposits are kept in memory and in localStorage, so they survive a reload
// but never leave the browser.
'use strict';

// --- Persistent local tweaks (added rows, edited budgets, goal deposits) ---
const store = {
  load(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  },
  save(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: keep in-memory only */ }
  },
};

const addedTx = store.load('dm-added-tx', []);
for (const t of addedTx) TRANSACTIONS.push(t);
const budgetEdits = store.load('dm-budgets', {});
Object.assign(BUDGETS, budgetEdits);
const goalDeposits = store.load('dm-goals', {});
for (const g of GOALS) {
  if (goalDeposits[g.id]) g.saved += goalDeposits[g.id];
}

// --- Tiny hash router ---
const ROUTES = {
  '/': (s) => renderDashboard(s.month),
  '/transaksi': (s) => renderTransactions(s),
  '/anggaran': (s) => renderBudgets(s.month),
  '/tujuan': () => renderGoals(),
  '/laporan': () => renderReports(),
};
const TITLES = {
  '/': 'Dashboard', '/transaksi': 'Transaksi', '/anggaran': 'Anggaran', '/tujuan': 'Tujuan Tabungan', '/laporan': 'Laporan',
};

const state = {
  month: '2026-11',
  query: '',
  filterCat: 'semua',
  filterType: 'semua',
};

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1).split('?')[0] || '/';
  const render = ROUTES[path] || ROUTES['/'];
  const view = document.getElementById('view');
  view.innerHTML = render(state);
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + path);
  });
  document.title = TITLES[path] + ' — Dompet Mahendra';
  bind(view, path);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function bind(view, path) {
  // Dashboard: month selector.
  const monthSel = view.querySelector('#monthSel');
  if (monthSel) {
    monthSel.addEventListener('change', () => { state.month = monthSel.value; route(); });
  }
  // Transactions: filters + CSV + add form.
  const apply = view.querySelector('#applyFilters');
  if (apply) {
    apply.addEventListener('click', () => {
      state.query = (view.querySelector('#q').value || '').trim();
      state.filterCat = view.querySelector('#fCat').value;
      state.filterType = view.querySelector('#fType').value;
      route();
    });
    view.querySelector('#q').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); apply.click(); }
    });
  }
  const csv1 = view.querySelector('#exportCsv');
  if (csv1) csv1.addEventListener('click', downloadCsv);
  const csv2 = view.querySelector('#exportCsv2');
  if (csv2) csv2.addEventListener('click', downloadCsv);
  const form = view.querySelector('#addTx');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const tx = {
        id: 'u' + Date.now().toString(36),
        date: String(fd.get('date')),
        desc: String(fd.get('desc')).trim(),
        amount: Math.round(Number(fd.get('amount'))),
        type: String(fd.get('type')),
        cat: String(fd.get('cat')),
      };
      if (!tx.desc || !(tx.amount > 0)) return;
      TRANSACTIONS.push(tx);
      addedTx.push(tx);
      store.save('dm-added-tx', addedTx);
      const msg = view.querySelector('#addTxMsg');
      if (msg) msg.textContent = 'Tersimpan: ' + tx.desc + ' (' + formatIDR(tx.amount) + '). Total bulan ini sudah diperbarui.';
      form.reset();
      form.querySelector('[name="date"]').value = '2026-11-27';
      route();
    });
  }
  // Budgets: edit per-category budget.
  view.querySelectorAll('[data-save-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-save-budget');
      const input = view.querySelector(`[data-budget-for="${id}"]`);
      const v = Math.round(Number(input.value));
      if (!(v >= 0)) return;
      BUDGETS[id] = v;
      budgetEdits[id] = v;
      store.save('dm-budgets', budgetEdits);
      route();
    });
  });
  // Goals: add a deposit.
  view.querySelectorAll('[data-save-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-save-goal');
      const input = view.querySelector(`[data-goal-add="${id}"]`);
      const v = Math.round(Number(input.value));
      if (!(v > 0)) return;
      const goal = GOALS.find((g) => g.id === id);
      goal.saved += v;
      goalDeposits[id] = (goalDeposits[id] || 0) + v;
      store.save('dm-goals', goalDeposits);
      route();
    });
  });
}

function downloadCsv() {
  const head = 'tanggal,deskripsi,jumlah,jenis,kategori\n';
  const lines = TRANSACTIONS.slice().sort((a, b) => a.date.localeCompare(b.date)).map((t) =>
    [t.date, '"' + t.desc.replace(/"/g, '""') + '"', t.amount, t.type === 'out' ? 'pengeluaran' : 'pemasukan', t.cat].join(','));
  const blob = new Blob([head + lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'transaksi-keluarga-mahendra.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

window.addEventListener('hashchange', route);
route();
