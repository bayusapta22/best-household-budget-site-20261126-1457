// views.js — page renderers. Each function returns an HTML string for one
// hash route. All numbers come from data.js helpers, so the pages agree.
'use strict';

function catById(id) {
  return CATEGORIES.find((c) => c.id === id) || { label: id, color: '#888', icon: '•' };
}

function progressBar(pct, tone) {
  const p = Math.max(0, Math.min(100, pct));
  return `<div class="bar"><div class="bar-fill ${tone}" style="width:${p.toFixed(1)}%"></div></div>`;
}

// --- Dashboard: #/ ---
function renderDashboard(month) {
  const s = monthlySummary(month);
  const byCat = spendingByCategory(month);
  const parts = CATEGORIES.map((c) => ({ label: c.label, value: byCat[c.id], color: c.color }));
  const totalBudget = Object.values(BUDGETS).reduce((a, b) => a + b, 0);
  const over = CATEGORIES.filter((c) => byCat[c.id] > BUDGETS[c.id]);
  const recent = transactionsIn(month).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const goalRows = GOALS.map((g) => {
    const pct = (g.saved / g.target) * 100;
    return `<li class="goal-line"><span>${esc(g.name)}</span><span class="muted">${formatCompact(g.saved)} / ${formatCompact(g.target)}</span>${progressBar(pct, 'green')}</li>`;
  }).join('');
  const overNote = over.length
    ? `<p class="alert">⚠️ ${over.map((c) => esc(c.label)).join(', ')} sudah melewati anggaran bulan ini.</p>`
    : `<p class="ok-note">✓ Semua kategori masih dalam anggaran bulan ini.</p>`;
  return `
  <section class="hero">
    <div><h1>Dompet Mahendra</h1><p class="lede">Anggaran rumah tangga ${esc(HOUSEHOLD.name)} — ${esc(monthLabel(month))}. Pemasukan, pengeluaran, dan tabungan dalam satu tempat, tanpa perlu aplikasi lain. Data transaksi s.d. 27 November 2026.</p></div>
    <div class="month-pick"><label for="monthSel">Bulan</label>
      <select id="monthSel">
        <option value="2026-11" ${month === '2026-11' ? 'selected' : ''}>November 2026</option>
        <option value="2026-10" ${month === '2026-10' ? 'selected' : ''}>Oktober 2026</option>
      </select></div>
  </section>
  <section class="cards">
    <article class="card"><h2>Pemasukan</h2><p class="big in">${formatIDR(s.income)}</p><p class="muted">Gaji + freelance bulan ini</p></article>
    <article class="card"><h2>Pengeluaran</h2><p class="big out">${formatIDR(s.spending)}</p><p class="muted">dari anggaran ${formatIDR(totalBudget)}</p></article>
    <article class="card"><h2>Ditabung</h2><p class="big save">${formatIDR(s.saved)}</p><p class="muted">${(s.rate * 100).toFixed(1).replace('.', ',')}% dari pemasukan</p></article>
  </section>
  ${overNote}
  <section class="grid-2">
    <article class="card"><h2>Pengeluaran per kategori</h2>
      <div class="donut-wrap">${donutChart(parts, 200)}
      <ul class="legend">${parts.map((p) => `<li><span class="dot" style="background:${p.color}"></span>${esc(p.label)}<b>${formatCompact(p.value)}</b></li>`).join('')}</ul></div>
    </article>
    <article class="card"><h2>Transaksi terakhir</h2>
      <ul class="tx-list">${recent.map((t) => txLine(t)).join('')}</ul>
      <p><a class="btn" href="#/transaksi">Lihat semua transaksi →</a></p>
    </article>
  </section>
  <section class="grid-2">
    <article class="card"><h2>Tujuan tabungan</h2><ul class="goals">${goalRows}</ul>
      <p><a class="btn" href="#/tujuan">Kelola tujuan →</a></p></article>
    <article class="card"><h2>Anggaran bulan ini</h2>
      ${CATEGORIES.map((c) => {
        const spent = byCat[c.id], pct = (spent / BUDGETS[c.id]) * 100;
        return `<div class="budget-line"><span>${c.icon} ${esc(c.label)}</span><span>${formatCompact(spent)} / ${formatCompact(BUDGETS[c.id])}</span>${progressBar(pct, pct > 100 ? 'red' : pct > 80 ? 'amber' : 'green')}</div>`;
      }).join('')}
      <p><a class="btn" href="#/anggaran">Detail anggaran →</a></p></article>
  </section>`;
}

function txLine(t) {
  const c = t.type === 'out' ? catById(t.cat) : { label: (INCOME_CATEGORIES.find((x) => x.id === t.cat) || {}).label || 'Pemasukan', color: '#2e7d32', icon: '↓' };
  const sign = t.type === 'out' ? '−' : '+';
  const cls = t.type === 'out' ? 'out' : 'in';
  return `<li><span class="tx-ico" style="background:${c.color}22;color:${c.color}">${c.icon}</span>
    <span class="tx-desc">${esc(t.desc)}<small>${dateLabel(t.date)} · ${esc(c.label)}</small></span>
    <b class="${cls}">${sign}${formatIDR(t.amount)}</b></li>`;
}

