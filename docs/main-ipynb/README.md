# Dokumentasi Kode `main.ipynb`

Dokumen ini menjelaskan isi `main.ipynb` sel per sel. Fokusnya bukan hanya "baris ini melakukan apa", tetapi juga alasan di balik keputusan teknis, aliran data antar sel, artefak yang dihasilkan, dan titik-titik rawan leakage.

Urutan sel penting. Sel 28 mengganti `daily` di memori dengan salinan yang sudah diisi gap-nya. Sel 43 memakai kembali nama `X_train` untuk data harian yang sebelumnya berarti data bulanan. Menjalankan sel lama pada tahap ini bisa menghasilkan tabel yang berbeda meskipun kodenya tidak berubah.

Dokumentasi disusun dari snapshot `main.ipynb` dan `results/` pada 2 Desember 2026. Tidak ada perubahan pada `main.ipynb`, `scripts/`, atau file hasil. Jika notebook dijalankan ulang dan angka berubah, perbarui dokumentasi dari `results/` yang baru.

## Cara membaca

- **Untuk memahami hasil penelitian:** mulai dari [laporan](../../report.md), lalu periksa [metrik uji utama](../../results/test_metrics.csv) dan [tabel dekomposisi](../../results/task_decomposition.csv). Keduanya memakai tahun uji 2023, tetapi tidak membandingkan kumpulan model dan fitur yang sama.
- **Untuk menelusuri kode:** ikuti [Bab 5](05-t1-dataset-baseline.md) untuk asal fitur, target, dan persistence; [Bab 6](06-nonlinear-tuning.md) untuk tuning dan refit; lalu [Bab 8](08-task-decomposition.md) untuk perbandingan lima dan 16 fitur. Jika pertanyaannya menyangkut angka Altork, gunakan [Bab 4](04-monthly-sanity-check.md), bukan tabel t+1.

Peta di bawah mencakup setiap sel [main.ipynb](../../main.ipynb). Penjelasan sel kode menghubungkan operasi dengan masukan, hasil, dan sel pemakainya. Sel Markdown menjelaskan peran narasi atau batas eksperimen; sel itu tidak melakukan perhitungan.

## Ringkasan notebook

| Aspek | Isi |
|---|---|
| Judul | Daily One-Day-Ahead Wind Speed Forecasting, NWTC M2 |
| Tujuan | Replikasi ringan Altork (2025) pada data bulanan, lalu ekstensi utama peramalan harian t+1 |
| Lokasi | NREL/NLR National Wind Technology Center M2, Boulder, Colorado |
| Periode | 2019-01-01 sampai 2023-12-31 |
| Data masukan | `data/processed/daily.csv`, `monthly.csv`, `data_quality.csv` |
| Sumber data | MIDC `https://midcdmz.nlr.gov/apps/data_api.pl?site=NWTC` |
| Resolusi asli | 1 menit, diagregasi ke harian dan bulanan oleh `scripts/download_data.py` |
| Target utama | `wind_speed_50m` hari t+1 |
| Fitur utama | 16 fitur: lag 0-7, wind direction sin/cos, temperature, pressure, humidity, precipitation, day-of-year sin/cos |
| Baseline | Persistence, `pred(t+1) = wind_speed(t)` |
| Model | Linear Regression, SVR RBF, Fine Tree, Random Forest |
| Split utama | Kronologis berdasarkan `target_date`: train 2019-2021, validation 2022, test 2023 |
| Split sanity | Proporsi 70/15/15 dari paper; pengacakan dengan `random_state=42` adalah pilihan proyek |
| Metrik | RMSE, MSE, MAE, R2, plus reduksi RMSE/MAE terhadap persistence |
| Artefak | CSV metrik, `best_params.json`, 12 gambar di `results/figures/` |

## Lingkungan

- Python 3.14 melalui `uv`.
- Dependensi utama: `pandas`, `numpy`, `scikit-learn`, `matplotlib`, `seaborn`. Versi minimum ada di `pyproject.toml`; lockfile ada di `uv.lock`.
- Notebook dijalankan dari root repo agar path relatif `data/processed` dan `results/` valid.
- Tidak ada GPU dan tidak ada deep learning. Semua model berjalan di CPU.

