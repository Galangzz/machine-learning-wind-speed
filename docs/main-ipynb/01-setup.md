# Bab 1: Setup

Bab ini mencakup Sel 0 sampai Sel 3. Isinya adalah judul, konteks penelitian, dan seluruh konfigurasi awal notebook: import, path, seed, direktori output, serta opsi tampilan.

<a id="sel-fac515ce"></a>

## Sel 0: `fac515ce` - Judul dan konteks

**Tipe:** markdown.

**Isi:** Judul "Daily One-Day-Ahead Wind Speed Forecasting, NWTC M2", penjelasan singkat bahwa notebook berisi replikasi ringan Altork (2025) pada data bulanan, lalu ekstensi utama berupa peramalan harian t+1 di NREL/NLR National Wind Technology Center M2, Boulder, Colorado, periode 2019-2023. Sumber data disebutkan sebagai MIDC `https://midcdmz.nlr.gov/apps/data_api.pl?site=NWTC`, dan dijelaskan bahwa dataset diproduksi oleh `scripts/download_data.py`, bukan oleh notebook.

**Fungsi:** memberi konteks sebelum kode dijalankan. Sel ini menegaskan bahwa notebook tidak mengunduh data dan tidak melakukan agregasi dari data 1 menit. Semua data yang dibaca adalah hasil olahan di `data/processed/`.

**Catatan:** domain yang ditulis adalah `midcdmz.nlr.gov`, bukan `midcdmz.nrel.gov`. Domain lama `midcdmz.nrel.gov` diarahkan ke domain baru. Jika tautan dibuka dan terjadi redirect, itu perilaku yang diharapkan.

<a id="sel-c6acf37d"></a>

## Sel 1: `c6acf37d` - Heading Setup

**Tipe:** markdown.

**Isi:** heading `## 1. Setup`.

**Fungsi:** membuka bagian persiapan. Sel 1 sendiri tidak memuat library atau data; import dan pengaturan kernel dilakukan di Sel 3, pembacaan CSV di Sel 5.

<a id="sel-f517174a"></a>

## Sel 2: `f517174a` - Catatan konfigurasi

**Tipe:** markdown.

**Isi:** "Konfigurasi path, seed, dan import untuk seluruh notebook. Import baru untuk section berikutnya ditambahkan di sini agar notebook tetap bisa dieksekusi dari atas ke bawah."

**Fungsi:** mengarahkan pembaca ke Sel 3 jika ingin memeriksa dependensi bersama, lokasi artefak, atau nilai seed. Markdown ini tidak menjalankan konfigurasi.

**Catatan:** tidak semua import berada di Sel 3. Sel 23 mengimpor bantuan untuk uji stabilitas dan Sel 67 mengimpor fungsi dekomposisi tepat sebelum digunakan.

<a id="sel-1020c5fe"></a>

## Sel 3: `1020c5fe` - Import, konstanta, dan direktori

**Tipe:** code. **Execution count pada snapshot:** null, tanpa output tersimpan. Jalankan sel kode ini terlebih dahulu saat membuka kernel baru. Sel tidak mencetak tabel, jadi ketiadaan output bukan tanda bahwa persiapan boleh dilewati.

**Tujuan:** menyiapkan seluruh dependensi, path, seed, dan opsi tampilan yang dipakai sampai akhir notebook.

**Dependensi:** tidak ada. Sel ini harus dijalankan pertama.

**Input:** tidak ada file yang dibaca. Input-nya adalah struktur direktori repo.

**Output:**

- Modul dan fungsi yang tersedia di namespace global.
- Direktori `results/figures/` dan `results/` dibuat jika belum ada.
- Opsi pandas `display.max_columns=100`.
- Tema seaborn `whitegrid`.

**Alur:**

1. Import standard library dan library pihak ketiga.
2. Import komponen scikit-learn yang dipakai untuk model, tuning, metrik, dan evaluasi.
3. Import `fill_feature_gaps` dari modul lokal.
4. Definisikan path dan seed.
5. Buat direktori output.
6. Atur opsi tampilan.

**Detail kode:**

### Import standard library

- `import json`: dipakai di Sel 53 untuk menulis `results/best_params.json` dan mencetak isinya. `json.dump` dengan `default=str` menangani tipe numpy yang tidak serializable.
- `from pathlib import Path`: dipakai untuk semua path. `Path("data/processed")` relatif terhadap current working directory. Notebook harus dijalankan dari root repo, bukan dari dalam folder `docs/` atau `scripts/`.

### Visualisasi

- `import matplotlib.pyplot as plt`: membuat figure, axis, menyimpan gambar, dan menampilkan plot.
- `import seaborn as sns`: dipakai untuk `histplot`, `heatmap`, `barplot`, dan tema `whitegrid`.
- `sns.set_theme(style="whitegrid")`: mengatur gaya global. Efeknya terlihat di semua plot setelah sel ini. Ini bukan sekadar kosmetik; grid memudahkan pembacaan sumbu pada time series dan bar chart.

### Numerik dan data

- `import numpy as np`: antara lain untuk `sqrt` pada RMSE, `sin`/`cos` pada fitur kalender, serta `allclose` dan `isfinite` pada pemeriksaan nilai. `arctan2` untuk merangkum arah angin berada di `scripts/preprocess.py`, sebelum notebook membaca data.
- `import pandas as pd`: pembacaan CSV, DataFrame, Series, groupby, resample, concat, qcut, dan PeriodIndex.

