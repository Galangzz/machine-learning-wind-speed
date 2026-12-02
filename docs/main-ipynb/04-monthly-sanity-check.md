# Bab 4: Monthly Sanity Check (Replication)

Sel 15 sampai 23 memeriksa apakah alur regresi bulanan Altork (2025) bisa dijalankan pada data olahan proyek. Paper melaporkan proporsi 70% latih, 15% validasi, dan 15% uji. Notebook memakai proporsi itu; pengacakan dengan `random_state=42` adalah pilihan proyek. Di sini cuaca dan target berasal dari **bulan yang sama**. Peramalan besok dan split kronologis baru dimulai di [Bab 5](05-t1-dataset-baseline.md).

<a id="sel-0082a4c2"></a>

## Sel 15: `0082a4c2` - Heading dan aturan sanity check

**Tipe:** markdown.

**Isi:** heading `## 4. Monthly Sanity Check (Replication)` dan definisi replikasi: 60 observasi bulanan, lima input, dan split acak 70/15/15. Frasa “meniru paper” pada sel merujuk pada struktur eksperimen. [Altork (2025)](https://doi.org/10.1016/j.ijft.2025.101217) menyebut proporsinya, tetapi tidak menyediakan seed atau daftar bulan untuk masing-masing subset.

**Fungsi:** membatasi arti metrik. Untuk memperkirakan angin Januari, model ini diberi cuaca sepanjang Januari, bukan hanya informasi yang tersedia pada akhir Desember. Tugasnya regresi pada bulan yang sama. Split yang acak dan hanya sembilan bulan uji juga membatasi kesimpulan tentang tahun berikutnya. Data bulanan sendiri bukan penghalang untuk forecasting; yang menentukan adalah kapan fiturnya tersedia.

<a id="sel-b1a0655f"></a>

## Sel 16: `b1a0655f` - Heading dataset dan split

**Tipe:** markdown.

**Isi:** heading `### 4.1 Dataset dan split`.

**Fungsi:** memperkenalkan pemisahan 60 bulan menjadi data untuk melatih model, memeriksa hasil validasi, dan menghitung metrik uji. Nama `X_train` di bagian ini masih berarti data **bulanan**.

<a id="sel-bd181557"></a>

## Sel 17: `bd181557` - Dataset sanity dan split 42/9/9

**Tipe:** code. **Execution count:** 10.

**Tujuan:** menyiapkan dataset bulanan dengan lima fitur seperti paper, lalu membagi 60 observasi menjadi 42 train, 9 validation, dan 9 test.

**Dependensi:** Sel 5 (`monthly`), Sel 3 (`RANDOM_STATE`, `train_test_split`).

**Input:** `monthly`.

**Output:**

- `sanity_features`: list lima fitur.
- `sanity_target`: string target.
- `sanity`: 60 baris dan seluruh 10 kolom `monthly`; `dropna(subset=...)` menyaring **baris**, bukan memilih kolom. Lima kolom masukan baru dipilih untuk `X`.
- `X`, `y`: fitur dan target sanity.
- `X_train`, `X_val`, `X_test`, `y_train`, `y_val`, `y_test`: split 42/9/9.
- Print jumlah observasi dan ukuran split.

**Alur:**

1. Definisikan lima fitur dan target.
2. Drop baris yang memiliki NaN di fitur atau target.
3. Pisahkan `X` dan `y`.
4. Split pertama: 15% test.
5. Split kedua: 9 validation dari 51 train+validation.
6. Print ukuran.

**Detail kode:**

```python
sanity_features = ["pressure", "temperature_50m", "wind_dir_deg", "relative_humidity", "precipitation"]
sanity_target = "wind_speed_50m"
```

- Lima fitur ini mengikuti paper: pressure, temperature, wind direction, relative humidity, precipitation.
- `wind_dir_deg` adalah sudut **hasil rata-rata vektor per bulan**, bukan bacaan menit mentah. Sudut ini masuk sebagai satu angka agar jumlah input tetap lima seperti paper. Konsekuensinya, untuk LR 359° dan 1° terlihat berjauhan, meskipun arah fisiknya berdekatan. Eksperimen utama memakai sin/cos.
- Target adalah wind speed bulanan pada periode yang sama. Ini bukan peramalan t+1. Fitur dan target berasal dari bulan yang sama.

```python
sanity = monthly.dropna(subset=sanity_features + [sanity_target]).copy()
print("sanity observations:", len(sanity))
```

- `dropna(subset=...)` hanya memeriksa kolom yang disebut. Kolom metadata lain tidak memengaruhi.
- `.copy()` membuat salinan untuk eksperimen bulanan. Tabel `monthly` tetap tersedia dalam bentuk asalnya untuk Sel 67.
- Output: 60 observasi. Tidak ada baris yang hilang.

```python
X = sanity[sanity_features]
y = sanity[sanity_target]
```

- `X` adalah DataFrame 60 x 5.
- `y` adalah Series 60.

```python
X_trainval, X_test, y_trainval, y_test = train_test_split(
    X, y, test_size=0.15, random_state=RANDOM_STATE
)
```

- `train_test_split` default `shuffle=True`. Ini disengaja untuk sanity check.
- `test_size=0.15`: 15% dari 60 = 9. `ceil(60*0.15)=9`.
- Sisa 51 baris menjadi train+validation.
- `random_state=42` memastikan split yang sama setiap eksekusi.

```python
X_train, X_val, y_train, y_val = train_test_split(
    X_trainval, y_trainval, test_size=len(X_test) / len(X_trainval), random_state=RANDOM_STATE
)
```

- `len(X_test) / len(X_trainval)` = 9/51 = 0.176470588. Ini bukan 0.15. Tujuannya agar validation tepat 9 baris.
- `ceil(51 * 9/51) = 9`, sehingga train = 42.
- Split kedua hanya membagi 51 bulan yang tersisa. Sembilan bulan uji dari pemanggilan pertama tidak bisa masuk train atau validation.

**Hasil eksekusi:**

```
sanity observations: 60
train/val/test: 42 9 9
```

**Catatan:**

- Split ini tidak stratifikasi. Dengan 60 observasi dan target kontinu, stratifikasi tidak umum.
- `train_test_split` mengembalikan objek dengan index asli. Karena `monthly` memakai `PeriodIndex`, `X_train` dan seterusnya juga memakai `PeriodIndex`. Tidak ada masalah untuk scikit-learn karena hanya nilai yang dipakai.
- Test dan validation masing-masing 9 bulan. Ini sangat kecil. R2 dan RMSE bisa berubah drastis hanya karena bulan yang masuk test berbeda. Sel 23 menguji sensitivitas ini.
- Jangan memakai split ini untuk klaim performa t+1. Fitur dan target same-period, sehingga model bisa memanfaatkan informasi dari periode target.

<a id="sel-7b95b03f"></a>

## Sel 18: `7b95b03f` - Aturan scaler dan refit

**Tipe:** markdown.

**Isi:** "Scaler hanya di-fit pada train lewat pipeline; model final di-refit pada train+validation dengan pipeline baru."

**Fungsi:** menjelaskan dua aturan:
1. Saat memilih hyperparameter dan mengevaluasi validation, scaler hanya melihat train. Pipeline memastikan scaler di-fit di dalam setiap fold atau di dalam train, bukan di seluruh data.
2. Setelah konfigurasi dipilih, model final di-refit pada train+validation dengan pipeline baru. Scaler di-fit ulang pada train+validation, bukan memakai scaler train.

<a id="sel-b006a032"></a>

## Sel 19: `b006a032` - Fungsi evaluasi dan tiga model sanity

**Tipe:** code. **Execution count:** 11.

**Tujuan:** mendefinisikan metrik, fungsi evaluasi, dan melatih tiga model sanity: Linear Regression, SVR, dan Fine Tree.

**Dependensi:** Sel 17 (`X_train`, `y_train`, `X_val`, `y_val`, `X_test`, `y_test`), Sel 3 (model, grid search, KFold, clone, pipeline, scaler).

**Input:** split sanity.

**Output:**

- `sanity_metrics`: fungsi metrik.
- `sanity_trainval`: tuple `(X_train+X_val, y_train+y_val)`.
- `sanity_results_rows`: list hasil test.
- `sanity_fit_and_evaluate`: fungsi evaluasi.
- `sanity_final_models`: dict tiga model final.
- Print validation dan test RMSE per model.

**Alur:**

1. Definisikan `sanity_metrics`.
2. Gabungkan train dan validation untuk refit final, lalu mulai `sanity_results_rows` dari daftar kosong.
3. Definisikan `sanity_fit_and_evaluate`.
4. Latih dan evaluasi LR, SVR, Fine Tree.
5. Simpan model final di dict.

**Detail kode:**

### Fungsi metrik

```python
def sanity_metrics(y_true, y_pred):
    mse = mean_squared_error(y_true, y_pred)
    return {
        "RMSE": float(np.sqrt(mse)),
        "MSE": float(mse),
        "MAE": float(mean_absolute_error(y_true, y_pred)),
        "R2": float(r2_score(y_true, y_pred)),
    }
```

- `mean_squared_error` dihitung sekali, lalu diakarkan untuk RMSE. Ini menghindari perhitungan MSE dua kali.
- `float(...)` mengubah numpy float menjadi Python float agar mudah disimpan ke CSV/JSON dan dicetak.
- `r2_score` bisa negatif jika model lebih buruk dari rata-rata target.

### Gabungan train+validation

```python
sanity_trainval = (pd.concat([X_train, X_val]), pd.concat([y_train, y_val]))
sanity_results_rows = []
```

- `pd.concat` menumpuk baris. Karena index adalah `PeriodIndex`, concat tetap mempertahankan index.
- Tuple ini dipakai dengan `fit(*sanity_trainval)`, sehingga setara `fit(X_concat, y_concat)`.

### Fungsi evaluasi

```python
def sanity_fit_and_evaluate(name, estimator, param_grid=None):
    if param_grid is None:
        search = estimator
    else:
        search = GridSearchCV(
            estimator,
            param_grid,
            cv=KFold(3, shuffle=True, random_state=RANDOM_STATE),
            scoring="neg_root_mean_squared_error",
            n_jobs=-1,
        )
    search.fit(X_train, y_train)
    fitted = search.best_estimator_ if param_grid is not None else search
    val_metrics = sanity_metrics(y_val, fitted.predict(X_val))

    final = clone(fitted).fit(*sanity_trainval)
    test_metrics = sanity_metrics(y_test, final.predict(X_test))
    sanity_results_rows.append({"model": name, **test_metrics})
    print(f"{name}: validation RMSE {val_metrics['RMSE']:.4f} | test RMSE {test_metrics['RMSE']:.4f}")
    return final
```

Penjelasan per bagian:

- `if param_grid is None`: LR tidak memiliki grid, jadi estimator langsung dipakai. Untuk SVR dan tree, `GridSearchCV` dipakai.
- `KFold(3, shuffle=True, random_state=RANDOM_STATE)`: 42 training sampel dibagi 3 fold, masing-masing 14 validation. `shuffle=True` disengaja karena protokol sanity adalah split acak. Ini tidak boleh dipakai di model utama.
- `scoring="neg_root_mean_squared_error"`: scikit-learn memaksimalkan skor, jadi RMSE dinegatifkan. `best_score_` nanti negatif; RMSE = `-best_score_`.
- `n_jobs=-1`: paralelkan fold dan kandidat. Untuk dataset kecil, ini tidak selalu mempercepat, tetapi tidak salah.
- `search.fit(X_train, y_train)`: fitting dan pencarian hyperparameter hanya pada train. Validation tidak terlihat.
- `fitted = search.best_estimator_ if param_grid is not None else search`: ambil estimator terbaik. Untuk LR, `search` adalah pipeline yang sudah di-fit.
- `fitted.predict(X_val)`: evaluasi validation. Scaler di pipeline sudah di-fit pada train, jadi validation tidak bocor.
- `clone(fitted).fit(*sanity_trainval)`: buat salinan unfitted dengan hyperparameter yang sama, lalu fit pada train+validation. Scaler di pipeline ikut di-fit ulang pada train+validation. Ini penting: jangan memakai scaler yang di-fit pada train untuk model final.
- `sanity_results_rows.append({"model": name, **test_metrics})`: simpan hasil test. Validation tidak disimpan ke CSV, hanya dicetak.
- Return `final` agar bisa dipakai untuk analisis lanjutan.

### Model

```python
sanity_final_models = {
    "Linear Regression": sanity_fit_and_evaluate(
        "Linear Regression", make_pipeline(MinMaxScaler(feature_range=(-1, 1)), LinearRegression())
    ),
    "SVR": sanity_fit_and_evaluate(
        "SVR",
        make_pipeline(MinMaxScaler(feature_range=(-1, 1)), SVR(kernel="rbf")),
        {"svr__C": [1, 10, 100], "svr__gamma": ["scale", 0.1], "svr__epsilon": [0.01, 0.1]},
    ),
    "Fine Tree": sanity_fit_and_evaluate(
        "Fine Tree",
        DecisionTreeRegressor(random_state=RANDOM_STATE),
        {"max_depth": [None, 3, 5, 10], "min_samples_leaf": [1, 2, 4]},
    ),
}
```

- Linear Regression: pipeline scaler + LR. Scaling tidak mengubah prediksi LR secara matematis, tetapi menyamakan skala koefisien dan mengikuti alur paper yang menormalisasi data.
- SVR: pipeline scaler + SVR RBF. Grid:
  - `C` [1, 10, 100]: regularization. C kecil lebih toleran terhadap error, C besar lebih fit ke training.
  - `gamma` ["scale", 0.1]: lebar kernel. "scale" = 1/(n_features * X.var()).
  - `epsilon` [0.01, 0.1]: tube tolerance.
  - Total 3 x 2 x 2 = 12 kandidat, 3 fold = 36 fit.
- Fine Tree: `DecisionTreeRegressor(random_state=42)`. Grid:
  - `max_depth` [None, 3, 5, 10].
  - `min_samples_leaf` [1, 2, 4].
  - Total 4 x 3 = 12 kandidat, 3 fold = 36 fit.
  - Tidak ada scaling karena tree tidak sensitif skala.

**Hasil eksekusi:**

| Model | Validation RMSE | Test RMSE |
|---|---:|---:|
| Linear Regression | 0.4708 | 0.4923 |
| SVR | 0.4389 | 0.5372 |
| Fine Tree | 0.5008 | 0.5156 |

**Interpretasi:**

- SVR memiliki validation RMSE terbaik, 0.4389, tetapi test RMSE terburuk, 0.5372. Ini contoh performa validation yang tidak bertahan di test, atau variasi karena n=9. Hyperparameter dipilih lewat 3-fold CV pada train, lalu validation dipakai sebagai cek. Perbedaan validation dan test menunjukkan test 9 bulan sangat sensitif.
- LR memiliki RMSE validasi 0.4708 dan RMSE uji terendah, 0.4923. Dua nilai pada satu split tidak menetapkan kestabilannya; Sel 23 mengulang evaluasi LR dengan split berbeda.
- Fine Tree berada di urutan terakhir pada validasi (0.5008), tetapi di tengah pada uji (0.5156).
- Jangan menyimpulkan SVR lebih buruk dari LR hanya dari test ini. Yang bisa dikatakan: pada split ini, SVR tidak lebih baik. Sel 23 menunjukkan variasi split yang besar.

**Catatan:**

- Sel 19 menjalankan `sanity_results_rows = []` **sebelum** tiga pemanggilan fungsi. Mengulang seluruh sel dengan split bulanan yang sama menghasilkan tiga baris lagi dalam daftar baru, bukan enam. Jika Sel 43 sudah berjalan, nama `X_train`, `X_test` dan pasangannya sudah berisi data harian. Jalankan Sel 17 kembali sebelum mengulang Sel 19, atau gunakan kernel baru untuk seluruh notebook.
- `clone` tidak menyalin hasil fit. Ia membuat estimator baru dengan parameter yang sama. Ini yang diinginkan.
- Pembagian bulan acak ini tidak cocok untuk menyimulasikan peramalan t+1: sebagian contoh latih bisa berasal dari masa depan relatif terhadap contoh validasi. Karena itu eksperimen utama memakai pembagian kronologis yang berbeda.
- Test hanya 9 observasi. RMSE dan R2 tidak stabil. Sel 21 dan Sel 23 membahas ini.

<a id="sel-4c17d71d"></a>

## Sel 20: `4c17d71d` - Heading pelaporan

**Tipe:** markdown.

**Isi:** heading `### 4.3 Pelaporan`.

**Fungsi:** membedakan dua tabel yang akan tampil: metrik hasil perhitungan proyek dan angka pembanding yang disalin ke kode. Hanya tabel pertama yang disimpan sebagai hasil eksperimen.

<a id="sel-3aa65acd"></a>

## Sel 21: `3aa65acd` - Tabel sanity, referensi paper, assertion, simpan CSV

**Tipe:** code. **Execution count:** 12.

**Tujuan:** menyusun tabel hasil sanity, membandingkan dengan angka paper, menjalankan assertion kewajaran, dan menyimpan CSV.

**Dependensi:** Sel 19 (`sanity_results_rows`), Sel 17 (`y_test` bulanan), Sel 3 (`RESULTS_DIR`, `np`, `pd`).

**Input:** `sanity_results_rows`, `y_test`.

**Output:**

- `sanity_results`: DataFrame tiga model, diurutkan RMSE.
- `paper_reference`: DataFrame angka paper.
- Tampilan dua tabel.
- `results/sanity_check_metrics.csv`.
- Print catatan n=9 dan standar deviasi target test.

**Alur:**

1. Buat DataFrame dari list hasil, urutkan RMSE, reset index.
2. Buat DataFrame referensi paper.
3. Tampilkan keduanya.
4. Assertion finite dan R2 LR dalam rentang wajar.
5. Print catatan dan standar deviasi target test.
6. Simpan CSV.

**Detail kode:**

```python
sanity_results = pd.DataFrame(sanity_results_rows).sort_values("RMSE").reset_index(drop=True)
```

- `pd.DataFrame(list_of_dicts)` membuat kolom dari key.
- `sort_values("RMSE")` mengurutkan dari error terkecil.
- `reset_index(drop=True)` memberi index 0,1,2.

```python
paper_reference = pd.DataFrame([
    {"model": "Linear Regression", "paper_RMSE": 0.29555, "paper_MSE": 0.087352, "paper_MAE": 0.18061, "paper_R2": 0.97},
    {"model": "SVR", "paper_RMSE": 0.32275, "paper_MSE": np.nan, "paper_MAE": np.nan, "paper_R2": 0.96},
    {"model": "Fine Tree", "paper_RMSE": 0.44042, "paper_MSE": np.nan, "paper_MAE": np.nan, "paper_R2": 0.93},
])
```

- Angka paper di-hardcode. Ini referensi, bukan hasil komputasi.
- `np.nan` adalah isian eksplisit pada `paper_reference` untuk empat angka yang **tidak disalin ke notebook**. Tabel 2 paper memuat keempatnya; lihat nilai terbitan di bawah.
- Kolom diberi prefix `paper_` agar tidak tertukar dengan hasil sendiri.

```python
display(sanity_results.round(4))
display(paper_reference)
```

- `round(4)` hanya untuk tampilan.
- `paper_reference` ditampilkan apa adanya.

### Assertion

```python
assert np.isfinite(sanity_results[["RMSE", "MSE", "MAE", "R2"]].to_numpy()).all()
```

- Memastikan tidak ada NaN atau inf di metrik. Jika ada, ada bug di evaluasi.
- `.to_numpy()` mengubah DataFrame menjadi array 2D.

```python
lr_r2 = sanity_results.loc[sanity_results["model"] == "Linear Regression", "R2"].iloc[0]
assert 0.0 < lr_r2 < 0.999, f"R2 Linear Regression di luar rentang wajar: {lr_r2}"
```

- `loc` dengan boolean mask memilih baris LR, lalu kolom R2.
- `.iloc[0]` mengambil nilai pertama.
- Batas atas 0.999: R2 mendekati 1 akan mencurigakan, bisa menandakan leakage atau target yang tidak sengaja masuk fitur.
- Batas bawah `0.0` meminta LR mengalahkan prediksi konstan rata-rata **sembilan target uji** pada split ini. R² negatif tetap hasil yang sah pada split lain; Sel 23 justru mengukur seberapa sering hal itu terjadi.
- Rentang ini memeriksa perubahan hasil untuk split acuan, bukan membuktikan ada atau tidaknya kebocoran. Kebocoran parsial juga dapat terjadi tanpa menghasilkan R² mendekati 1.

```python
print(f"catatan: test hanya {len(y_test)} observasi bulanan; R2 tidak stabil pada n={len(y_test)}")
print(f"standar deviasi target test: {y_test.std():.4f} m/s")
```

- `len(y_test)` = 9.
- `y_test.std()` = 0.7255 m/s. Standar deviasi target test kecil. R2 = 1 - SSE/SST; jika SST kecil, R2 sangat sensitif terhadap error.
- Print ini penting untuk interpretasi. R2 0.4819 terlihat rendah, tetapi dengan variasi target test hanya 0.7255 m/s, RMSE 0.4923 sudah sebesar 68% standar deviasi target.

```python
sanity_results.to_csv(RESULTS_DIR / "sanity_check_metrics.csv", index=False)
print("tersimpan:", RESULTS_DIR / "sanity_check_metrics.csv")
```

- `index=False` karena index sudah reset dan tidak bermakna.
- File ini menjadi sumber angka sanity di laporan.

**Hasil eksekusi:**

| Model | RMSE | MSE | MAE | R2 |
|---|---:|---:|---:|---:|
| Linear Regression | 0.4923 | 0.2424 | 0.3380 | 0.4819 |
| Fine Tree | 0.5156 | 0.2658 | 0.4189 | 0.4318 |
| SVR | 0.5372 | 0.2886 | 0.3754 | 0.3831 |

Perhatikan dua sumber berikut. Potongan `paper_reference` di atas menunjukkan persis apa yang ditampilkan notebook (`NaN` pada empat entri). **Tabel di bawah adalah angka yang diterbitkan**, bukan output sel: [Altork (2025), Tabel 2, hlm. 7](https://doi.org/10.1016/j.ijft.2025.101217). Paper menamai modelnya SVM; notebook menggunakan `SVR` untuk tugas regresi.

| Model | RMSE | MSE | MAE | R2 |
|---|---:|---:|---:|---:|
| Linear Regression | 0.29555 | 0.087352 | 0.18061 | 0.97 |
| SVM | 0.32275 | 0.104170 | 0.21934 | 0.96 |
| Fine Tree | 0.44042 | 0.193970 | 0.34410 | 0.93 |

**Interpretasi:**

- Urutan model berbeda dari paper. Paper: LR terbaik, lalu SVR, lalu Fine Tree. Replikasi: LR terbaik, lalu Fine Tree, lalu SVR. Selisih Fine Tree dan SVR kecil, 0.5156 vs 0.5372, dan test hanya 9 bulan.
- R² LR adalah 0.4819 pada replikasi dan 0.97 pada paper. Keduanya regresi **bulanan pada periode yang sama**. Peralihan ke harian t+1 tidak dapat menjelaskan selisih antara dua angka bulanan ini.
- Kesamaan lokasi, tahun, atau rata-rata kecepatan angin tidak menjamin input model identik. Contoh yang bisa diperiksa: Tabel 1 paper memberi rentang arah angin 179.34° sampai 231.42°; pada [monthly.csv proyek](../../data/processed/monthly.csv), tidak satu pun dari 60 nilai `wind_dir_deg` masuk rentang itu. Cek dengan `monthly["wind_dir_deg"].between(179.34, 231.42).sum()`. Ini menunjukkan perbedaan pada satu fitur, bukan membuktikan metode agregasi mana yang dipakai paper.
- Penugasan bulan uji dan nilai input persis dari paper tidak tersedia di notebook. Sel 23 mengukur sensitivitas split **pada data proyek**, bukan menentukan penyebab selisih dengan paper.

**Catatan:**

- Angka paper LR: RMSE 0.29555 dan MSE 0.087352 konsisten, karena sqrt(0.087352) = 0.29555. MAE 0.18061. R2 0.97.
- [sanity_check_metrics.csv](../../results/sanity_check_metrics.csv) hanya berisi metrik hasil proyek. Nilai pembanding paper tidak ditulis ke CSV itu.
- `y_test.std()` 0.7255 adalah standar deviasi sampel dari 9 nilai. Ini bukan standar deviasi populasi.

<a id="sel-81d8cabd"></a>

## Sel 22: `81d8cabd` - Heading stabilitas split

**Tipe:** markdown.

**Isi:** heading `### 4.4 Stabilitas split (1.000 split)`, penjelasan bahwa replikasi bulanan hanya memakai sembilan bulan uji. Untuk menguji apakah R2 0.4819 wajar, protokol 42/9/9 diulang 1.000 kali dengan seed berbeda memakai Linear Regression. Karena LR tidak punya hyperparameter, seluruh variasi berasal dari pemilihan bulan uji.

**Fungsi:** menjelaskan apa yang berubah ketika seed diganti. Sembilan bulan uji berubah, sehingga 51 bulan sisanya untuk fit juga berubah. Algoritma dan daftar fitur tetap sama.

<a id="sel-e191b17a"></a>

## Sel 23: `e191b17a` - 1.000 split, ringkasan, histogram

**Tipe:** code. **Execution count:** null pada snapshot.

**Tujuan:** menjalankan protokol 42/9/9 sebanyak 1.000 kali dengan seed berbeda, merangkum distribusi R2, dan memvisualisasikannya.

**Dependensi:** Sel 5 (`monthly`), Sel 17 (`sanity_features`, `sanity_target`), Sel 21 (`sanity_results`), `scripts/split_stability.py`, Sel 3 (`RESULTS_DIR`, `FIG_DIR`, `plt`).

**Input:** `monthly`.

**Output:**

- `stability`: DataFrame 1.000 baris, kolom `split`, `seed`, `r2`, `rmse`.
- `summary`: Series ringkasan.
- `results/monthly_split_stability.csv`.
- `results/monthly_split_stability_summary.csv`.
- Figure `fig_monthly_split_stability.png`.
- Tampilan tabel ringkasan dan histogram.

**Alur:**

1. Import dua fungsi dari `scripts.split_stability`.
2. Jalankan `run_split_stability` dengan 1.000 split.
3. Simpan hasil per split.
4. Ringkas distribusi R2.
5. Simpan ringkasan.
6. Tampilkan tabel ringkasan.
7. Buat histogram R2 yang di-clip ke [-1, 1].
8. Tambahkan garis nilai tesis dan nilai paper.
9. Simpan dan tampilkan.

**Detail kode:**

```python
from scripts.split_stability import run_split_stability, summarize_split_stability
```

- Import lokal. Modul ini berisi protokol split yang sama dengan Sel 17.
- `run_split_stability`: loop 1.000 seed, split 42/9/9, fit LR pada train+val, prediksi test, catat R2 dan RMSE.
- `summarize_split_stability`: menghitung median, p05, p95, min, max, dan proporsi di atas ambang.

```python
stability = run_split_stability(
    monthly, sanity_features, sanity_target, n_splits=1000
)
```

- `monthly` masih memiliki 60 baris.
- `sanity_features` lima fitur, `sanity_target` wind speed.
- `n_splits=1000`, `seed=0` default. Seed per split = 0, 1, ..., 999.
- Fungsi melakukan `monthly.dropna(subset=features+[target])`, sehingga 60 baris.
- Fit LR pada `concat([X_train, X_val])`, bukan train saja. Ini meniru model final sanity yang di-refit pada train+val.
- LR di sini tanpa pipeline scaler. Untuk LR, scaling tidak mengubah prediksi secara matematis, hanya numerik. Jadi hasilnya sebanding dengan sanity LR.

```python
stability.to_csv(RESULTS_DIR / "monthly_split_stability.csv", index=False)
```

- 1.000 baris. Kolom `split` 0-999, `seed` 0-999, `r2`, `rmse`.
- File ini bisa dipakai untuk analisis lain, misalnya quantile atau plot.

```python
summary = summarize_split_stability(stability)
summary.to_frame("value").to_csv(
    RESULTS_DIR / "monthly_split_stability_summary.csv", index_label="metric"
)
display(summary.to_frame("value").round(4))
```

- `summary` adalah Series dengan index nama metrik.
- `to_frame("value")` mengubahnya menjadi DataFrame satu kolom.
- `index_label="metric"` memberi nama index di CSV.
- `round(4)` hanya tampilan.

```python
fig, ax = plt.subplots(figsize=(9, 4))
clipped = stability["r2"].clip(lower=-1, upper=1)
ax.hist(clipped, bins=50, color="#4C78A8", edgecolor="white")
```

- `clip(lower=-1, upper=1)` membatasi nilai untuk plot. Nilai asli tetap ada di DataFrame.
- 50 bin. Warna biru, edge putih agar batas bin terlihat.
- `clip` mengganti **posisi** nilai di luar batas, bukan membuang observasi. Semua hasil di bawah -1 tetap menambah frekuensi batang paling kiri; jarak masing-masing hasil dari -1 tidak terlihat.

```python
thesis_r2 = sanity_results.loc[
    sanity_results["model"] == "Linear Regression", "R2"
].iloc[0]
ax.axvline(thesis_r2, color="#F58518", label=f"Replikasi tesis ({thesis_r2:.4f})")
ax.axvline(0.97, color="#E45756", label="Paper (0,97)")
```

- `thesis_r2` = 0.4819 dari Sel 21.
- Garis oranye di 0.4819, garis merah di 0.97.
- Garis oranye mengambil hasil LR dari `sanity_results`; garis merah memakai konstanta `0.97` dari paper.

```python
n_clipped = int((stability["r2"] < -1).sum())
ax.text(
    0.02,
    0.95,
    f"{n_clipped} split < -1 tidak ditampilkan",
    transform=ax.transAxes,
    va="top",
    fontsize=8,
)
```

- Penghitungan memakai `stability["r2"]` asli: ada 157 split di bawah -1. Teks anotasi kode mengatakan “tidak ditampilkan”; yang tidak ditampilkan adalah **besar nilai aslinya**, bukan jumlah observasinya.
- `transform=ax.transAxes` memakai koordinat axis (0-1), bukan data. Posisi 2% dari kiri, 95% dari atas.
- `va="top"` menyelaraskan teks ke atas.

**Hasil eksekusi (dari CSV, karena output sel tidak tersimpan):**

| Metrik | Nilai |
|---|---:|
| n_splits | 1.000 |
| median | 0.4240 |
| p05 | -4.5840 |
| p95 | 0.7826 |
| min | -18.5842 |
| max | 0.9160 |
| share R2 > 0.90 | 0.005 |
| share R2 > 0.95 | 0.000 |
| share R2 > 0.97 | 0.000 |

Tambahan dari CSV:
- 157 split memiliki R2 < -1. Semuanya masuk batang paling kiri pada posisi -1.
- 440 split (44,0%) memiliki R2 di atas nilai tesis 0.4819.

**Interpretasi:**

- Distribusi R2 sangat lebar. Median 0.424, p05 -4.584, p95 0.783, max 0.916. R2 pada 9 bulan uji tidak stabil.
- Nilai tesis 0.4819 berada di sekitar median 0.424. Ini berarti hasil tesis adalah draw yang wajar, bukan anomali.
- R² tertinggi yang **teramati** adalah 0.9160. Tidak satu pun dari 1.000 split mencapai 0.97; ini bukan bukti bahwa skor itu mustahil pada setiap kombinasi sembilan bulan.
- R² = 1 - SSE/SST. Jika sembilan target uji saling berdekatan, SST kecil sehingga kesalahan prediksi dapat menghasilkan R² sangat negatif. CSV ini menyimpan R² dan RMSE, bukan satu diagnosis penyebab untuk setiap split.
- Perbandingan dengan paper harus hati-hati: paper mungkin memakai split, agregasi, atau preprocessing berbeda. Stabilitas ini menunjukkan bahwa angka R2 dari 9 observasi tidak bisa dibandingkan secara langsung tanpa mengetahui split.

**Catatan:**

- Sel ini tidak memiliki output tersimpan di snapshot, tetapi CSV dan figure ada di `results/`. Dokumentasi memakai CSV.
- `run_split_stability` memakai LR tanpa scaling. Pada desain berperingkat penuh, perubahan skala linear fitur tidak mengubah prediksi OLS dengan intersep, selain selisih numerik. Jangan mengasumsikan hal yang sama untuk SVR RBF.
- `seed=0` menghasilkan split 0 dengan R2 0.5789, RMSE 0.5400. Split 1 R2 0.7994. Variasi antar split besar.
- Jangan memakai `stability` untuk memilih model. Ini hanya pemeriksaan stabilitas protokol.
- File `monthly_split_stability.csv` berukuran sekitar 46 KB, 1.000 baris. Aman untuk repo.
- Figure disimpan dengan `dpi=150` tanpa `bbox_inches="tight"`. Margin bisa sedikit berbeda dari figure lain. Tidak masalah.
