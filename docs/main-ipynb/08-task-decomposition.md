# Bab 8: Task Decomposition

Bab ini mencakup Sel 66 dan Sel 67. Tujuannya adalah memisahkan dua sumber perbedaan performa yang sering tercampur dalam perbandingan dengan paper: efek resolusi (bulanan vs harian) dan efek horizon (same-period vs t+1).

<a id="sel-1776c16e"></a>

## Sel 66: `1776c16e` - Heading dan desain dekomposisi

**Tipe:** markdown.

**Isi:** heading `## 8. Task Decomposition`, penjelasan bahwa empat setup memakai split kronologis yang sama (latih 2019-2021, validasi 2022, uji 2023): bulanan same-period, harian same-period, harian t+1 dengan 5 fitur, dan harian t+1 dengan 16 fitur. Baris SVR menghubungkan dekomposisi ini dengan model terbaik tesis. Tujuannya memisahkan efek resolusi (bulanan vs harian) dari efek horizon (same-period vs t+1).

**Fungsi:** memisahkan dua pertanyaan. [Bab 4](04-monthly-sanity-check.md) menanyakan mengapa angka regresi bulanan *proyek* tidak sama dengan paper. Bab ini menanyakan apa yang terjadi **di dalam proyek** ketika resolusi atau horizon diganti. Titik awal bab ini adalah LR bulanan dengan uji 2023 (R² 0.4885), bukan angka paper 0.97 maupun hasil split acak 0.4819.

**Catatan:** markdown menyebut "empat setup", tetapi tabel hasil punya lima baris karena baris SVR ditambahkan. Empat setup adalah:
1. Bulanan same-period, 5 fitur, LR.
2. Harian same-period, 5 fitur, LR.
3. Harian t+1, 5 fitur, LR.
4. Harian t+1, 16 fitur, LR.

Baris kelima adalah harian t+1, 16 fitur, SVR. Baris ini menghubungkan tabel dengan model yang memiliki RMSE uji terendah pada perbandingan utama **16 fitur**; lima baris di sini bukan lima kandidat dalam satu pencarian hiperparameter.

<a id="sel-27ca55c0"></a>

## Sel 67: `27ca55c0` - Bangun tabel dekomposisi tugas

**Tipe:** code. **Execution count:** null pada snapshot.

**Tujuan:** memanggil `build_task_decomposition`, menyimpan hasil ke CSV, dan menampilkan tabel.

**Dependensi:** Sel 5 (`monthly`, `daily`), Sel 28 (`sup`), Sel 26 (`FEATURES`), Sel 17 (`sanity_features`), `scripts/task_decomposition.py`, Sel 3 (`RESULTS_DIR`).

**Input:** `monthly`, `daily`, `sup`, `FEATURES`, `sanity_features`.

**Output:**

- `decomposition`: DataFrame 5 baris.
- `results/task_decomposition.csv`.
- Tampilan tabel.

**Alur:**

1. Import `build_task_decomposition`.
2. Panggil fungsi dengan lima argumen.
3. Simpan CSV.
4. Tampilkan tabel.

**Detail kode:**

```python
from scripts.task_decomposition import build_task_decomposition

decomposition = build_task_decomposition(
    monthly, daily, sup, FEATURES, sanity_features
)
decomposition.to_csv(RESULTS_DIR / "task_decomposition.csv", index=False)
display(decomposition.round(4))
```

- Import lokal. Fungsi ada di `scripts/task_decomposition.py`.
- `monthly`: 60 baris, PeriodIndex.
- `daily`: salinan di memori setelah **satu** kali pengisian gap dari CSV di Sel 28; masih 1.826 baris. Bagian ini tidak membaca ulang CSV dan tidak mengisi gap lagi.
- `sup`: 1.808 baris dan 22 kolom. Untuk dua baris eksperimen 16 fitur, fungsi memilih `FEATURES`, memakai `target` sebagai respons dan `target_date` untuk split.
- `FEATURES`: 16 fitur utama.
- `sanity_features`: 5 fitur paper.
- CSV disimpan, lalu tabel ditampilkan.

**Apa yang dilakukan `build_task_decomposition`:**

Fungsi ini ada di `scripts/task_decomposition.py`. Alurnya:

