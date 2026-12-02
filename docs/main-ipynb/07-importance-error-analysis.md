# Bab 7: Feature Importance and Error Analysis

Bab ini mencakup Sel 55 sampai Sel 65. Isinya adalah analisis fitur mana yang paling berpengaruh, bagaimana error tersebar per musim dan per level wind speed, serta visualisasi prediksi dan residual pada test 2023.

<a id="sel-0eb5f1f7"></a>

## Sel 55: `0eb5f1f7` - Aturan pemilihan model dan koefisien

**Tipe:** markdown.

**Isi:** heading `## 7. Feature Importance and Error Analysis`. Sel menetapkan model yang akan dijelaskan: pilih RMSE uji terendah di antara empat model ML dengan 16 fitur, tetap laporkan persistence sebagai pembanding. Koefisien LR yang ditampilkan berasal dari model final yang memakai Min-Max pada train+validation; satuan koefisien mengikuti fitur hasil scaling, bukan satuan fisik asli.

**Fungsi:** menetapkan aturan:
1. Model ML terbaik = RMSE test terendah di antara LR, SVR, Fine Tree, RF. Persistence tidak ikut kandidat karena ia baseline, bukan model ML.
2. Jika persistence lebih baik, itu tetap dilaporkan, bukan disembunyikan.
3. Koefisien LR dibaca pada skala Min-Max, bukan skala asli.

**Catatan:** pemilihan model berdasarkan RMSE test membuat metrik test tidak sepenuhnya menjadi holdout untuk pemilihan model. Ini keputusan protokol tesis. Untuk klaim performa deployment, sebaiknya model dipilih berdasarkan validation, lalu test dipakai sekali. Dokumentasikan keterbatasan ini saat membaca hasil.

<a id="sel-e8699c66"></a>

## Sel 56: `e8699c66` - Heading feature importance

**Tipe:** markdown.

**Isi:** heading `### 7.1 Feature importance`.

**Fungsi:** mengantar tiga pertanyaan berbeda di Sel 57: fitur mana yang mengubah RMSE SVR ketika diacak, mana yang dipakai RF untuk membelah data latih, dan apa tanda koefisien pada model linear.

<a id="sel-c905a828"></a>

## Sel 57: `c905a828` - Permutation importance, impurity, koefisien LR

**Tipe:** code. **Execution count:** 28.

**Tujuan:** mengukur importance fitur dengan tiga pendekatan: permutation importance pada model ML terbaik (SVR), impurity importance dari Random Forest, dan koefisien Linear Regression.

**Dependensi:** Sel 54 (`metrics_df`), Sel 51 (`final_models`), Sel 43 (`X_test`, `y_test`), Sel 26 (`FEATURES`), Sel 3 (`permutation_importance`, `RANDOM_STATE`, `pd`, `np`, `plt`, `FIG_DIR`, `RESULTS_DIR`).

**Input:** `metrics_df`, `final_models`, `X_test`, `y_test`.

**Output:**

- `ml_metrics`: metrik tanpa persistence.
- `best_model_name`: SVR.
- `best_ml_model`: model SVR final.
- `perm`: objek hasil permutation importance.
- `importance`: DataFrame 16 baris.
- `results/feature_importance.csv`.
- Figure `fig_feature_importance.png`.
- Tampilan tabel importance.

**Alur:**

1. Exclude persistence, ambil model dengan RMSE terendah.
2. Ambil model dari `final_models`.
3. Hitung permutation importance pada test.
4. Ambil RF impurity importance dan koefisien LR.
5. Susun DataFrame, urutkan permutation mean, simpan CSV.
6. Plot top 10.
7. Tampilkan tabel.

**Detail kode:**

```python
ml_metrics = metrics_df[metrics_df["model"] != "Persistence"].reset_index(drop=True)
best_model_name = ml_metrics.loc[0, "model"]
best_ml_model = final_models[best_model_name]
print("best ML model:", best_model_name)
```

- `metrics_df` sudah diurutkan RMSE di Sel 54.
- Filter `!= "Persistence"` menyisakan empat model ML.
- `.reset_index(drop=True)` memberi index 0-3.
- `loc[0, "model"]` mengambil model dengan RMSE terendah, yaitu SVR.
- `best_ml_model` adalah pipeline SVR yang sudah fit pada train+validation.
- Output: `best ML model: SVR`.

```python
rf_model = final_models["Random Forest"]
perm = permutation_importance(
    best_ml_model, X_test, y_test, n_repeats=30, random_state=RANDOM_STATE,
    scoring="neg_root_mean_squared_error", n_jobs=-1,
)
```

- `rf_model` diambil terpisah untuk `feature_importances_`.
- `permutation_importance`:
  - Untuk setiap fitur, acak nilai fitur di `X_test` sebanyak `n_repeats=30`.
  - Prediksi ulang dan hitung RMSE.
  - `importances_mean` = rata-rata kenaikan RMSE dibanding baseline.
  - `importances_std` = standar deviasi kenaikan RMSE antar-repeat.
  - `scoring="neg_root_mean_squared_error"` berarti importance positif = RMSE naik saat fitur diacak, sehingga fitur penting.
  - `random_state=42` mengontrol pengacakan.
   - `n_jobs=-1` mengizinkan perhitungan paralel antarfitur; 30 pengulangan per fitur mengukur variasi akibat pengacakan.