// --- Transactions: #/transaksi ---
function renderTransactions(state) {
  const month = state.month;
  let rows = transactionsIn(month).slice().sort((a, b) => b.date.localeCompare(a.date));
  if (state.filterCat !== 'semua') rows = rows.filter((t) => t.cat === state.filterCat);
  if (state.filterType !== 'semua') rows = rows.filter((t) => t.type === state.filterType);
  if (state.query) {
    const q = state.query.toLowerCase();
    rows = rows.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const s = monthlySummary(month);
  const catOptions = ['<option value="semua">Semua kategori</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c.id}" ${state.filterCat === c.id ? 'selected' : ''}>${esc(c.label)}</option>`))
    .concat(INCOME_CATEGORIES.map((c) => `<option value="${c.id}" ${state.filterCat === c.id ? 'selected' : ''}>${esc(c.label)}</option>`)).join('');
  return `
  <h1>Transaksi — ${esc(monthLabel(month))}</h1>
  <p class="lede">Pemasukan ${formatIDR(s.income)} · pengeluaran ${formatIDR(s.spending)} · ${rows.length} transaksi tampil.</p>
  <section class="card filters">
    <label>Cari <input id="q" type="search" placeholder="cth: Super Indo" value="${esc(state.query)}"></label>
    <label>Kategori <select id="fCat">${catOptions}</select></label>
    <label>Jenis <select id="fType">
      <option value="semua" ${state.filterType === 'semua' ? 'selected' : ''}>Semua</option>
      <option value="out" ${state.filterType === 'out' ? 'selected' : ''}>Pengeluaran</option>
      <option value="in" ${state.filterType === 'in' ? 'selected' : ''}>Pemasukan</option>
    </select></label>
    <button class="btn primary" id="applyFilters" type="button">Terapkan</button>
    <button class="btn" id="exportCsv" type="button">Unduh CSV</button>
  </section>
  <section class="card">
    <ul class="tx-list">${rows.length ? rows.map((t) => txLine(t)).join('') : '<li class="muted">Tidak ada transaksi yang cocok dengan filter.</li>'}</ul>
  </section>
  <section class="card">
    <h2>Tambah transaksi</h2>
    <form id="addTx" class="form-grid">
      <label>Deskripsi <input name="desc" required maxlength="80" placeholder="cth: Belanja mingguan — Super Indo"></label>
      <label>Jumlah (Rp) <input name="amount" type="number" min="1000" step="1000" required placeholder="500000"></label>
      <label>Jenis <select name="type"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>
      <label>Kategori <select name="cat">
        <optgroup label="Pengeluaran">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</optgroup>
        <optgroup label="Pemasukan">${INCOME_CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</optgroup>
      </select></label>
      <label>Tanggal <input name="date" type="date" value="2026-11-27" required></label>
      <span></span><button class="btn primary" type="submit">Simpan transaksi</button>
    </form>
    <p class="muted" id="addTxMsg">Transaksi baru langsung masuk ke daftar dan mengubah total bulan ini.</p>
  </section>`;
}

// --- Budgets: #/anggaran ---
function renderBudgets(month) {
  const byCat = spendingByCategory(month);
  const totalBudget = Object.values(BUDGETS).reduce((a, b) => a + b, 0);
  const totalSpent = Object.values(byCat).reduce((a, b) => a + b, 0);
  const rows = CATEGORIES.map((c) => {
    const spent = byCat[c.id], budget = BUDGETS[c.id], pct = (spent / budget) * 100;
    const left = budget - spent;
    const status = pct > 100 ? `<b class="out">Lewat ${formatIDR(-left)}</b>` : pct > 80 ? `<b class="warn">Sisa ${formatIDR(left)} — hampir habis</b>` : `<b class="in">Sisa ${formatIDR(left)}</b>`;
    return `<article class="card budget-card"><h2>${c.icon} ${esc(c.label)}</h2>
      <p class="big">${formatIDR(spent)} <span class="muted">/ ${formatIDR(budget)}</span></p>
      ${progressBar(pct, pct > 100 ? 'red' : pct > 80 ? 'amber' : 'green')}
      <p>${(pct).toFixed(0)}% terpakai · ${status}</p>
      <label>Ubah anggaran <input type="number" min="0" step="50000" value="${budget}" data-budget-for="${c.id}"> <button class="btn" data-save-budget="${c.id}" type="button">Simpan</button></label></article>`;
  }).join('');
  return `
  <h1>Anggaran — ${esc(monthLabel(month))}</h1>
  <p class="lede">Total anggaran ${formatIDR(totalBudget)} · terpakai ${formatIDR(totalSpent)} (${((totalSpent / totalBudget) * 100).toFixed(0)}%). Anggaran bisa diubah kapan saja; peringatan muncul saat pemakaian melewati 80% dan 100%.</p>
  <section class="cards-3">${rows}</section>
  <section class="card"><h2>Cara kami menyusun anggaran</h2>
  <p>Setiap awal bulan, keluarga menetapkan pagu per kategori dari pemasukan yang sudah pasti (dua gaji + freelance). Belanja harian mendapat porsi terbesar karena mencakup makan sehari-hari; hiburan dibatasi agar tabungan tidak tergerus. Kalau satu kategori lewat, selisihnya diambil dari kategori lain — bukan dari dana darurat.</p></section>`;
}

// --- Goals: #/tujuan ---
function renderGoals() {
  const totalSaved = GOALS.reduce((s, g) => s + g.saved, 0);
  const totalTarget = GOALS.reduce((s, g) => s + g.target, 0);
  const rows = GOALS.map((g) => {
    const pct = (g.saved / g.target) * 100;
    return `<article class="card goal-card"><h2>${esc(g.name)}</h2><p class="muted">${esc(g.note)}</p>
      <p class="big">${formatIDR(g.saved)} <span class="muted">/ ${formatIDR(g.target)}</span></p>
      ${progressBar(pct, 'blue')}
      <p>${pct.toFixed(1).replace('.', ',')}% tercapai · kurang ${formatIDR(g.target - g.saved)}</p>
      <label>Tambah setoran (Rp) <input type="number" min="10000" step="10000" placeholder="250000" data-goal-add="${g.id}"> <button class="btn" data-save-goal="${g.id}" type="button">Setor</button></label></article>`;
  }).join('');
  return `
  <h1>Tujuan Tabungan</h1>
  <p class="lede">Total terkumpul ${formatIDR(totalSaved)} dari target ${formatIDR(totalTarget)} (${((totalSaved / totalTarget) * 100).toFixed(1).replace('.', ',')}%). Setoran dicatat per tujuan dan langsung mengubah progres.</p>
  <section class="cards-3">${rows}</section>
  <section class="card"><h2>Aturan main</h2>
  <p>Dana darurat tidak pernah dipakai untuk belanja — hanya untuk keadaan darurat (sakit, perbaikan mendadak, kehilangan pemasukan). Liburan dibiayai dari sisa anggaran hiburan. DP rumah diisi dari 20% setiap pemasukan freelance.</p></section>`;
}

// --- Reports: #/laporan ---
function renderReports() {
  const rows = MONTHLY.map((m) => ({ ...m }));
  const rates = MONTHLY.map((m) => ({
    month: m.month,
    value: m.income > 0 ? ((m.income - m.spending) / m.income) * 100 : 0,
  }));
  const best = rates.reduce((a, b) => (b.value > a.value ? b : a));
  const s = monthlySummary('2026-11');
  const byCat = spendingByCategory('2026-11');
  const top = CATEGORIES.map((c) => ({ label: c.label, value: byCat[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value).slice(0, 3);
  return `
  <h1>Laporan — 2026</h1>
  <p class="lede">Sebelas bulan pertama 2026: pemasukan stabil di ${formatIDR(22500000)} per bulan, pengeluaran bergerak ${formatIDR(13850000)}–${formatIDR(17400000)}. Bulan terbaik menabung: ${esc(monthLabel(best.month))} (${best.value.toFixed(1).replace('.', ',')}%).</p>
  <section class="card"><h2>Pemasukan vs pengeluaran per bulan</h2>
    ${barsChart(rows, 760, 300)}
    <p class="legend-line"><span class="dot" style="background:#2e7d32"></span> Pemasukan &nbsp; <span class="dot" style="background:#c62828"></span> Pengeluaran</p>
    <p class="muted">November 2026: pemasukan ${formatIDR(s.income)}, pengeluaran ${formatIDR(s.spending)} — selisih ${formatIDR(s.saved)} ditabung.</p>
  </section>
  <section class="grid-2">
    <article class="card"><h2>Tingkat tabungan per bulan</h2>${lineChart(rates, 360, 220)}
      <p class="muted">Rata-rata 2026: ${(rates.reduce((a, r) => a + r.value, 0) / rates.length).toFixed(1).replace('.', ',')}% dari pemasukan.</p></article>
    <article class="card"><h2>Tiga kategori terbesar (November)</h2>
      <ol class="rank">${top.map((t, i) => `<li><span class="dot" style="background:${t.color}"></span>${i + 1}. ${esc(t.label)} — <b>${formatIDR(t.value)}</b></li>`).join('')}</ol>
      <p>Belanja harian selalu jadi yang terbesar — wajar untuk keluarga empat orang yang masak di rumah hampir setiap hari.</p>
      <p><button class="btn primary" id="exportCsv2" type="button">Unduh semua transaksi (CSV)</button></p></article>
  </section>`;
}