### 1. Menyiapkan kolom tanggal untuk split

```python
monthly = monthly.copy()
month_index = monthly.index
if isinstance(month_index, pd.PeriodIndex):
    month_index = month_index.to_timestamp()
monthly["month"] = pd.to_datetime(month_index)
daily = daily.copy()
daily["day"] = daily.index
```

- `monthly` disalin agar tidak mengubah objek asli.
- `monthly.index` adalah `PeriodIndex`. `to_timestamp()` mengubahnya menjadi timestamp awal bulan. Ini diperlukan karena `fit_evaluate` membandingkan dengan `pd.Timestamp`.
- `monthly["month"]` menjadi kolom tanggal untuk split. Index asli tetap PeriodIndex.
- `daily["day"]` adalah index tanggal. Ini kolom split untuk daily same-period.
- `daily` disalin agar penambahan kolom tidak mengubah objek asli di notebook.

### 2. Membuat dataset daily t+1 5 fitur

```python
daily_t1 = daily.copy()
daily_t1["target"] = daily_t1["wind_speed_50m"].shift(-1)
daily_t1["target_date"] = daily_t1.index + pd.Timedelta(days=1)
```

- `target` adalah wind speed besok.
- `target_date` adalah tanggal besok.
- Fitur yang dipakai adalah `sanity_features` (5 fitur same-day t): pressure, temperature, wind_dir_deg, RH, precipitation.
- Tidak ada lag di setup ini. Tujuannya mengisolasi horizon: same-day features vs next-day target.
- `daily_t1` memiliki NaN di target hari terakhir. `fit_evaluate` akan drop.

### 3. Fungsi `fit_evaluate`

```python
def fit_evaluate(frame, features, target, split_col, model="lr"):
    data = frame.dropna(subset=features + [target]).copy()
    if isinstance(data[split_col].dtype, pd.PeriodDtype):
        data[split_col] = data[split_col].dt.to_timestamp()
    else:
        data[split_col] = pd.to_datetime(data[split_col])
    train = data[data[split_col] <= TRAIN_END]
    val = data[(data[split_col] >= VAL_START) & (data[split_col] <= VAL_END)]
    test = data[data[split_col] >= TEST_START]

    X_fit = pd.concat([train[features], val[features]])
    y_fit = pd.concat([train[target], val[target]])

    if model == "svr":
        estimator = make_pipeline(
            MinMaxScaler(feature_range=(-1, 1)), SVR(**SVR_PARAMS)
        )
    else:
        estimator = LinearRegression()

    estimator.fit(X_fit, y_fit)
    pred = estimator.predict(test[features])
    mse = mean_squared_error(test[target], pred)
    return {
        "n_test": int(len(test)),
        "r2": float(r2_score(test[target], pred)),
        "rmse": float(np.sqrt(mse)),
    }
```

Penjelasan:

- `dropna(subset=features + [target])`: hanya baris dengan semua fitur dan target lengkap yang dipakai. Tidak ada baris bulanan terbuang. Pada data harian setelah satu kali `ffill`, RH sudah lengkap tetapi sepuluh hari masih tidak punya suhu. Untuk `daily_t1`, target hari terakhir juga kosong. Pada `sup`, Sel 28 sudah menyaring baris yang tidak lengkap.
- Konversi `split_col` ke datetime. Jika PeriodDtype, `to_timestamp()`. Jika bukan, `pd.to_datetime`.
- Split:
  - `train`: split_col <= 2021-12-31.
  - `val`: 2022-01-01 sampai 2022-12-31.
  - `test`: >= 2023-01-01.
- `X_fit`/`y_fit`: concat train dan validation. Model final fit pada train+val, bukan train saja. Ini konsisten dengan model utama.
- `model="lr"` default: LinearRegression tanpa scaling.
- `model="svr"`: pipeline MinMaxScaler + SVR dengan parameter tetap `SVR_PARAMS`.
- `SVR_PARAMS` di script:
  ```python
  {"kernel": "rbf", "C": 1, "epsilon": 0.01, "gamma": "scale"}
  ```
  Ini sama dengan `results/best_params.json` untuk SVR. Jadi baris SVR di dekomposisi memakai konfigurasi model terbaik tesis, bukan hasil tuning baru.