## Peta 68 sel

Klik nomor bab pada baris yang diinginkan untuk langsung menuju **penjelasan sel itu**. Nomor sel dimulai dari 0 sesuai urutan di file, bukan `execution_count`. Tautan memakai ID sel dari JSON notebook sehingga tidak bergantung pada ejaan judul.

| Sel | ID | Tipe | Isi ringkas | Bab |
|---:|---|---|---|---|
| 0 | `fac515ce` | md | Pertanyaan penelitian dan sumber data | [01](01-setup.md#sel-fac515ce) |
| 1 | `c6acf37d` | md | Bagian persiapan | [01](01-setup.md#sel-c6acf37d) |
| 2 | `f517174a` | md | Konfigurasi bersama | [01](01-setup.md#sel-f517174a) |
| 3 | `1020c5fe` | code | Import, konstanta, direktori, tema | [01](01-setup.md#sel-1020c5fe) |
| 4 | `c8c77ff0` | md | Asal data olahan | [02](02-data-loading-quality.md#sel-c8c77ff0) |
| 5 | `9ffa63ac` | code | Baca tiga CSV dan periksa bentuk kalender | [02](02-data-loading-quality.md#sel-9ffa63ac) |
| 6 | `84c93aa3` | code | Hitung nilai kosong sebelum imputasi | [02](02-data-loading-quality.md#sel-84c93aa3) |
| 7 | `1cb74d34` | md | Definisi coverage per bulan | [02](02-data-loading-quality.md#sel-1cb74d34) |
| 8 | `4f11145e` | code | Coverage terendah dan duplikat sumber | [02](02-data-loading-quality.md#sel-4f11145e) |
| 9 | `acd7de44` | md | Eksplorasi sebelum modeling | [03](03-eda.md#sel-acd7de44) |
| 10 | `64dc6ba5` | code | Deret waktu angin harian | [03](03-eda.md#sel-64dc6ba5) |
| 11 | `a86a75ed` | code | Rata-rata bulanan untuk plot dari seri harian | [03](03-eda.md#sel-a86a75ed) |
| 12 | `8401f0b6` | code | Histogram dan statistik target | [03](03-eda.md#sel-8401f0b6) |
| 13 | `7a37278e` | code | Rata-rata dan sebaran per bulan kalender | [03](03-eda.md#sel-7a37278e) |
| 14 | `458b4a8b` | code | Korelasi Pearson pada hari yang sama | [03](03-eda.md#sel-458b4a8b) |
| 15 | `0082a4c2` | md | Batas replikasi bulanan | [04](04-monthly-sanity-check.md#sel-0082a4c2) |
| 16 | `b1a0655f` | md | Dataset dan split sanity | [04](04-monthly-sanity-check.md#sel-b1a0655f) |
| 17 | `bd181557` | code | Lima fitur dan split 42/9/9 | [04](04-monthly-sanity-check.md#sel-bd181557) |
| 18 | `7b95b03f` | md | Aturan scaler dan refit | [04](04-monthly-sanity-check.md#sel-7b95b03f) |
| 19 | `b006a032` | code | Evaluasi tiga model bulanan | [04](04-monthly-sanity-check.md#sel-b006a032) |
| 20 | `4c17d71d` | md | Hasil proyek dan pembanding paper | [04](04-monthly-sanity-check.md#sel-4c17d71d) |
| 21 | `3aa65acd` | code | Metrik, angka Altork dan arti `NaN` di notebook | [04](04-monthly-sanity-check.md#sel-3aa65acd) |
| 22 | `81d8cabd` | md | Pertanyaan stabilitas split | [04](04-monthly-sanity-check.md#sel-81d8cabd) |
| 23 | `e191b17a` | code | Ringkasan 1.000 split dan cara membaca histogram | [04](04-monthly-sanity-check.md#sel-e191b17a) |
| 24 | `1e2d0dae` | md | Waktu penerbitan dan target t+1 | [05](05-t1-dataset-baseline.md#sel-1e2d0dae) |
| 25 | `00262460` | md | Daftar masukan model utama | [05](05-t1-dataset-baseline.md#sel-00262460) |
| 26 | `396d64c7` | code | Definisi 16 fitur | [05](05-t1-dataset-baseline.md#sel-396d64c7) |
| 27 | `43dddc27` | md | Batas pengisian gap fitur | [05](05-t1-dataset-baseline.md#sel-43dddc27) |
| 28 | `5f5952a6` | code | Pengisian sekali, lag, target dan kalender | [05](05-t1-dataset-baseline.md#sel-5f5952a6) |
| 29 | `bfc03053` | md | Pemeriksaan asal nilai target dan lag | [05](05-t1-dataset-baseline.md#sel-bfc03053) |
| 30 | `6715be56` | code | Empat assertion dan batas audit leakage | [05](05-t1-dataset-baseline.md#sel-6715be56) |
| 31 | `968b6872` | md | Tanggal yang menentukan split | [05](05-t1-dataset-baseline.md#sel-968b6872) |
| 32 | `cb7c72bc` | code | Split kronologis berdasarkan `target_date` | [05](05-t1-dataset-baseline.md#sel-cb7c72bc) |
| 33 | `fb748a06` | md | Kontrak metrik bersama | [05](05-t1-dataset-baseline.md#sel-fb748a06) |
| 34 | `1a0beb9d` | code | Fungsi metrik dan reset daftar hasil | [05](05-t1-dataset-baseline.md#sel-1a0beb9d) |
| 35 | `f7643df3` | md | Baseline tanpa pelatihan | [05](05-t1-dataset-baseline.md#sel-f7643df3) |
| 36 | `8a04dd52` | code | RMSE dan MAE persistence | [05](05-t1-dataset-baseline.md#sel-8a04dd52) |
| 37 | `b2195a1f` | md | Model linear 16 fitur | [05](05-t1-dataset-baseline.md#sel-b2195a1f) |
| 38 | `0bc1d97a` | code | Scaler train-only, validasi LR, refit | [05](05-t1-dataset-baseline.md#sel-0bc1d97a) |
| 39 | `2adfdfdf` | md | Tabel sementara | [05](05-t1-dataset-baseline.md#sel-2adfdfdf) |
| 40 | `2d2dbbe7` | code | Reduksi terhadap persistence dan CSV dua model | [05](05-t1-dataset-baseline.md#sel-2d2dbbe7) |
| 41 | `919effe4` | md | Protokol tuning dan refit | [06](06-nonlinear-tuning.md#sel-919effe4) |
| 42 | `b1e28107` | md | Data bersama untuk tiga pencarian | [06](06-nonlinear-tuning.md#sel-b1e28107) |
| 43 | `7998bf92` | code | `TimeSeriesSplit` dan matriks harian X/y | [06](06-nonlinear-tuning.md#sel-7998bf92) |
| 44 | `be8659e4` | md | SVR dengan kernel RBF | [06](06-nonlinear-tuning.md#sel-be8659e4) |
| 45 | `7289548f` | code | Grid SVR dengan scaler di dalam fold | [06](06-nonlinear-tuning.md#sel-7289548f) |
| 46 | `49501c32` | md | Fine Tree sebagai pohon tunggal | [06](06-nonlinear-tuning.md#sel-49501c32) |
| 47 | `5d085f5c` | code | Grid kedalaman dan ukuran daun | [06](06-nonlinear-tuning.md#sel-5d085f5c) |
| 48 | `9146558b` | md | Paralelisme Random Forest | [06](06-nonlinear-tuning.md#sel-9146558b) |
| 49 | `f96259c7` | code | Grid Random Forest | [06](06-nonlinear-tuning.md#sel-f96259c7) |
| 50 | `22d3126f` | md | Validasi sebelum refit | [06](06-nonlinear-tuning.md#sel-22d3126f) |
| 51 | `f99466ab` | code | Validasi 2022 dan uji model final pada 2023 | [06](06-nonlinear-tuning.md#sel-f99466ab) |
| 52 | `1a1b6330` | md | Konfigurasi dan metrik sebagai artefak terpisah | [06](06-nonlinear-tuning.md#sel-1a1b6330) |
| 53 | `eefd2e8e` | code | Simpan hiperparameter dan RMSE validasi ke JSON | [06](06-nonlinear-tuning.md#sel-eefd2e8e) |
| 54 | `6b35c3ea` | code | Metrik uji lima prediktor | [06](06-nonlinear-tuning.md#sel-6b35c3ea) |
| 55 | `0eb5f1f7` | md | Aturan memilih model yang dijelaskan | [07](07-importance-error-analysis.md#sel-0eb5f1f7) |
| 56 | `e8699c66` | md | Tiga ukuran peran fitur | [07](07-importance-error-analysis.md#sel-e8699c66) |
| 57 | `c905a828` | code | Permutasi SVR, impurity RF, koefisien LR | [07](07-importance-error-analysis.md#sel-c905a828) |
| 58 | `155953fd` | md | Error menurut musim target | [07](07-importance-error-analysis.md#sel-155953fd) |
| 59 | `758a3c4d` | code | Label musim dan level, prediksi, metrik per musim | [07](07-importance-error-analysis.md#sel-758a3c4d) |
| 60 | `3bd31ad1` | md | Error menurut level target aktual | [07](07-importance-error-analysis.md#sel-3bd31ad1) |
| 61 | `10c724b6` | code | Perbedaan RMSE dan MAE per tertil | [07](07-importance-error-analysis.md#sel-10c724b6) |
| 62 | `3f68a756` | md | Visualisasi prediksi | [07](07-importance-error-analysis.md#sel-3f68a756) |
| 63 | `b11163a0` | code | Deret pada tanggal fitur, scatter dan residual | [07](07-importance-error-analysis.md#sel-b11163a0) |
| 64 | `1723458e` | md | Batas ringkasan eksperimen utama | [07](07-importance-error-analysis.md#sel-1723458e) |
| 65 | `026e35e2` | code | Ringkasan peringkat uji dan fitur SVR | [07](07-importance-error-analysis.md#sel-026e35e2) |
| 66 | `1776c16e` | md | Pertanyaan resolusi dan horizon | [08](08-task-decomposition.md#sel-1776c16e) |
| 67 | `27ca55c0` | code | Bandingkan empat setup dan baris penghubung SVR | [08](08-task-decomposition.md#sel-27ca55c0) |

## Alur data

```
MIDC API (data 1 menit)
        |
        v
scripts/download_data.py
  fetch_month: unduh per bulan, checkpoint/resume
        |
        v
data/raw/nwtc_YYYY_MM.csv
        |
        | load_month (download_data.py): baca CSV, simpan kemunculan pertama per menit
        v
scripts/preprocess.py
  parse_midc: MST HHMM, sentinel, physical bounds, wind_dir mod 360
  aggregate_daily: mean, vector mean arah, presipitasi, completeness 75%
  aggregate_monthly: agregasi langsung dari data 1 menit
        |
        v
data/processed/daily.csv, monthly.csv, data_quality.csv
        |
        v
main.ipynb
  Section 2: load dan validasi bentuk data
  Section 3: EDA
  Section 4: sanity check bulanan, split acak 42/9/9
  Section 5: dataset t+1, audit leakage, split kronologis, persistence, LR
  Section 6: tuning SVR, Fine Tree, Random Forest, refit train+val
  Section 7: feature importance, error per musim/level, visualisasi
  Section 8: task decomposition
        |
        v
results/*.csv, results/best_params.json, results/figures/*.png
```

Penjelasan pipeline ada di `scripts/download_data.py` dan `scripts/preprocess.py`. Notebook tidak mengunduh data dan tidak menjalankan agregasi; ia hanya membaca hasil olahan. Karena itu, pemahaman aturan MST, sentinel, presipitasi, dan arah angin penting untuk membaca notebook dengan benar.

## Siklus hidup variabel penting

| Variabel | Dibuat | Isi | Catatan |
|---|---|---|---|
| `daily` | Sel 5 | 1.826 baris, 10 kolom, indeks tanggal | Sel 28 mengganti objek di memori dengan salinan yang sudah diisi; `daily.csv` tidak ditulis |
| `monthly` | Sel 5 | 60 baris, index `PeriodIndex` bulanan | Dipakai sanity check dan task decomposition |
| `quality` | Sel 5 | 60 baris kualitas bulanan | Dipakai untuk coverage |
| `sanity` | Sel 17 | 60 baris, 10 kolom bulanan | `dropna` memeriksa lima fitur dan target tanpa membuang kolom lain; indeks tetap `PeriodIndex` |
| `X`, `y` | Sel 17 | Fitur dan target sanity | Masukan split; Sel 19 memakai hasil split-nya |
| `X_train`, `X_val`, `X_test` | Sel 17 | Split sanity 42/9/9 | Ditimpa di Sel 43 dengan data t+1 |
| `sup` | Sel 28 | 1.808 baris supervised | Index tanggal fitur t; `target_date` = t+1 |
| `train`, `val`, `test` | Sel 32 | Subset `sup` berdasarkan `target_date` | 1.078/365/365 baris |
| `X_train`, `y_train`, `X_val`, `y_val`, `X_test`, `y_test` | Sel 43 | Matriks t+1 | Nama sama dengan sanity, isi berbeda |
| `X_trainval`, `y_trainval` | Sel 17, lalu Sel 43 | 51 bulan pada split sanity; kemudian 1.443 contoh harian | Sel 51 memakai gabungan **harian** untuk refit |
| `results` | Sel 34 | List dict metrik | Bertambah dari 2 menjadi 5 baris |
| `metrics_df` | Sel 40, lalu Sel 54 | DataFrame metrik | Sel 40 versi intermediate, Sel 54 versi final 5 model |
| `final_models` | Sel 38, diupdate Sel 51 | Dict model fitted | LR, SVR, Fine Tree, Random Forest |
| `test_eval` | Sel 59 | `test` plus season, level, prediksi | Dipakai error analysis dan plot |
| `model_predictions` | Sel 59 | Dict array prediksi 5 model | Termasuk persistence |
| `importance` | Sel 57 | 16 baris importance | Disimpan ke CSV |
| `stability`, `summary` | Sel 23 | Hasil 1.000 split | Disimpan ke CSV |
| `decomposition` | Sel 67 | 5 baris task decomposition | Disimpan ke CSV |
| `best_model_name`, `best_ml_model` | Sel 57 | Model ML dengan RMSE uji terendah pada perbandingan utama 16 fitur | SVR pada 2023; tidak mencakup LR lima fitur di Sel 67 |

## Artefak yang dihasilkan

| Artefak | Sel | Isi |
|---|---:|---|
| `results/sanity_check_metrics.csv` | 21 | RMSE, MSE, MAE, R2 tiga model sanity |
| `results/monthly_split_stability.csv` | 23 | 1.000 baris split, seed, R2, RMSE |
| `results/monthly_split_stability_summary.csv` | 23 | Median, p05, p95, min, max, share R2 di atas ambang |
| `results/test_metrics.csv` | 40 lalu 54 | Versi final berisi lima model dan reduksi terhadap persistence |
| `results/best_params.json` | 53 | Hyperparameter SVR, Fine Tree, RF dan validation RMSE |
| `results/feature_importance.csv` | 57 | RF impurity, permutation mean/std, koefisien LR |
| `results/error_by_season.csv` | 59 | RMSE/MAE per musim untuk lima model |
| `results/error_by_level.csv` | 61 | RMSE/MAE per level target untuk lima model |
| `results/task_decomposition.csv` | 67 | Lima setup dekomposisi tugas |
| `results/figures/fig_daily_wind_speed.png` | 10 | Time series harian |
| `results/figures/fig_monthly_wind_speed.png` | 11 | Rata-rata bulanan dari daily |
| `results/figures/fig_target_distribution.png` | 12 | Histogram target |
| `results/figures/fig_monthly_climatology.png` | 13 | Klimatologi bulanan |
| `results/figures/fig_correlation.png` | 14 | Heatmap korelasi |
| `results/figures/fig_monthly_split_stability.png` | 23 | Histogram stabilitas R2 |
| `results/figures/fig_feature_importance.png` | 57 | Top-10 permutation importance |
| `results/figures/fig_error_by_season.png` | 59 | Bar chart RMSE per musim |
| `results/figures/fig_error_by_level.png` | 61 | Bar chart RMSE per level |
| `results/figures/fig_test_timeseries.png` | 63 | Actual vs predicted test 2023 |
| `results/figures/fig_test_scatter.png` | 63 | Scatter predicted vs actual |
| `results/figures/fig_residuals.png` | 63 | Histogram residual |

## Angka kunci

### Sanity check bulanan

| Model | RMSE | MSE | MAE | R2 |
|---|---:|---:|---:|---:|
| Linear Regression | 0.4923 | 0.2424 | 0.3380 | 0.4819 |
| Fine Tree | 0.5156 | 0.2658 | 0.4189 | 0.4318 |
| SVR | 0.5372 | 0.2886 | 0.3754 | 0.3831 |

Sumber hasil proyek: [sanity_check_metrics.csv](../../results/sanity_check_metrics.csv). Referensi terpisah: [Altork (2025), Tabel 2](https://doi.org/10.1016/j.ijft.2025.101217). Empat entri `NaN` di tabel pembanding Sel 21 berarti metrik tidak disalin ke notebook; Tabel 2 paper melaporkannya.

### Peramalan t+1 pada test 2023

| Model | RMSE | MSE | MAE | R2 | Reduksi RMSE vs persistence (%) | Reduksi MAE vs persistence (%) |
|---|---:|---:|---:|---:|---:|---:|
| SVR | 2.0042 | 4.0170 | 1.3523 | 0.0827 | 23.74 | 24.93 |
| Random Forest | 2.0089 | 4.0355 | 1.4219 | 0.0784 | 23.56 | 21.07 |
| Linear Regression | 2.0272 | 4.1096 | 1.4405 | 0.0615 | 22.87 | 20.03 |
| Fine Tree | 2.1515 | 4.6288 | 1.5357 | -0.0570 | 18.14 | 14.75 |
| Persistence | 2.6282 | 6.9074 | 1.8013 | -0.5774 | 0.00 | 0.00 |

Semua model ML pada [perbandingan utama](../../results/test_metrics.csv) menurunkan RMSE terhadap persistence. Pada 16 fitur, selisih RF dan SVR hanya 0.0046 m/s (dihitung sebelum pembulatan); RF-lah yang memiliki RMSE [validasi](../../results/best_params.json) terendah. Peringkat uji ini deskriptif, bukan bukti SVR unggul pada tahun lain.

### Stabilitas split sanity

| Metrik | Nilai |
|---|---:|
| Jumlah split | 1.000 |
| Median R2 | 0.4240 |
| p05 | -4.5840 |
| p95 | 0.7826 |
| Minimum | -18.5842 |
| Maksimum | 0.9160 |
| Proporsi R2 > 0.90 | 0.005 |
| Proporsi R2 > 0.95 | 0.000 |
| Proporsi R2 > 0.97 | 0.000 |
| Split dengan R2 < -1 (tetap dihitung di batang paling kiri pada posisi -1) | 157 |
| Split dengan R2 di atas nilai tesis 0.4819 | 440 (44.0%) |

### Task decomposition

| Setup | Fitur | Model | n test | R2 | RMSE |
|---|---:|---|---:|---:|---:|
| Bulanan same-period | 5 | LR | 12 | 0.4885 | 0.3835 |
| Harian same-period | 5 | LR | 365 | 0.2694 | 1.7887 |
| Harian t+1 | 5 | LR | 365 | 0.0916 | 1.9945 |
| Harian t+1 | 16 | LR | 365 | 0.0615 | 2.0272 |
| Harian t+1 | 16 | SVR | 365 | 0.0827 | 2.0042 |

LR lima fitur justru mencatat RMSE t+1 terendah pada [tabel dekomposisi](../../results/task_decomposition.csv): 1.9945 m/s pada 365 tanggal target yang sama. Ia tidak termasuk kandidat Sel 57. Lima dan 16 fitur juga menggunakan representasi arah angin berbeda, jadi selisih ini tidak mengukur efek lag saja.

## Kontrak anti-leakage

Notebook ini memakai beberapa aturan yang harus dijaga jika sel diubah.

1. Fitur meteorologi hanya memakai informasi sampai akhir hari t. Target adalah `wind_speed_50m` hari t+1.
2. `fill_feature_gaps` memakai `ffill(limit=2)`, bukan interpolasi linear. Interpolasi linear bisa menarik nilai dari hari t+1.
3. `wind_speed_50m` dan target tidak pernah diisi. Baris dengan lag atau target hilang dibuang.
4. Split utama memakai `target_date`, bukan tanggal fitur. Baris dengan fitur 2021-12-31 dan target 2022-01-01 masuk validation, karena forecast-nya untuk 2022.
5. Untuk LR dan SVR pada eksperimen utama, scaler validasi di-fit pada train. Scaler model final di-fit kembali pada train+validation. Fine Tree dan RF tidak memakai scaler.
6. Pada tugas t+1, `GridSearchCV` memakai `TimeSeriesSplit(n_splits=3)` di dalam train, tanpa pengacakan. Untuk tuning bulanan, Sel 19 menggunakan `KFold` acak.
7. Hanya analisis bulanan yang mengacak pembagian 70/15/15. Paper menyebut proporsinya, bukan bulan uji atau seed yang dapat dipakai kembali.
8. `doy_sin` dan `doy_cos` memakai tanggal target t+1. Ini bukan leakage karena tanggal target sudah diketahui saat forecast diterbitkan.
9. Lag boleh melewati batas split karena hanya melihat ke belakang. Yang dilarang adalah fitur yang melihat target t+1 atau meteorologi t+1.
10. Hiperparameter dipilih di data latih. Secara terpisah, Sel 57 memilih **model yang akan dijelaskan** dari peringkat uji 2023. Ini bukan kebocoran fitur t+1, tetapi 2023 tidak lagi menjadi uji independen untuk mengklaim kinerja pemenang yang baru dipilih. Untuk memilih model sebelum tahun prakiraan, gunakan validasi.

## Catatan eksekusi

- Notebook memiliki 68 sel: 34 markdown dan 34 code.
- Tiga sel kode memiliki `execution_count: null` dan daftar output kosong: Sel 3 (`1020c5fe`, setup tanpa angka hasil), Sel 23 (`e191b17a`, stabilitas split), dan Sel 67 (`27ca55c0`, dekomposisi). Untuk dua sel terakhir, angka di dokumentasi berasal dari CSV di `results/`, bukan dari output tersimpan. Metadata itu tidak menentukan apakah sel pernah dijalankan di sesi lain.
- **Jangan jalankan Sel 28 dua kali berturut-turut tanpa memuat ulang `daily.csv` (Sel 5).** Satu kali `ffill(limit=2)` menyisakan 10 suhu kosong dan menghasilkan 1.808 baris supervised. Pengulangan pada hasilnya menyisakan 4 suhu kosong dan menghasilkan 1.814 baris; nilai isian pertama ikut diteruskan. Untuk mereproduksi semua angka, mulai dari kernel baru dan jalankan sel berurutan.
- `X_train`, `X_val`, `X_test`, `y_train`, `y_val`, `y_test` dipakai dua kali dengan arti berbeda: split sanity di Sel 17 dan split t+1 di Sel 43. Setelah Sel 43, nama-nama itu merujuk data t+1.
- `metrics_df` dibuat di Sel 40 untuk LR dan persistence, lalu ditimpa di Sel 54 setelah lima model selesai. File `test_metrics.csv` juga ditimpa. Versi yang berlaku adalah versi Sel 54.
- `results` adalah list yang tumbuh. Urutannya: persistence, LR, SVR, Fine Tree, RF. Sel 36 mengambil `results[0]` sebagai persistence, jadi urutan ini penting.
- `final_models` dibuat di Sel 38 dan diupdate di Sel 51. Sel 57 dan seterusnya bergantung pada dict ini.
- `sanity_features` didefinisikan di Sel 17 dan dipakai lagi di Sel 67. Section 8 bergantung pada Section 4.
- `display` adalah fungsi built-in Jupyter, bukan import dari pandas.
- Tidak ada `np.random.seed` global. Seed 42 diberikan pada pengacakan yang relevan: split bulanan utama, `KFold` acak, estimator pohon/RF, dan permutation importance. `TimeSeriesSplit` tidak mengacak data, `GridSearchCV` mengevaluasi seluruh grid, dan Sel 23 sengaja memakai seed 0 sampai 999.

## Cara verifikasi

Jalankan dari root repo:

```bash
uv sync
uv run pytest -q
uv run jupyter nbconvert --to notebook --execute main.ipynb --output /tmp/opencode/main_executed.ipynb
```

`--output` memindahkan **salinan notebook** hasil eksekusi, bukan CSV/JSON/gambar: sel tetap menulis ke `results/` relatif terhadap root repo. Jika hanya ingin memeriksa angka yang sudah ada, baca CSV tanpa mengeksekusi notebook.

Setelah eksekusi, periksa:

- `results/test_metrics.csv` berisi lima model.
- `results/best_params.json` berisi tiga model non-linear.
- `results/figures/` berisi 12 gambar.
- Tidak ada assertion yang gagal.
- Jumlah baris `daily` tetap 1.826 dan `monthly` tetap 60.

## Glosarium

| Istilah | Arti di notebook ini |
|---|---|
| t | Hari fitur, hari saat forecast diterbitkan (akhir hari, 23:59) |
| t+1 | Hari target yang diramalkan |
| same-period | Fitur dan target berasal dari periode yang sama, bukan peramalan |
| Persistence | Baseline `pred(t+1) = wind_speed(t)` |
| Lag 0 | Nilai wind speed hari t |
| Lag k | Nilai wind speed hari t-k |
| `target_date` | Tanggal target, selalu index + 1 hari |
| `doy` | Day-of-year tanggal target |
| `ffill` | Forward fill, mengisi NaN dengan nilai terakhir yang diketahui |
| Leakage | Informasi masa depan masuk ke fitur atau proses training |
| TimeSeriesSplit | Cross-validation yang menjaga urutan waktu, training selalu di masa lalu |
| KFold | Pembagian ke k fold; di sanity check `shuffle=True` dan seed 42. Pengacakan bukan sifat wajib `KFold` |
| MinMaxScaler | Menggunakan min/max data fit; nilai latih dipetakan ke [-1, 1]. Nilai uji di luar rentang latih dapat melampaui batas itu |
| SVR RBF | Support Vector Regression dengan kernel radial basis function |
| Fine Tree | Decision tree regression dengan kedalaman/daun yang dibatasi |
| Random Forest | Ensemble banyak decision tree dengan bootstrap dan subset fitur |
| Permutation importance | Penurunan performa saat satu fitur diacak, diukur pada data evaluasi |
| Impurity importance | Kontribusi fitur terhadap penurunan impurity di Random Forest, bias ke fitur kontinu |
| qcut | Memotong target menjadi kuantil, di sini tiga level low/mid/high |
| R2 | Koefisien determinasi, 1 sempurna, 0 sebaik rata-rata, negatif lebih buruk dari rata-rata |

## Referensi file

- `main.ipynb`: notebook yang didokumentasikan.
- `scripts/preprocess.py`: `parse_midc`, `fill_feature_gaps`, `aggregate_daily`, `aggregate_monthly`.
- `scripts/download_data.py`: pengunduh dan agregasi ke CSV.
- `scripts/split_stability.py`: `split_42_9_9`, `run_split_stability`, `summarize_split_stability`.
- `scripts/task_decomposition.py`: `fit_evaluate`, `build_task_decomposition`.
- `results/`: CSV dan figure yang menjadi sumber angka.
- `report.md`: laporan naratif; angka di laporan harus konsisten dengan `results/`.
- `docs/superpowers/specs/2026-11-24-wind-speed-forecasting-design.md`: design doc dan kontrak scope.
