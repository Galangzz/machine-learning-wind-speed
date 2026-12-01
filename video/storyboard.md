# Storyboard — Meramalkan Angin Besok

**Format:** 1920×1080, 16:9, 30 fps, H.264 MP4
**Durasi final:** 5:08 audio · 5:12 video (7 scene, durasi ditentukan audio terukur)
**Narasi:** Bahasa Indonesia, suara Putra (ElevenLabs, `eleven_multilingual_v2`)
**Gaya visual:** light academic — kanvas off-white, teks near-black, satu aksen teal, amber khusus untuk baseline/persistence

---

## Design system

| Token | Nilai | Pemakaian |
|---|---|---|
| `bg` | `#F6F3EC` | kanvas |
| `surface` | `#FFFFFF` | panel, kartu kode |
| `ink` | `#16181D` | teks utama |
| `muted` | `#6E7278` | label, satuan, keterangan |
| `rule` | `#DCD6C9` | garis, border |
| `accent` | `#0E6B62` | model / forecast / hal yang benar |
| `accent-soft` | `#D8E8E4` | fill bar, highlight |
| `warn` | `#B26B2B` | persistence, baseline |
| `danger` | `#A33A2F` | leakage, error |

**Tipografi:** Newsreader (judul, serif editorial) · Inter (tubuh) · JetBrains Mono (kode, angka terminal).
Semua angka di layar diambil dari `results/*.csv` dan `data/processed/daily.csv`, dibaca lewat `video/scripts/extract-data.mjs` → `src/data/*.json`. Tidak ada angka yang ditulis manual di komponen.

**Elemen persisten:** label kiri-atas `NWTC M2 · t+1`, indikator scene `03/07` kanan-bawah, progress rule tipis di dasar frame. Tidak ada logo institusi (tidak disediakan berkasnya).

---

## Scene 1 — Kail (0:00–0:37)

**Narasi:** angin sebagai variabel operasional → paper melaporkan R² 0,97 → pertanyaan "model itu diminta meramalkan apa?" → R² jatuh ke 0,0827.

**Visual, berlapis:**
1. **Title card** (0–4 s): kicker `TUGAS AKHIR · MACHINE LEARNING`, judul *Meramalkan Angin Besok*, subtitle *Dari Regresi Bulanan ke Peramalan t+1*, lalu nama/NIM/kampus dalam satu blok tenang. Fade-up 12 px, tanpa bounce.
2. **Garis angin** (4–10 s): deret harian 2019–2023 dari `daily.csv` digambar kiri→kanan seperti plotter, 1.826 titik, tanpa sumbu — hanya bentuk angin Boulder yang bergolak.
3. **Angka pembuka** (10–18 s): `R² 0,97` besar di tengah, label kecil `dilaporkan paper (regresi bulanan)`. Garis tipis menghubungkannya ke deret.
4. **Pertanyaan** (18–24 s): `R² 0,97` menyusut ke kiri-atas, pertanyaan `model itu diminta meramalkan apa?` masuk sebagai baris serif.
5. **Jatuh** (24–32 s): counter turun 0,97 → 0,0827 dengan easing lambat; warna berubah ke `danger`; label `peramalan harian t+1` muncul. Tahan 1,5 s sebelum cut.

**Teks layar:** `R² 0,97` → `R² 0,0827` · `1.826 hari · 2019–2023`.

---

## Scene 2 — Data dan kontrak t+1 (0:37–1:24)

**Narasi:** menara M2, 1 menit × 5 tahun, 2,6 juta observasi → 1.826 hari, 60 bulan → kontrak informasi: fitur dikunci 23:59 hari t, target t+1, meteorologi besok dilarang, kalender boleh.

**Visual:**
1. **Skema menara** (kiri, 40%): SVG mast M2 dengan sensor 50 m, garis tanah, label `50 m`, `Boulder, Colorado`. Digambar dengan stroke-dashoffset 1,2 s.
2. **Kepadatan data** (kanan): 1.440 tick vertikal per hari menyusut jadi satu batang harian; 60 batang bulanan muncul di bawahnya. Counter `2.629.440 → 1.826 → 60`.
3. **Timeline kontrak** (tengah, menggantikan skema): kotak `Hari t` berisi enam chip fitur (lag, arah, suhu, tekanan, RH, presipitasi) mengunci satu per satu pada `23:59`; panah ke `Hari t+1` dengan target `wind_speed_50m`; ikon awan/matahari besok diberi garis merah dan label `tidak boleh dipakai`; chip `doy_sin/cos` tetap hijau dengan catatan `tanggal besok sudah diketahui`.

**Teks layar:** `1 menit → 1 hari` · `1.826 hari · 60 bulan` · `fitur: ≤ 23:59 hari t` · `target: hari t+1`.

---

## Scene 3 — Disiplin kebocoran (1:24–2:20)

**Narasi:** kebocoran bukan soal algoritma → dua baris kode → interpolasi memakai t+1 → ffill hanya masa lalu → assertion + 15 unit test → split kronologis.

**Visual:**
1. **Dua panel kode** berdampingan, syntax highlight tema terang. Kiri berlabel `dilarang` (danger), kanan `dipakai` (accent).
   - Kiri: `out[cols].interpolate(limit_area="inside")`
   - Kanan: `out[cols] = out[cols].ffill(limit=limit)`