- Nilai acuan di sini adalah RMSE **SVR pada `X_test` asli**, bukan RMSE persistence. Misalnya, `wind_dir_sin` bernilai 0.0381: mengacak kolom itu menaikkan RMSE SVR rata-rata 0.0381 m/s pada 2023. Simpangan bakunya adalah variasi antaracak pada tahun yang sama, bukan interval kepercayaan untuk tahun lain.
- Model yang dievaluasi adalah SVR, bukan RF.

```python
importance = pd.DataFrame({
    "feature": FEATURES,
    "rf_impurity": rf_model.feature_importances_,
    "permutation_mean": perm.importances_mean,
    "permutation_std": perm.importances_std,
    "lr_coef": final_models["Linear Regression"].named_steps["linearregression"].coef_,
}).sort_values("permutation_mean", ascending=False).reset_index(drop=True)
```

- `FEATURES` panjang 16, sama dengan panjang ketiga array.
- `rf_impurity`: impurity-based importance dari RF. Nilai 16 fitur berjumlah 1. Biasanya bias ke fitur kontinu dengan banyak nilai unik.
- `permutation_mean`/`std`: dari SVR pada test.
- `lr_coef`: koefisien LR dari pipeline final. `named_steps["linearregression"]` mengakses step LR. Koefisien dalam skala MinMax [-1, 1] yang di-fit pada train+validation.
- Sort by permutation mean, descending.
- `.reset_index(drop=True)` memberi index 0-15.

```python
importance.to_csv(RESULTS_DIR / "feature_importance.csv", index=False)
```

- Menyimpan tabel 16 baris.

```python
top_importance = importance.head(10).iloc[::-1]
fig, ax = plt.subplots(figsize=(8, 5))
ax.barh(top_importance["feature"], top_importance["permutation_mean"],
        xerr=top_importance["permutation_std"], color="tab:blue")
ax.set_xlabel("RMSE increase (permutation importance)")
ax.set_title(f"Top-10 permutation importance — {best_model_name} (test 2023)")
fig.savefig(FIG_DIR / "fig_feature_importance.png", dpi=150, bbox_inches="tight")
plt.show()
```

- `head(10)` mengambil 10 teratas.
- `.iloc[::-1]` membalik urutan agar fitur terpenting muncul di atas pada `barh`. `barh` menggambar dari bawah ke atas.
- `xerr=permutation_std` memberi error bar.
- Judul menyebut model (SVR) dan tahun test.
- Figure disimpan.

**Hasil eksekusi:**

| Peringkat | Fitur | Permutation mean | Permutation std | RF impurity | LR coef |
|---:|---|---:|---:|---:|---:|
| 1 | `wind_dir_sin` | 0.0381 | 0.0156 | 0.0644 | -0.2174 |
| 2 | `wind_dir_cos` | 0.0312 | 0.0139 | 0.0682 | -0.2522 |
| 3 | `doy_cos` | 0.0306 | 0.0162 | 0.1041 | 0.5544 |
| 4 | `temperature_50m` | 0.0262 | 0.0082 | 0.0612 | 0.3897 |
| 5 | `relative_humidity` | 0.0131 | 0.0072 | 0.0873 | -0.2206 |
| 6 | `wind_speed_lag4` | 0.0115 | 0.0044 | 0.0481 | -0.0055 |
| 7 | `pressure` | 0.0113 | 0.0049 | 0.0859 | -1.0300 |
| 8 | `wind_speed_lag0` | 0.0080 | 0.0107 | 0.1293 | 1.6086 |
| 9 | `wind_speed_lag6` | 0.0056 | 0.0031 | 0.0433 | -0.1237 |
| 10 | `wind_speed_lag1` | 0.0053 | 0.0042 | 0.0556 | -0.1545 |
| 11 | `doy_sin` | 0.0049 | 0.0064 | 0.0403 | 0.1324 |
| 12 | `precipitation` | -0.0004 | 0.0027 | 0.0104 | -0.6782 |
| 13 | `wind_speed_lag5` | -0.0011 | 0.0023 | 0.0461 | 0.0129 |
| 14 | `wind_speed_lag3` | -0.0036 | 0.0020 | 0.0526 | 0.1729 |
| 15 | `wind_speed_lag7` | -0.0051 | 0.0046 | 0.0490 | -0.1791 |
| 16 | `wind_speed_lag2` | -0.0309 | 0.0114 | 0.0542 | 0.6550 |

**Interpretasi:**

- Pada SVR yang diuji, dua komponen arah dan `doy_cos` memberi tiga kenaikan RMSE terbesar saat diacak satu per satu. Ini peringkat untuk model, tahun, dan cara pengacakan ini, bukan peringkat penyebab fisik kecepatan angin.
- `wind_speed_lag0` hanya peringkat 8 dengan permutation mean 0.0080, meskipun RF impurity menempatkannya pertama (0.1293) dan koefisien LR-nya besar (1.6086). Ini bukan kontradiksi, tetapi perbedaan metode:
  - RF impurity mengukur seberapa sering fitur dipakai untuk split dan seberapa besar penurunan impurity di training. Fitur kontinu seperti lag0 mudah dipakai dan bisa terlihat penting.
  - Permutation importance mengukur kenaikan RMSE saat fitur diacak di test. Jika fitur lain (lag1-lag7) berkorelasi dan bisa menggantikan lag0, mengacak lag0 saja tidak menghancurkan prediksi. Importance-nya terbagi di antara lag yang berkorelasi.
  - Koefisien LR mengukur efek kondisional pada model linear, bukan importance global.
