# Dompet Mahendra — Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga untuk keluarga fiktif **Keluarga Mahendra** (Jakarta Selatan): dashboard bulanan, daftar transaksi, anggaran per kategori, tujuan tabungan, dan laporan — semuanya berjalan offline di browser, desktop maupun ponsel, dari berkas statis tanpa build step. Dibuat untuk bounty make.fun “Make the best household budget site”, $50 dalam USDC.

## Yang bisa dilakukan

- **Dashboard** — pemasukan, pengeluaran, dan tabungan bulan berjalan; donat pengeluaran per kategori; transaksi terakhir; progres tujuan tabungan; pemakaian anggaran per kategori dengan peringatan saat melewati 80% dan 100%.
- **Transaksi** — cari, filter per kategori dan jenis, tambah transaksi baru (langsung mengubah total bulan ini), unduh semua transaksi sebagai CSV.
- **Anggaran** — pagu bulanan per kategori dengan sisa anggaran dan status; pagu bisa diubah dan tersimpan di browser.
- **Tujuan** — tiga tujuan tabungan (dana darurat, liburan, DP rumah) dengan progres dan setoran.
- **Laporan** — grafik batang pemasukan vs pengeluaran Januari–November 2026, grafik garis tingkat tabungan, tiga kategori terbesar bulan ini.

Semua angka dihitung saat runtime dari satu dataset di `app/data.js` (44 transaksi Oktober–November 2026, anggaran, tujuan, dan riwayat bulanan), jadi dashboard, anggaran, dan laporan tidak pernah berbeda satu sama lain.

## Menjalankan

```sh
cd app && python3 -m http.server 8080
```

Lalu buka http://localhost:8080 di browser. Tidak ada permintaan jaringan: semua skrip, gaya, dan gambar adalah berkas di bawah `app/`.

## Struktur

- `app/index.html` — kerangka + navigasi hash-routing
- `app/data.js` — dataset + fungsi turunan (total, per kategori, ringkasan bulanan)
- `app/charts.js` — grafik SVG buatan tangan (donat, batang, garis) + format rupiah
- `app/views.js` — perender lima halaman
- `app/main.js` — router + interaksi (filter, tambah transaksi, ubah anggaran, setor tujuan, CSV)
- `app/style.css` — gaya, system font saja
- `main.ts` — menyerahkan situs: menyalin `app/` + `screenshots/` ke output dan menulis `dossier.json`
- `screenshots/` — 4 tangkapan layar asli dari situs ini

---

<sub>Entered on [make.fun](https://make.fun/?ref=0k94ejkz&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