### scikit-learn

- `from sklearn.base import clone`: membuat estimator baru dengan hiperparameter sama, tanpa bobot model atau batas scaler hasil fit. Sel 19 dan 51 bisa melatih model final pada train+validation tanpa menimpa estimator yang dipakai untuk validasi.
- `from sklearn.ensemble import RandomForestRegressor`: model ensemble non-linear.
- `from sklearn.inspection import permutation_importance`: mengukur importance dengan mengacak satu fitur dan melihat kenaikan error. Dipakai di Sel 57.
- `from sklearn.linear_model import LinearRegression`: baseline linear.
- `from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score`: metrik evaluasi.
- `from sklearn.model_selection import GridSearchCV, KFold, TimeSeriesSplit, train_test_split`:
  - `GridSearchCV`: pencarian hyperparameter dengan cross-validation.
  - `KFold`: Sel 19 memilih `shuffle=True` untuk tiga fold di dalam data latih bulanan. Tanpa opsi itu, `KFold` tidak mengacak.
  - `TimeSeriesSplit`: fold berurutan, dipakai di tuning utama agar training selalu di masa lalu.
  - `train_test_split`: split acak untuk sanity check.
- `from sklearn.pipeline import make_pipeline`: membungkus scaler dan estimator agar scaling dilakukan di dalam cross-validation. Ini mencegah scaler melihat data validation/test.
- `from sklearn.preprocessing import MinMaxScaler`: scaling ke rentang [-1, 1], mengikuti paper dan kebutuhan SVR.
- `from sklearn.svm import SVR`: Support Vector Regression dengan kernel RBF.
- `from sklearn.tree import DecisionTreeRegressor`: Fine Tree.

### Import lokal

- `from scripts.preprocess import fill_feature_gaps`: fungsi yang mengisi gap fitur dengan `ffill(limit=2)`. Implementasinya ada di `scripts/preprocess.py` baris 99-109. Fungsi ini menyalin DataFrame, lalu `out[columns] = out[columns].ffill(limit=limit)`. Tidak ada interpolasi, tidak ada backward fill.

### Path dan seed

```python
DATA_DIR = Path("data/processed")
FIG_DIR = Path("results/figures")
RESULTS_DIR = Path("results")
RANDOM_STATE = 42
```

- `DATA_DIR`: lokasi tiga CSV yang dibaca di Sel 5.
- `FIG_DIR`: lokasi 12 gambar yang dihasilkan notebook.
- `RESULTS_DIR`: lokasi CSV dan JSON.
- `RANDOM_STATE = 42`: mengontrol split bulanan utama, pengacakan `KFold`, model pohon/RF, dan permutation importance. Pencarian grid sendiri tidak mengambil kandidat secara acak. Sel 23 justru mengganti seed agar bisa mengukur pengaruh pembagian sampel.

### Membuat direktori

```python
FIG_DIR.mkdir(parents=True, exist_ok=True)
RESULTS_DIR.mkdir(parents=True, exist_ok=True)
```

- `parents=True`: membuat folder induk jika belum ada.
- `exist_ok=True`: tidak melempar error jika folder sudah ada.
- Mengulang **dua perintah `mkdir`** tidak menghapus hasil lama. Sel analisis yang memanggil `to_csv` atau `savefig` tetap dapat menimpa file dengan nama sama.

### Opsi tampilan

```python
pd.set_option("display.max_columns", 100)
sns.set_theme(style="whitegrid")
```

- `display.max_columns=100`: memastikan DataFrame dengan 10 kolom ditampilkan penuh di Jupyter, tidak dipotong dengan elipsis.
- `whitegrid`: latar putih dengan grid abu-abu. Grid membantu membaca nilai pada plot time series dan bar chart.

**Hasil eksekusi:** tidak ada output teks atau gambar. Sel ini hanya menyiapkan state.

**Catatan:**

- Notebook tidak menyetel seed global. Kesamaan seed tidak menjamin kesamaan masukan: misalnya, pengulangan Sel 28 pada data yang sudah diisi akan mengubah sampel latih meskipun seed tidak berubah.
- `make_pipeline` memberi nama step otomatis berdasarkan nama class yang di-lowercase. Untuk `make_pipeline(MinMaxScaler(...), LinearRegression())`, nama step adalah `minmaxscaler` dan `linearregression`. Karena itu Sel 57 mengakses `final_models["Linear Regression"].named_steps["linearregression"].coef_`. Untuk SVR, nama step adalah `svr`, sehingga parameter grid memakai prefix `svr__`.
- Jalankan dari root repo. `Path("data/processed")` diterjemahkan relatif terhadap direktori kerja **kernel**, bukan terhadap direktori tempat bab ini dibuka. Jika Sel 5 tidak menemukan CSV, periksa `Path.cwd()` dan keberadaan `data/processed/daily.csv` di sana.
- `FIG_DIR.mkdir` dan `RESULTS_DIR.mkdir` tidak membuat `data/processed/`. Folder itu harus sudah ada dari proses download.
- Tema seaborn diubah secara global. Jika sel lain mengubah tema, urutan eksekusi memengaruhi tampilan. Tidak ada sel yang mengubah tema lagi, jadi aman.
