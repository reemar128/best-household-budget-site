# DompetKeluarga — Anggaran Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/reemar128/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/reemar128/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

DompetKeluarga adalah situs anggaran rumah tangga untuk keluarga Indonesia: dasbor bulanan, perencana anggaran 50/30/20, pelacak pengeluaran, target tabungan, dan pengingat tagihan — semuanya berjalan di peramban dari berkas statis, tanpa jaringan.

## Run it

```sh
python3 -m http.server 8080 --directory app
# buka http://localhost:8080/
```

Atau sajikan `app/` dengan server statis apa pun. Buka di desktop maupun di ponsel (lebar 390px).

Halaman-halamannya (lewat tautan hash):

- **Dasbor** (`#/dashboard`) — ringkasan bulan (pemasukan, belanja, tabungan), diagram donat belanja per kategori, tren 6 bulan, tagihan yang menunggu.
- **Perencana** (`#/planner`) — pemasukan dan anggaran per kategori yang bisa diubah, dihitung ulang langsung, plus pengukur aturan 50/30/20.
- **Pelacak** (`#/tracker`) — tambah, ubah, dan hapus pengeluaran; saring per kategori; total bulanan. Tersimpan di localStorage.
- **Target** (`#/goals`) — target tabungan dengan bilah kemajuan, tambah tabungan, dan buat target baru.
- **Tagihan** (`#/bills`) — daftar tagihan bulanan dengan tanggal jatuh tempo; centang yang sudah dibayar.
- **Tips & Sumber** (`#/tips`) — lima kebiasaan hemat plus tabel angka acuan beserta sumber dan tahunnya.

## Data contoh

Situs ini dimuat dengan contoh Keluarga Santoso (Jakarta, 4 jiwa, November 2026): penghasilan Rp 11.459.752/bulan (2 × UMP DKI Jakarta 2026, Rp 5.729.876), belanja Rp 10.995.000, tabungan Rp 464.752. Semua angka acuan diverifikasi dari sumber resmi:

- UMP DKI Jakarta 2026: Rp 5.729.876/bulan (Keputusan Gubernur DKI Jakarta)
- BPS, Susenas Maret 2026: pengeluaran per kapita Rp 1.657.281/bulan (makanan Rp 825.306, bukan makanan Rp 831.974)
- BPS, Susenas 2024: porsi makanan 50,10% dari pengeluaran per kapita
- BPJS Kesehatan 2025: mandiri Kelas 1 Rp 150.000, Kelas 2 Rp 100.000, Kelas 3 Rp 35.000/bulan (Perpres 64/2020)
- PLN Triwulan IV 2025: 1.300 VA Rp 1.444,70/kWh, 900 VA-RTM Rp 1.352/kWh (Permen ESDM 7/2024)

Semua angka menampilkan tahunnya di halaman Tips & Sumber. Data contoh bisa diubah dan direset dari dalam situs; tidak ada data yang dikirim ke mana pun.

## Struktur

```
main.ts                  — menyalin app/ + screenshots/ ke /output, menulis dossier.json
vendor/makefun-frontend.ts — pustaka dossier dari kit (tidak diubah)
app/index.html           — struktur dan semua halaman (hash routing)
app/style.css            — gaya asli situs
app/data.js              — data contoh + state localStorage + hitung-hitungan
app/main.js              — router, grafik Canvas 2D, semua interaksi
screenshots/             — 4 tangkapan layar asli situs ini
shots.json               — keterangan tiap tangkapan layar
```

Grafik digambar sendiri dengan Canvas 2D (donat, batang tren, pengukur 50/30/20) — tanpa pustaka, tanpa jaringan.

---

<sub>Entered on [make.fun](https://make.fun/?ref=arsk6sc9&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