2. **Animasi kebocoran:** satu sel `t+1` menyala merah, panah melengkung masuk ke sel `t`, lalu dicoret; di panel kanan panah hanya bergerak dari `t-2`/`t-1` ke `t`. Ini momen pendidikan utama scene.
3. **Terminal** (kanan-bawah, 8 s): `uv run pytest -q` diketik, lalu output asli `...............  [100%]` dan `15 passed in 1.36s` (output hasil run nyata, disimpan di `src/data/pytest.json`).
4. **Split bar:** tiga segmen `2019–2021 · 1.078`, `2022 · 365`, `2023 · 365`; label `tidak ada shuffling`; segmen uji diberi garis "disentuh sekali".

**Catatan:** potongan kode diambil verbatim dari `scripts/preprocess.py` dan `main.ipynb`; hanya baris relevan yang ditampilkan, dengan elipsis eksplisit.

---

## Scene 4 — Lima peramal (2:20–3:02)

**Narasi:** persistence, LR, SVR RBF, Fine Tree, RF 300 pohon; 16 fitur; tuning TimeSeriesSplit di dalam train; refit train+val; uji sekali.

**Visual:**
1. **Lima kartu model** masuk berurutan, masing-masing dengan glyph 40 px: panah datar (persistence), garis lurus (LR), kurva (SVR), pohon bercabang (Fine Tree), hutan titik (RF). Persistence berwarna `warn` dan diberi label `baseline`.
2. **Grid 16 fitur** 4×4 di bawah: delapan `lag0–lag7` berkelompok, lalu `dir_sin`, `dir_cos`, `temp`, `pressure`, `rh`, `precip`, `doy_sin`, `doy_cos`. Tiap sel menyala saat disebut.
3. **Diagram TimeSeriesSplit** (kanan, 3 fold): tiga baris blok train/test yang bergeser, label `hanya di dalam data latih`.

---

## Scene 5 — Hasil (3:02–3:54)

**Narasi:** semua mengalahkan persistence → SVR 2,0042 (−23,7%) → RF 2,0089 → LR 2,0272 → persistence R² −0,5774 → R² terbaik 0,0827 → bulanan 0,4819 → jarak 0,97→0,08 adalah soal protokol, bukan model.

**Visual:**
1. **Bar chart RMSE horizontal**, digerakkan `test_metrics.csv`: persistence 2,6282 (amber, muncul pertama), Fine Tree 2,1515, Linear Regression 2,0272, Random Forest 2,0089, SVR 2,0042 (teal, terakhir dan menyorot). Angka menghitung naik di ujung bar; garis referensi putus-putus di 2,6282.
2. **Callout reduksi:** `−23,7% RMSE` muncul di samping SVR.
3. **Tangga R²:** tiga anak tangga turun — `0,97` (paper, bulanan same-period), `0,4819` (replikasi bulanan), `0,0827` (harian t+1). Warna berubah teal→muted→danger. Label protokol di bawah tiap anak tangga.
4. **Garis waktu uji 2023** (opsional, 6 s): aktual vs SVR vs persistence dari `fig_test_timeseries` direkonstruksi sebagai garis tipis; persistence terlihat tertinggal pada perubahan rezim. Hanya jika durasi scene mencukupi.

**Teks layar:** `RMSE (m/s), uji 2023` · `baseline` · `R² maksimum 0,0827`.

---

## Scene 6 — Fitur dan pola error (3:54–4:36)

**Narasi:** arah angin dua teratas, musim ketiga, temperatur keempat → musim dingin tersulit 2,73 vs persistence 3,68 → musim panas 0,905 → angin kencang: SVR 3,02, kalah dari RF.

**Visual:**
1. **Ranked bars permutation importance**, `feature_importance.csv`, enam teratas: `wind_dir_sin` 0,0381, `wind_dir_cos` 0,0312, `doy_cos` 0,0306, `temperature_50m` 0,0262, `relative_humidity` 0,0131, `pressure` 0,0113. Arah angin dan musim teal, temperatur abu-abu dengan label `peringkat 4, bukan 1`.
2. **Panel musim:** empat kolom RMSE SVR vs persistence (DJF 2,73/3,68; MAM 2,28/2,77; JJA 0,905/1,22; SON 1,64/2,24). Batang persistence selalu lebih tinggi — pesan visual "ML menang di semua musim".
3. **Callout kelemahan:** `tertile angin tinggi: SVR 3,02 — lebih buruk dari RF 2,73`. Muncul sebagai catatan pinggir, bukan grafik penuh.

---

## Scene 7 — Penutup (4:36–5:08)

**Narasi:** tiga takeaway → error 2 m/s belum cukup untuk operasi tanpa interval ketidakpastian.

**Visual:**
1. Tiga baris takeaway masuk satu per satu, masing-masing dengan nomor mono `01/02/03`:
   - `Protokol evaluasi menentukan arti angka.`
   - `Kompleksitas bukan kunci: selisih 1%.`
   - `Error 2 m/s belum cukup untuk operasi.`
2. **Closing card:** judul video, nama, NIM, program studi, dosen pengampu, universitas; kredit kecil `Narasi: ElevenLabs · Suara: Putra`; progress rule memudar.

---

## Aturan animasi

- Durasi masuk 300–450 ms, easing `easeOutCubic`; tidak ada bounce, spin, atau parallax dekoratif.
- Setiap elemen yang muncul harus punya alasan naratif; tidak ada animasi pengisi.
- Angka menghitung naik/turun hanya bila narasi menyebut angka itu; selebihnya statis.
- Transisi antar-scene: fade 8 frame + pergeseran 24 px, bukan wipe.
- Sinkronisasi ditegakkan per scene: audio dipotong per scene, durasi scene = durasi audio + 0,6 s ekor.