- `wind_dir_sin` dan `wind_dir_cos` berasal dari sudut yang sama. Mengacak sinus saja sambil mempertahankan kosinus bisa membentuk pasangan yang tidak mewakili sudut asli (sin² + cos² tidak lagi mendekati 1). Jangan menjumlahkan dua skor individual sebagai “importance total arah”; sel ini tidak mengacak keduanya bersama.
- `doy_cos` penting, `doy_sin` lebih rendah. Ini berarti komponen musiman tertentu lebih informatif di test 2023. Jangan menyimpulkan bahwa setengah siklus musiman tidak penting; encoding sin/cos bekerja bersama.
- `pressure` memiliki koefisien LR -1.03 pada skala fitur model. Nilai permutation 0.0113 adalah perubahan RMSE **SVR** dalam m/s. Angka kedua tidak mengukur kekuatan atau kestabilan koefisien pertama.
- `precipitation` memiliki permutation mean -0.0004 m/s pada SVR. Mengacak presipitasi hampir tidak mengubah RMSE uji secara rata-rata; tabel ini tidak menguji kestabilan koefisien LR-nya.
- Nilai permutation negatif (lag2 -0.0309, lag7 -0.0051, lag3 -0.0036, lag5 -0.0011, precipitation -0.0004) berarti mengacak fitur tersebut tidak menaikkan RMSE, bahkan sedikit menurunkannya. Ini bisa terjadi karena noise, redundansi, atau interaksi. Jangan menafsirkan sebagai "fitur berbahaya"; tafsirkan sebagai "tidak ada bukti kontribusi positif yang stabil".
- Untuk `lag0`, mean 0.0080 m/s dan std antaracak 0.0107 m/s. Hasil berubah menurut **nilai hari mana** yang saling ditukar dalam kolom yang sama. Statistik itu tidak membuktikan korelasi antarlag atau signifikansi kontribusinya.

**Catatan metodologis penting:** tabel ini menggabungkan tiga model berbeda:
1. `permutation_mean` dari SVR (model terbaik).
2. `rf_impurity` dari Random Forest.
3. `lr_coef` dari Linear Regression.
Jangan membandingkan angka mentahnya seolah-olah semuanya berasal dari satu model. Kolom `rf_impurity` berguna untuk melihat struktur RF, `lr_coef` untuk arah hubungan linear, dan `permutation` untuk kontribusi test SVR. Ketiganya saling melengkapi, bukan tiga pengukuran hal yang sama.

**Catatan teknis:**

- `feature_importances_` RF berjumlah 1.0. Ia dihitung dari penurunan impurity di training, bukan dari performa test.
- `lr_coef` dalam skala MinMax. Karena rentang scaled adalah 2 (dari -1 ke 1), efek perubahan full-range adalah 2 x koefisien. Contoh: pressure -1.03 berarti perubahan full-range sekitar -2.06 m/s secara kondisional. Namun, koefisien tidak boleh dibaca kausal karena multikolinearitas.
- `permutation_importance` bisa lambat untuk SVR dengan 365 test dan 30 repeat x 16 fitur, tetapi masih wajar.
- Figure `fig_feature_importance.png` hanya menampilkan top 10, bukan semua 16.

<a id="sel-155953fd"></a>

## Sel 58: `155953fd` - Heading error per musim

**Tipe:** markdown.

**Isi:** heading `### 7.2 Error per musim`.

**Fungsi:** berpindah dari peringkat tahunan ke perbandingan antarmodel pada hari-hari yang sama di suatu musim. Musim mengikuti tanggal **target**, bukan tanggal prakiraan diterbitkan.

<a id="sel-758a3c4d"></a>

## Sel 59: `758a3c4d` - Musim, level, prediksi, error per musim

**Tipe:** code. **Execution count:** 29.

**Tujuan:** menambahkan label musim dan level target ke test, menghasilkan prediksi semua model, dan menghitung RMSE/MAE per musim.

**Dependensi:** Sel 32 (`test`), Sel 51 (`final_models`), Sel 57 (`best_model_name`), Sel 43 (`X_test`), Sel 3 (`pd`, `np`, `sns`, `plt`, `RESULTS_DIR`, `FIG_DIR`, `mean_squared_error`, `mean_absolute_error`).

**Input:** `test`, `final_models`, `X_test`, `best_model_name`.

**Output:**

- `test_eval`: test plus `season`, `level`, `pred_best`, `pred_persistence`.
- `model_predictions`: dict lima model.
- `grouped_errors`: fungsi.
- `error_by_season`: DataFrame 20 baris.
- `results/error_by_season.csv`.
- Figure `fig_error_by_season.png`.
- Tampilan tabel.

**Alur:**

1. Definisikan mapping bulan ke musim.
2. Copy test.
3. Buat kolom season dari `target_date.dt.month`.
4. Buat kolom level dari qcut target.
5. Prediksi semua model dan persistence.
6. Simpan prediksi terbaik dan persistence.
7. Definisikan `grouped_errors`.
8. Hitung error per musim, simpan, plot, tampilkan.