- `estimator.fit(X_fit, y_fit)`: fit pada train+val.
- `pred = estimator.predict(test[features])`: prediksi test.
- `mse`, `r2`, `rmse`: metrik test.
- Return `n_test`, `r2`, `rmse`.

**Catatan penting:** `fit_evaluate` tidak melakukan tuning. LR memakai konfigurasi tetap. Baris SVR memakai konfigurasi dari eksperimen utama yang tertulis sebagai konstanta di skrip. Maka tabel membandingkan hasil konfigurasi tertentu, bukan membuktikan bahwa setiap model menerima pencarian konfigurasi yang setara.

### 4. Lima baris dekomposisi

```python
rows = [
    {
        "setup": "Bulanan same-period",
        "features": len(sanity_features),
        "model": "LR",
        **fit_evaluate(monthly, sanity_features, "wind_speed_50m", "month"),
    },
    {
        "setup": "Harian same-period",
        "features": len(sanity_features),
        "model": "LR",
        **fit_evaluate(daily, sanity_features, "wind_speed_50m", "day"),
    },
    {
        "setup": "Harian t+1",
        "features": len(sanity_features),
        "model": "LR",
        **fit_evaluate(daily_t1, sanity_features, "target", "target_date"),
    },
    {
        "setup": "Harian t+1",
        "features": len(features_16),
        "model": "LR",
        **fit_evaluate(sup, features_16, "target", "target_date"),
    },
    {
        "setup": "Harian t+1",
        "features": len(features_16),
        "model": "SVR",
        **fit_evaluate(sup, features_16, "target", "target_date", model="svr"),
    },
]
```

- Baris 1: bulanan same-period. Fitur 5, target wind_speed_50m bulan yang sama, split kolom `month`. n test 12 bulan.
- Baris 2: harian same-period. Fitur 5, target wind_speed_50m hari yang sama, split kolom `day`. n test 365 hari.
- Baris 3: harian t+1, 5 fitur. Fitur same-day t, target t+1, split kolom `target_date`. n test 365.
- Baris 4: harian t+1, 16 fitur, LR. Fitur lengkap `sup`, target t+1. n test 365.
- Baris 5: harian t+1, 16 fitur, SVR. Sama seperti baris 4, model SVR dengan parameter terbaik. n test 365.

**Hasil dari [task_decomposition.csv](../../results/task_decomposition.csv).** Sel 67 tidak menyimpan output pada snapshot notebook. Kolom RMSE di bawah memakai satuan m/s.

| Setup | Fitur | Model | n test | R2 | RMSE |
|---|---:|---|---:|---:|---:|
| Bulanan same-period | 5 | LR | 12 | 0.4885 | 0.3835 |
| Harian same-period | 5 | LR | 365 | 0.2694 | 1.7887 |
| Harian t+1 | 5 | LR | 365 | 0.0916 | 1.9945 |
| Harian t+1 | 16 | LR | 365 | 0.0615 | 2.0272 |
| Harian t+1 | 16 | SVR | 365 | 0.0827 | 2.0042 |

**Interpretasi:**

### Efek resolusi

Bandingkan baris 1 dan 2:
- Bulanan same-period: R2 0.4885, RMSE 0.3835, n test 12.
- Harian same-period: R2 0.2694, RMSE 1.7887, n test 365.

Pada 2023, LR memberi RMSE lebih kecil untuk 12 rata-rata bulanan daripada untuk 365 rata-rata harian. Rata-rata per bulan menghaluskan variasi antarhari. Namun, fitur, jumlah observasi latih/uji, dan sebaran target juga berubah. Satuan RMSE tetap m/s, tetapi kesalahan untuk satu bulan tidak setara dengan kesalahan untuk satu hari. Perbandingan ini tidak mengukur berapa bagian R² **paper** yang berasal dari penghalusan.

### Efek horizon

Bandingkan baris 2 dan 3:
- Harian same-period: R2 0.2694, RMSE 1.7887.
- Harian t+1, 5 fitur: R2 0.0916, RMSE 1.9945.

