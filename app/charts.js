// charts.js — hand-rolled SVG charts. No libraries, no network: every chart
// is drawn from the numbers in data.js as inline SVG.
'use strict';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Donut chart of spending by category. `parts` is [{label, value, color}].
// Returns an SVG string plus a legend-ready total.
function donutChart(parts, size) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const r = 70, cx = 100, cy = 100, circ = 2 * Math.PI * r;
  let offset = 0;
  let arcs = '';
  for (const p of parts) {
    if (p.value <= 0 || total <= 0) continue;
    const frac = p.value / total;
    const len = Math.max(frac * circ - 2, 0.5);
    arcs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.color}" stroke-width="34" ` +
      `stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += frac * circ;
  }
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Donat pengeluaran per kategori">` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eef1f4" stroke-width="34" />${arcs}` +
    `<text x="100" y="96" text-anchor="middle" class="donut-total">${formatCompact(total)}</text>` +
    `<text x="100" y="116" text-anchor="middle" class="donut-label">pengeluaran</text></svg>`;
}

// Grouped bar chart: income vs spending per month. `rows` is
// [{month, income, spending}]. Values in rupiah; axis in jutaan.
function barsChart(rows, width, height) {
  const padL = 44, padB = 26, padT = 12;
  const maxV = Math.max(...rows.map((r) => Math.max(r.income, r.spending))) * 1.08;
  const plotW = width - padL - 8, plotH = height - padT - padB;
  const slot = plotW / rows.length, barW = Math.min(16, slot / 3.4);
  let bars = '';
  rows.forEach((r, i) => {
    const x = padL + i * slot + slot / 2;
    const hI = (r.income / maxV) * plotH, hS = (r.spending / maxV) * plotH;
    bars += `<rect x="${(x - barW - 2).toFixed(1)}" y="${(padT + plotH - hI).toFixed(1)}" width="${barW}" height="${hI.toFixed(1)}" rx="3" fill="#2e7d32"><title>${monthLabel(r.month)} pemasukan ${formatIDR(r.income)}</title></rect>`;
    bars += `<rect x="${(x + 2).toFixed(1)}" y="${(padT + plotH - hS).toFixed(1)}" width="${barW}" height="${hS.toFixed(1)}" rx="3" fill="#c62828"><title>${monthLabel(r.month)} pengeluaran ${formatIDR(r.spending)}</title></rect>`;
    bars += `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis">${monthShort(r.month)}</text>`;
  });
  const grid = [0.5, 1].map((f) => {
    const y = padT + plotH * (1 - f);
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - 8}" y2="${y.toFixed(1)}" class="grid" />` +
      `<text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="axis">${(maxV * f / 1e6).toFixed(0)} jt</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik batang pemasukan vs pengeluaran per bulan">${grid}${bars}` +
    `<line x1="${padL}" y1="${padT + plotH}" x2="${width - 8}" y2="${padT + plotH}" class="axis-line" /></svg>`;
}

// Simple line chart of the savings rate (%) per month.
function lineChart(points, width, height) {
  const padL = 40, padB = 26, padT = 14;
  const plotW = width - padL - 10, plotH = height - padT - padB;
  const maxV = Math.max(40, ...points.map((p) => p.value));
  const stepX = points.length > 1 ? plotW / (points.length - 1) : 0;
  const xy = points.map((p, i) => [padL + i * stepX, padT + plotH * (1 - p.value / maxV)]);
  const path = xy.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const dots = xy.map(([x, y], i) =>
    `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#1565c0"><title>${monthLabel(points[i].month)} — ${points[i].value.toFixed(1)}%</title></circle>`).join('');
  const labels = points.map((p, i) =>
    `<text x="${(padL + i * stepX).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis">${monthShort(p.month)}</text>`).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik garis tingkat tabungan per bulan">` +
    `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" class="axis-line" />` +
    `<line x1="${padL}" y1="${padT + plotH}" x2="${width - 10}" y2="${padT + plotH}" class="axis-line" />` +
    `<path d="${path}" fill="none" stroke="#1565c0" stroke-width="2.5" stroke-linejoin="round" />${dots}${labels}</svg>`;
}

// --- Formatting helpers shared by views.js ---
function formatIDR(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

function formatCompact(n) {
  if (n >= 1e9) return 'Rp ' + (n / 1e9).toFixed(2).replace('.', ',') + ' M';
  if (n >= 1e6) return 'Rp ' + (n / 1e6).toFixed(1).replace('.', ',') + ' jt';
  if (n >= 1e3) return 'Rp ' + Math.round(n / 1e3) + ' rb';
  return 'Rp ' + Math.round(n);
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTH_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

function monthShort(yyyymm) {
  const [y, m] = yyyymm.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + String(y).slice(2);
}

function monthLabel(yyyymm) {
  const [y, m] = yyyymm.split('-').map(Number);
  return MONTH_FULL[m - 1] + ' ' + y;
}

function dateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return d + ' ' + MONTH_NAMES[m - 1] + ' ' + y;
}