**Detail kode:**

```python
SEASON_MAP = {12: "DJF", 1: "DJF", 2: "DJF", 3: "MAM", 4: "MAM", 5: "MAM",
              6: "JJA", 7: "JJA", 8: "JJA", 9: "SON", 10: "SON", 11: "SON"}
```

- DJF: Desember, Januari, Februari.
- MAM: Maret, April, Mei.
- JJA: Juni, Juli, Agustus.
- SON: September, Oktober, November.
- Mapping memakai bulan target, bukan bulan fitur.

```python
test_eval = test.copy()
test_eval["season"] = test_eval["target_date"].dt.month.map(SEASON_MAP)
test_eval["level"] = pd.qcut(test_eval["target"], 3, labels=["low", "mid", "high"], duplicates="drop")
```

- `test.copy()` menghindari modifikasi `test`.
- `target_date.dt.month` menghasilkan 1-12, lalu `.map(SEASON_MAP)` menghasilkan label musim.
- `pd.qcut(test_eval["target"], 3, labels=["low","mid","high"], duplicates="drop")`:
  - Memotong distribusi target test menjadi tiga kuantil, masing-masing sekitar 1/3.
  - `labels` memberi nama.
  - `duplicates="drop"` menghapus batas kuantil yang identik, bukan menjamin selalu ada tiga grup. Karena kode memberi tiga label tetap, data lain dengan batas yang berimpit dapat menimbulkan `ValueError`. Pada data uji ini ketiga grup terbentuk.
  - Bin adalah kuantil dari test 2023, bukan ambang absolut. "high" berarti sepertiga teratas wind speed 2023, bukan "di atas 8 m/s".
- `level` dipakai di Sel 61. Ia dibuat di sini agar tidak dihitung ulang.

```python
model_predictions = {name: model.predict(X_test) for name, model in final_models.items()}
model_predictions["Persistence"] = test_eval["wind_speed_lag0"].to_numpy()
test_eval["pred_best"] = model_predictions[best_model_name]
test_eval["pred_persistence"] = model_predictions["Persistence"]
```

- Dict comprehension memprediksi test untuk LR, SVR, Fine Tree, RF.
- Persistence ditambahkan dari lag0.
- `test_eval["pred_best"]` menyimpan prediksi SVR untuk plot.
- `test_eval["pred_persistence"]` menyimpan persistence.
- Semua array prediksi berada dalam urutan `X_test`, yang sama dengan urutan `test` dan `test_eval`. Ini asumsi alignment yang penting.

```python
def grouped_errors(frame, group_column, group_values):
    truth = frame["target"].to_numpy()
    rows = []
    for model_name, predictions in model_predictions.items():
        for value in group_values:
            mask = (frame[group_column] == value).to_numpy()
            if not mask.any():
                continue
            rows.append({
                group_column: value,
                "model": model_name,
                "RMSE": float(np.sqrt(mean_squared_error(truth[mask], predictions[mask]))),
                "MAE": float(mean_absolute_error(truth[mask], predictions[mask])),
                "n": int(mask.sum()),
            })
    return pd.DataFrame(rows)
```

- `truth` adalah array target test.
- Loop model, lalu loop nilai grup.
- `mask` adalah boolean array yang menandai baris dengan grup tertentu.
- `if not mask.any(): continue` melewati grup yang tidak ada. Untuk musim dan level, semua ada.
- `predictions[mask]` mengambil prediksi yang sesuai. Ini bekerja karena `predictions` sejajar dengan `truth` berdasarkan posisi.
- RMSE/MAE dihitung pada subset.
- `n` adalah jumlah baris subset.
- Output DataFrame dengan kolom grup, model, RMSE, MAE, n.

```python
error_by_season = grouped_errors(test_eval, "season", ["DJF", "MAM", "JJA", "SON"])
error_by_season.to_csv(RESULTS_DIR / "error_by_season.csv", index=False)
```

- Menghitung 5 model x 4 musim = 20 baris.
- Simpan CSV.

```python
fig, ax = plt.subplots(figsize=(8, 4))
sns.barplot(data=error_by_season, x="season", y="RMSE", hue="model", ax=ax)
ax.set_title("RMSE per musim pada test 2023")
fig.savefig(FIG_DIR / "fig_error_by_season.png", dpi=150, bbox_inches="tight")
plt.show()
```

- Bar chart RMSE per musim, warna per model.
- Tidak ada error bar karena setiap bar adalah satu nilai RMSE, bukan distribusi.
- Figure disimpan.

**Hasil eksekusi:**