Contoh: untuk target 1 Januari 2023, baris *same-period* boleh memakai cuaca **1 Januari**, sedangkan baris t+1 hanya memakai cuaca **31 Desember 2022**. Bentuk model (LR), lima nama fitur, dan 365 tanggal target uji sama. Saat observasi cuaca hari target tidak lagi tersedia, RMSE naik dari 1.7887 ke 1.9945 m/s. Ini menunjukkan bahwa t+1 lebih sulit pada perbandingan ini; tidak berarti cuaca hari sebelumnya sama sekali tidak informatif. Pergeseran target dan `dropna` juga dapat mengubah baris yang tersedia saat fit.

### Efek fitur dan model

Bandingkan baris 3, 4, dan 5:
- Harian t+1, 5 fitur, LR: R2 0.0916, RMSE 1.9945.
- Harian t+1, 16 fitur, LR: R2 0.0615, RMSE 2.0272.
- Harian t+1, 16 fitur, SVR: R2 0.0827, RMSE 2.0042.

Di antara ketiga konfigurasi **harian t+1** pada tabel ini, LR lima fitur mencatat RMSE terendah (1.9945 m/s), diikuti SVR 16 fitur (2.0042) dan LR 16 fitur (2.0272). Jadi “SVR terbaik” di Sel 65 benar untuk tabel utama 16 fitur, bukan untuk seluruh eksperimen. Ketiganya dinilai pada tanggal target yang sama; tabel tidak menguji apakah selisih kecil itu bertahan di tahun lain.

Baris 3 dan 4 sama-sama LR, tetapi yang berubah lebih dari jumlah kolom: `wind_dir_deg` diganti oleh sin/cos, delapan lag dan kalender ditambahkan, dan kebutuhan `lag7` membuang tujuh contoh awal. Sesudah `dropna`, ada 1.450 contoh train+validation untuk LR lima fitur versus 1.443 untuk LR 16 fitur, sementara 365 tanggal uji tetap sama. Jadi selisihnya tidak mengisolasi manfaat **lag saja**. Untuk membandingkan algoritma pada fitur dan baris yang sama, lihat baris 4 melawan 5.

### Hubungan dengan sanity check

Bulanan same-period R² 0.4885 dekat secara numerik dengan R² sanity LR 0.4819, tetapi berasal dari dua evaluasi berbeda:
- Untuk skor uji sanity, LR final di-fit pada gabungan 42 bulan latih dan 9 validasi, lalu diuji pada 9 bulan acak.
- Dekomposisi memakai split kronologis: train 2019-2021, val 2022, fit pada 48 bulan, test 12 bulan 2023.
- Data dan fitur sama (5 fitur, target bulanan), tetapi sampel test berbeda.
- Kedekatan dua angka tidak mengukur stabilitas split. Untuk itu gunakan hasil 1.000 pembagian acak di Sel 23.

**Catatan:**

- Sel ini tidak memiliki output tersimpan di snapshot. CSV dan tabel di atas berasal dari `results/task_decomposition.csv`.
- `monthly` di notebook masih PeriodIndex. Fungsi menyalin dan menambahkan kolom `month` tanpa mengubah index asli.
- `daily` di notebook sudah diisi gap oleh Sel 28. Jadi daily same-period dan daily t+1 5 fitur memakai data yang sudah di-ffill. Ini konsisten dengan dataset utama.
- `sup` sudah memiliki `target` dan `target_date`; fungsi tidak membentuk ulang, hanya memakai.
- `SVR_PARAMS` di [skrip](../../scripts/task_decomposition.py) tidak membaca [best_params.json](../../results/best_params.json). Jika hasil tuning berubah, periksa kembali kesamaan parameter dan metrik sebelum menyebut baris SVR ini sebagai reproduksi baris utama.
- `n_test` bulanan 12, harian 365. Jangan membandingkan R2 tanpa mempertimbangkan ukuran dan varians target.
- `fit_evaluate` memakai train+validation untuk fit dan tidak memakai test dalam fit. Tahun 2023 adalah tahun yang sama dengan evaluasi utama, bukan uji independen kedua untuk pemenang Sel 57.
- Dekomposisi ini deskriptif, bukan uji kausal. Ia memisahkan faktor secara konseptual, tetapi tidak mengontrol semua perbedaan (agregasi, encoding, jumlah fitur, model).