| Musim | Model | RMSE | MAE | n |
|---|---|---:|---:|---:|
| DJF | Linear Regression | 2.8151 | 2.2877 | 90 |
| MAM | Linear Regression | 2.1699 | 1.4201 | 92 |
| JJA | Linear Regression | 0.9661 | 0.7019 | 92 |
| SON | Linear Regression | 1.7152 | 1.3699 | 91 |
| DJF | SVR | 2.7290 | 2.1660 | 90 |
| MAM | SVR | 2.2758 | 1.4379 | 92 |
| JJA | SVR | 0.9051 | 0.6692 | 92 |
| SON | SVR | 1.6378 | 1.1517 | 91 |
| DJF | Fine Tree | 2.9944 | 2.4483 | 90 |
| MAM | Fine Tree | 2.2919 | 1.5945 | 92 |
| JJA | Fine Tree | 1.0743 | 0.7892 | 92 |
| SON | Fine Tree | 1.7946 | 1.3284 | 91 |
| DJF | Random Forest | 2.8258 | 2.3152 | 90 |
| MAM | Random Forest | 2.1559 | 1.4048 | 92 |
| JJA | Random Forest | 0.9214 | 0.7069 | 92 |
| SON | Random Forest | 1.6529 | 1.2785 | 91 |
| DJF | Persistence | 3.6818 | 2.7921 | 90 |
| MAM | Persistence | 2.7714 | 1.8608 | 92 |
| JJA | Persistence | 1.2220 | 0.9702 | 92 |
| SON | Persistence | 2.2415 | 1.6016 | 91 |

**Interpretasi:**

- DJF adalah musim tersulit untuk semua model. RMSE SVR 2.7290, LR 2.8151, RF 2.8258, Fine Tree 2.9944, persistence 3.6818.
- JJA adalah musim termudah. RMSE SVR 0.9051, RF 0.9214, LR 0.9661, Fine Tree 1.0743, persistence 1.2220.
- SVR terbaik di DJF, JJA, dan SON. Di MAM, RF sedikit lebih baik: 2.1559 vs SVR 2.2758. Ini menunjukkan SVR tidak dominan di semua musim.
- Keempat model ML mencatat RMSE di bawah persistence pada setiap musim uji. Di JJA, persistence 1.2220 dan SVR 0.9051 m/s; di DJF, persistence 3.6818 dan SVR 2.7290 m/s. RMSE persistence yang lebih rendah menunjukkan perubahan harian absolut lebih kecil di JJA menurut metrik ini, bukan pengukuran autokorelasi musim panas.
- Pola ini sejalan dengan sebaran antarhari yang lebih besar pada bulan-bulan musim dingin di Sel 13. Error musiman 2023 sendiri tidak memisahkan pengaruh variasi target dari pengaruh fitur atau model.
- Jumlah hari: DJF 90, MAM 92, JJA 92, SON 91. Total 365. Perbedaan jumlah karena panjang bulan dan definisi musim kalender.

**Catatan:**

- `season` memakai `target_date`, bukan index fitur. Ini benar untuk mengevaluasi target. Plot di Sel 63 memakai index fitur, jadi ada perbedaan satu hari antara sumbu plot dan label musim. Dokumentasikan saat membaca.
- `qcut` memakai target aktual untuk **analisis sesudah kejadian**, bukan sebagai fitur. Kuantil per tahun cocok untuk membandingkan posisi relatif; untuk membandingkan error pada rentang m/s yang sama antar-tahun, gunakan batas fisik yang sama.
- `model_predictions` berisi array untuk semua model, termasuk persistence. Dict ini dipakai lagi di Sel 61.
- `grouped_errors` mengandalkan urutan array. Jika `test_eval` diurutkan ulang setelah prediksi, mask dan predictions tidak lagi sejajar. Tidak ada pengurutan ulang di notebook.
- Bar chart tanpa error bar. Perbedaan antar-model yang kecil, misalnya SVR vs RF di JJA 0.9051 vs 0.9214, jangan dianggap signifikan tanpa uji statistik.

<a id="sel-3bd31ad1"></a>

## Sel 60: `3bd31ad1` - Heading error per level

**Tipe:** markdown.

**Isi:** heading `### 7.3 Error per level wind speed`.

**Fungsi:** membandingkan semua prediktor pada kelompok target rendah, sedang, dan tinggi yang sudah dibentuk Sel 59. Sel 61 tidak melatih model khusus untuk angin kencang.

<a id="sel-10c724b6"></a>

## Sel 61: `10c724b6` - Error per level wind speed

**Tipe:** code. **Execution count:** 30.

**Tujuan:** menghitung RMSE/MAE per level target (low, mid, high) untuk semua model.

**Dependensi:** Sel 59 (`test_eval`, `grouped_errors`, `model_predictions`), Sel 3 (`RESULTS_DIR`, `FIG_DIR`, `sns`, `plt`).

**Input:** `test_eval`, `grouped_errors`.

**Output:**

- `error_by_level`: DataFrame 15 baris.
- `results/error_by_level.csv`.
- Figure `fig_error_by_level.png`.
- Tampilan tabel.

**Alur:** pakai label level dan prediksi per hari dari Sel 59, lalu hitung metrik tiap model pada hari-hari dalam level yang sama. CSV memuat RMSE **dan** MAE; grafik batang hanya menampilkan RMSE.

**Detail kode:**

```python
error_by_level = grouped_errors(test_eval, "level", ["low", "mid", "high"])
error_by_level.to_csv(RESULTS_DIR / "error_by_level.csv", index=False)
```

- 5 model x 3 level = 15 baris.
- `level` sudah dibuat di Sel 59 dengan qcut.

```python
fig, ax = plt.subplots(figsize=(8, 4))
sns.barplot(data=error_by_level, x="level", y="RMSE", hue="model", ax=ax)
ax.set_title("RMSE per level wind speed target pada test 2023")
fig.savefig(FIG_DIR / "fig_error_by_level.png", dpi=150, bbox_inches="tight")
plt.show()

error_by_level.round(4)
```

- Bar chart RMSE per level.
- Tabel ditampilkan dengan empat desimal.

**Hasil eksekusi:**

| Level | Model | RMSE | MAE | n |
|---|---|---:|---:|---:|
| low | Linear Regression | 1.9098 | 1.6206 | 122 |
| mid | Linear Regression | 0.9996 | 0.7452 | 121 |
| high | Linear Regression | 2.7671 | 1.9499 | 122 |
| low | SVR | 1.5084 | 1.2373 | 122 |
| mid | SVR | 0.7776 | 0.5842 | 121 |
| high | SVR | 3.0237 | 2.2292 | 122 |
| low | Fine Tree | 2.0014 | 1.5725 | 122 |
| mid | Fine Tree | 1.2582 | 0.8548 | 121 |
| high | Fine Tree | 2.8762 | 2.1743 | 122 |
| low | Random Forest | 1.8936 | 1.6340 | 122 |
| mid | Random Forest | 1.0283 | 0.7356 | 121 |
| high | Random Forest | 2.7275 | 1.8904 | 122 |
| low | Persistence | 2.2903 | 1.5718 | 122 |
| mid | Persistence | 1.6524 | 1.1303 | 121 |
| high | Persistence | 3.5654 | 2.6964 | 122 |

**Interpretasi:**

- Pada tahun uji, RMSE dan MAE masing-masing model paling besar di level tinggi. Metrik memakai m/s, jadi ini pernyataan tentang error absolut, bukan error relatif terhadap kecepatan aktual.
- SVR terbaik di low (1.5084) dan mid (0.7776), tetapi paling buruk di high di antara empat model ML (3.0237). RF terbaik di high (2.7275), disusul LR (2.7671). Fine Tree high 2.8762. Persistence tetap yang terburuk secara keseluruhan di high (3.5654).
- RF memberi RMSE terendah di grup tinggi yang **sudah diketahui aktualnya**. Ini penting jika kesalahan pada hari berangin kencang lebih mahal. Grup tersebut belum diketahui pada pukul 23:59 hari t, sehingga tabel tidak langsung memberikan aturan untuk memilih model besok.
- Kalimat “semua model mengalahkan persistence di tiap level” berlaku untuk **RMSE**. Untuk MAE grup rendah, persistence (1.5718 m/s) justru di bawah LR (1.6206), RF (1.6340), dan sedikit di bawah Fine Tree (1.5725). Selisih peringkat terjadi karena RMSE memberi penalti lebih besar pada error besar.
- Grup tinggi **tidak lebih kecil**: rendah 122 hari, sedang 121, tinggi 122. Kuantil membagi jumlah hari, bukan lebar rentang kecepatan. Beberapa hari ekstrem tetap dapat memberi sumbangan besar terhadap RMSE di grup tinggi.
- Perbedaan low/mid/high adalah relatif terhadap kuantil test 2023, bukan ambang fisik. Jangan mengatakan "high = di atas 8 m/s" tanpa memeriksa batas qcut.

**Catatan:**

- `qcut` dengan 365 baris menghasilkan 122/121/122. Pembagian tidak persis sama karena 365 tidak habis dibagi 3.
- Rincian per hari diperlukan untuk menentukan berapa besar error berasal dari beberapa kejadian ekstrem; CSV per level hanya menyimpan RMSE, MAE, dan jumlah hari.
- Jangan memilih model berdasarkan satu level saja tanpa mempertimbangkan tujuan. Untuk laporan, sebutkan bahwa SVR unggul global tetapi RF/LR lebih baik di high.
- Selisih RMSE RF dan SVR di grup tinggi sekitar 0.30 m/s dan memihak RF. Pada agregat tahunan, selisih keduanya hanya 0.0046 m/s dan memihak SVR. Yang berubah di sini adalah kelompok hari yang dinilai, bukan parameter model.

<a id="sel-3f68a756"></a>

## Sel 62: `3f68a756` - Heading visualisasi prediksi

**Tipe:** markdown.

**Isi:** heading `### 7.4 Visualisasi prediksi`.

**Fungsi:** membuka pemeriksaan yang tidak tampak dari satu angka RMSE: kapan prediksi meleset, di sisi mana titik jatuh dari garis prediksi sempurna, dan apakah residual cenderung positif atau negatif.

<a id="sel-b11163a0"></a>

## Sel 63: `b11163a0` - Time series, scatter, histogram residual

**Tipe:** code. **Execution count:** 31.

**Tujuan:** memvisualisasikan prediksi model terbaik terhadap aktual, hubungan predicted vs actual, dan distribusi residual.

**Dependensi:** Sel 59 (`test_eval` beserta kolom prediksi), Sel 57 (`best_model_name`), Sel 3 (`plt`, `sns`, `FIG_DIR`).

**Input:** `test_eval`.

**Output:**

- Figure `fig_test_timeseries.png`.
- Figure `fig_test_scatter.png`.
- Figure `fig_residuals.png`.
- Print mean dan std residual.

**Alur:**

1. Plot time series aktual, prediksi terbaik, persistence.
2. Plot scatter aktual vs prediksi terbaik dengan garis 1:1.
3. Hitung residual, plot histogram dengan KDE.
4. Print mean/std residual.

**Detail kode:**

### Time series

```python
fig, ax = plt.subplots(figsize=(13, 4))
ax.plot(test_eval.index, test_eval["target"], label="actual", color="black", linewidth=1.0)
ax.plot(test_eval.index, test_eval["pred_best"], label=best_model_name, alpha=0.8)
ax.plot(test_eval.index, test_eval["pred_persistence"], label="Persistence", alpha=0.6, linestyle="--")
ax.set_title("Actual vs predicted wind speed harian, test 2023")
ax.set_xlabel("tanggal (hari t)")
ax.set_ylabel("m/s")
ax.legend()
fig.savefig(FIG_DIR / "fig_test_timeseries.png", dpi=150, bbox_inches="tight")
plt.show()
```

- `test_eval.index` adalah tanggal fitur t, bukan `target_date`. Target adalah t+1.
- Label sumbu x "tanggal (hari t)" benar untuk index, tetapi pembaca bisa mengira itu tanggal target. Sebaiknya dibaca sebagai "tanggal fitur t; nilai aktual adalah target t+1".
- Garis hitam aktual, garis berwarna SVR, garis putus-putus persistence.
- `alpha` membuat garis prediksi tidak menutupi aktual.
- Plot menunjukkan variabilitas dan beberapa periode di mana prediksi mengikuti persistence atau menyimpang.

### Scatter

```python
fig, ax = plt.subplots(figsize=(5, 5))
ax.scatter(test_eval["target"], test_eval["pred_best"], s=14, alpha=0.6)
limits = [test_eval["target"].min(), test_eval["target"].max()]
ax.plot(limits, limits, color="red", linestyle="--", label="1:1")
ax.set_xlabel("actual (m/s)")
ax.set_ylabel(f"predicted — {best_model_name} (m/s)")
ax.set_title("Predicted vs actual pada test 2023")
ax.legend()
fig.savefig(FIG_DIR / "fig_test_scatter.png", dpi=150, bbox_inches="tight")
plt.show()
```

- Scatter actual vs predicted. Setiap titik satu hari.
- Garis 1:1 adalah referensi prediksi sempurna.
- `limits` memakai min/max actual saja. Jika ada prediksi di luar rentang actual, titik tetap digambar, tetapi garis 1:1 hanya mencakup rentang actual. Ini keterbatasan plot, bukan data.
- Pola titik di sekitar garis 1:1 tetapi melebar ke kanan menunjukkan error lebih besar pada wind speed tinggi.
- `alpha=0.6` mengurangi overplotting.

### Residual

```python
residuals = test_eval["pred_best"] - test_eval["target"]
```

- Residual = prediksi - aktual.
- Nilai negatif berarti prediksi lebih rendah dari aktual (underprediction).
- Nilai positif berarti overprediction.

```python
fig, ax = plt.subplots(figsize=(8, 4))
sns.histplot(residuals, bins=40, kde=True, ax=ax, color="tab:red")
ax.axvline(0, color="black", linestyle="--")
ax.set_xlabel("residual (predicted - actual, m/s)")
ax.set_title(f"Distribusi residual — {best_model_name}")
fig.savefig(FIG_DIR / "fig_residuals.png", dpi=150, bbox_inches="tight")
plt.show()

print(f"mean residual: {residuals.mean():.4f} | std: {residuals.std():.4f}")
```

- Histogram residual dengan 40 bin dan KDE.
- Garis 0 adalah residual sempurna.
- Output: mean -0.2546, std 1.9907.

**Hasil eksekusi:**

```
mean residual: -0.2546 | std: 1.9907
```

**Interpretasi:**

- Mean residual -0.2546 m/s. Model sedikit underprediction secara rata-rata: prediksi lebih rendah dari aktual sekitar 0.25 m/s.
- Std residual 1.9907 m/s. Sebaran error besar, konsisten dengan RMSE 2.0042.
- Distribusi residual bisa memiliki ekor dan outlier. Jangan mengasumsikan normalitas hanya dari histogram.
- Underprediction sistematis bisa berasal dari distribusi target yang miring ke kanan: model cenderung memprediksi nilai tengah dan kurang menangkap ekstrem tinggi. Ini juga terlihat di error level high yang besar.
- Mean residual kecil dibanding std, tetapi tidak nol. Jika model akan dikoreksi bias, penambahan 0.25 m/s bisa dipertimbangkan, tetapi harus divalidasi pada data lain, bukan hanya test 2023. Jangan menambahkan koreksi hanya berdasarkan test.

**Catatan plot:**

- Time series memakai index fitur t, bukan target_date. Untuk plot versus tanggal target, gunakan `test_eval["target_date"]`. Perbedaan satu hari tidak terlihat pada skala setahun, tetapi penting untuk interpretasi.
- Scatter limits hanya dari actual. Untuk plot yang lebih adil, gunakan min/max gabungan actual dan predicted.
- Histogram residual memakai KDE yang bisa memberi massa di luar rentang residual sebenarnya. Itu artefak estimasi.
- Figure disimpan di `results/figures/`.

<a id="sel-1723458e"></a>

## Sel 64: `1723458e` - Heading ringkasan

**Tipe:** markdown.

**Isi:** heading `### 7.5 Ringkasan`.

**Fungsi:** menutup eksperimen utama 16 fitur. LR lima fitur belum masuk ringkasan ini karena baru dievaluasi pada Sel 67.

<a id="sel-026e35e2"></a>

## Sel 65: `026e35e2` - Cetak ringkasan akhir

**Tipe:** code. **Execution count:** 32.

**Tujuan:** mencetak tabel metrik final, model ML terbaik, reduksi terhadap persistence, dan top-5 fitur.

**Dependensi:** Sel 54 (`metrics_df`, termasuk reduksi terhadap persistence) dan Sel 57 (`best_model_name`, `importance`). Tidak ada variabel bernama `persistence` yang dibaca langsung di sini.

**Input:** `metrics_df`, `best_model_name`, `importance`.

**Output:** teks ringkasan.

**Alur:** cetak tabel menurut RMSE uji, ambil baris model yang dipilih di Sel 57, lalu tampilkan reduksi terhadap persistence dan lima fitur teratas dari tabel permutasi. Tidak ada pemilihan ulang atau pengacakan baru di sini.

**Detail kode:**

```python
print(metrics_df.sort_values("RMSE").round(4).to_string(index=False))
```

- `metrics_df` sudah diurutkan, sort ulang defensif.
- `to_string(index=False)` mencetak tabel tanpa index.

```python
best_row = metrics_df.loc[metrics_df["model"] == best_model_name].iloc[0]
print(f"\nmodel ML terbaik: {best_model_name}")
print(f"RMSE reduction vs persistence: {best_row['RMSE_reduction_pct']:.2f}%")
print(f"MAE reduction vs persistence: {best_row['MAE_reduction_pct']:.2f}%")
```

- `best_row` adalah baris SVR.
- Print nama model dan reduksi.
- Format 2 desimal.

```python
if best_row["RMSE_reduction_pct"] <= 0:
    print("catatan: persistence tetap lebih baik dari model ML terbaik pada test 2023")
```

- Kondisinya `<= 0`, jadi pesan akan muncul bila model **seri atau kalah** terhadap persistence pada RMSE, meskipun pesan kode menyebut “lebih baik”. Pada snapshot ini reduksi RMSE SVR positif (23.74%), jadi pesan tidak tercetak.
- Kode tetap berguna jika data atau model berubah.

```python
print("\ntop-5 fitur (permutation importance):")
print(importance.head(5)[["feature", "permutation_mean", "permutation_std"]].round(4).to_string(index=False))
```

- Menampilkan top-5 fitur dari `importance`.
- Kolom yang dipilih: feature, permutation_mean, permutation_std.
- Output: wind_dir_sin, wind_dir_cos, doy_cos, temperature_50m, relative_humidity.

**Hasil eksekusi:**

```
            model   RMSE    MSE    MAE      R2  RMSE_reduction_pct  MAE_reduction_pct
              SVR 2.0042 4.0170 1.3523  0.0827             23.7409            24.9262
    Random Forest 2.0089 4.0355 1.4219  0.0784             23.5648            21.0667
Linear Regression 2.0272 4.1096 1.4405  0.0615             22.8665            20.0337
        Fine Tree 2.1515 4.6288 1.5357 -0.0570             18.1394            14.7465
      Persistence 2.6282 6.9074 1.8013 -0.5774              0.0000             0.0000

model ML terbaik: SVR
RMSE reduction vs persistence: 23.74%
MAE reduction vs persistence: 24.93%

top-5 fitur (permutation importance):
          feature  permutation_mean  permutation_std
     wind_dir_sin            0.0381           0.0156
     wind_dir_cos            0.0312           0.0139
          doy_cos            0.0306           0.0162
  temperature_50m            0.0262           0.0082
relative_humidity            0.0131           0.0072
```

**Interpretasi ringkas:**

- SVR memiliki RMSE uji terendah di antara **empat model ML dengan 16 fitur**. RF dan LR dekat di belakang; keempat model mengalahkan persistence pada RMSE tahunan. Ini tidak mencakup pembanding lima fitur di Bab 8.
- Reduksi RMSE 23.74% dan MAE 24.93% menjawab seberapa banyak error turun dibanding memakai kecepatan hari ini sebagai ramalan besok. R² menjawab pertanyaan berbeda karena pembandingnya prediksi konstan rata-rata target uji.
- Top-5 fitur didominasi arah angin dan musim, bukan lag wind speed. Namun, RF impurity dan koefisien LR menunjukkan lag0 juga penting. Gunakan ketiga sudut pandang.
- R² 0.0827 berarti error kuadrat SVR pada sampel uji sekitar 8.27% lebih rendah daripada prediksi konstan rata-rata uji. Ini tidak memberi batas atas kinerja semua model yang mungkin.

**Catatan:**

- Ringkasan ini tidak membuat perhitungan baru; ia merangkum tabel dan importance yang sudah ada.
- Jika `metrics_df` diubah setelah Sel 54, ringkasan bisa tidak konsisten. Jangan mengubah tabel tanpa menjalankan ulang sel ini.
- Angka di ringkasan harus sama dengan `results/test_metrics.csv` dan `results/feature_importance.csv`.
