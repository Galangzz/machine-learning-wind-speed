# Bab 2: Data Loading and Quality

Bab ini mencakup Sel 4 sampai Sel 8. Isinya adalah pembacaan tiga file hasil pipeline, penguncian bentuk dataset dengan assertion, pemeriksaan missing value, dan pemeriksaan coverage bulanan.

## Konteks pipeline yang perlu diketahui

Notebook membaca `data/processed/*.csv`, bukan data mentah. Tiga file itu dihasilkan oleh `scripts/download_data.py` dengan bantuan `scripts/preprocess.py`.

Aturan penting yang sudah diterapkan sebelum notebook membaca data:

- `MST` pada CSV MIDC adalah HHMM, bukan jumlah menit sejak tengah malam. `MST=100` berarti 01:00. `parse_midc` memisahkan `mst // 100` sebagai jam dan `mst % 100` sebagai menit.
- Sentinel `-99999`, `-9999`, `-7999`, `-6999`, `-999` diubah menjadi `NaN`, lalu nilai di luar `PHYSICAL_BOUNDS` juga diubah menjadi `NaN`.
- Arah angin diubah ke `wind_dir_deg` dengan vector mean, lalu di-encode menjadi `wind_dir_sin` dan `wind_dir_cos`.
- Presipitasi adalah akumulasi harian yang reset sekitar 00:01. Nilai 00:00 dibuang, lalu diambil `max` harian, bukan `sum`.
- Completeness harian minimal 75% menit valid. Jika kurang, agregat harian variabel tersebut menjadi `NaN`.
- Untuk variabel kontinu dan arah, `aggregate_monthly` memakai menit valid sepanjang bulan, bukan rata-rata harian. Khusus presipitasi, fungsi menjumlahkan **maksimum harian setelah 00:00 disisihkan**; yang tidak boleh dijumlahkan adalah deret akumulasi per menit.

Contohnya, satu hari dengan terlalu sedikit menit suhu valid bisa menghasilkan `NaN` di `daily.csv` walaupun rata-rata bulan itu tetap ada di `monthly.csv`. Persentase ambangnya sama, 75%; yang berubah adalah penyebutnya: 1.440 menit untuk satu hari, dan seluruh menit kalender untuk satu bulan.

<a id="sel-c8c77ff0"></a>

## Sel 4: `c8c77ff0` - Heading Data Loading and Quality

**Tipe:** markdown.

**Isi:** heading `## 2. Data Loading and Quality`, penjelasan bahwa `daily.csv` dan `monthly.csv` dihasilkan `scripts/download_data.py` dari export 1 menit MIDC, dan assertion di bawah mengunci bentuk dataset.

**Fungsi:** menandai bahwa sel berikutnya bukan eksplorasi biasa, tetapi kontrak bentuk data. Jika pipeline berubah dan jumlah baris atau rentang tanggal bergeser, notebook harus gagal cepat, bukan menghasilkan analisis yang tidak bisa dibandingkan.

<a id="sel-9ffa63ac"></a>

## Sel 5: `9ffa63ac` - Membaca CSV dan assertion bentuk data

**Tipe:** code. **Execution count:** 2.

**Tujuan:** memuat tiga dataset dan memastikan bentuknya sesuai kontrak sebelum analisis apa pun.

**Dependensi:** Sel 3 (`DATA_DIR`, `pd`, `display`).

**Input:**

- `data/processed/daily.csv`
- `data/processed/monthly.csv`
- `data/processed/data_quality.csv`

**Output:**

- `daily`: DataFrame 1.826 baris, 10 kolom, index `DatetimeIndex` bernama `date`.
- `monthly`: DataFrame 60 baris, 10 kolom, index `PeriodIndex` bulanan bernama `month`.
- `quality`: DataFrame 60 baris, kolom kualitas bulanan.
- Tiga tampilan `head()` di output notebook.

**Alur:**

1. Baca `daily.csv` dengan `parse_dates=["date"]` dan `index_col="date"`.
2. Baca `monthly.csv` dengan `index_col="month"`, lalu ubah index menjadi `PeriodIndex` frekuensi `M`.
3. Baca `data_quality.csv` tanpa index khusus.
4. Jalankan delapan assertion bentuk dan rentang.
5. Tampilkan lima baris pertama dari masing-masing DataFrame.

**Detail kode:**

```python
daily = pd.read_csv(DATA_DIR / "daily.csv", parse_dates=["date"], index_col="date")
```

- `parse_dates=["date"]`: kolom `date` dibaca sebagai `Timestamp`, bukan string. Ini penting untuk `.resample`, `.shift`, dan operasi tanggal lain.
- `index_col="date"`: tanggal menjadi index. Setelah ini, `daily.index` adalah `DatetimeIndex`, dan `daily.index.month`, `.day_of_year`, `.normalize()` bisa dipakai.
- `daily` memiliki 10 kolom: `wind_speed_50m`, `wind_dir_deg`, `wind_dir_sin`, `wind_dir_cos`, `temperature_50m`, `relative_humidity`, `pressure`, `precipitation`, `n_valid_minutes`, `completeness`.

```python
monthly = pd.read_csv(DATA_DIR / "monthly.csv", index_col="month")
monthly.index = pd.PeriodIndex(monthly.index, freq="M")
```

- `monthly.csv` menyimpan index sebagai string, misalnya `2019-01`.
- `pd.PeriodIndex(..., freq="M")` mengubahnya menjadi period bulanan. Keuntungannya: perbandingan dengan `pd.Period("2019-01", "M")` bekerja langsung, dan operasi periode tidak perlu konversi tanggal.
- `monthly` memiliki kolom yang sama dengan `daily`, tetapi nilainya agregat bulanan dari data 1 menit.

```python
quality = pd.read_csv(DATA_DIR / "data_quality.csv")
```

- `quality` adalah tabel kualitas per bulan. Kolomnya: `year`, `month`, `expected_minutes`, `n_rows`, `n_missing_minutes`, `n_duplicate_minutes`, `valid_wind_speed`, `valid_wind_dir`, `valid_temperature`, `valid_humidity`, `valid_pressure`, `valid_precipitation`.
- Satu baris mewakili satu bulan, jadi 60 baris untuk 60 bulan.

### Assertion

```python
assert len(daily) == 1826
assert len(monthly) == 60
assert len(quality) == 60
assert daily.index.min() == pd.Timestamp("2019-01-01")
assert daily.index.max() == pd.Timestamp("2023-12-31")
assert monthly.index.min() == pd.Period("2019-01", "M")
assert monthly.index.max() == pd.Period("2023-12", "M")
assert not daily.index.duplicated().any()
```

- `1826` adalah jumlah hari dari 2019-01-01 sampai 2023-12-31. Lima tahun penuh adalah 1.825 hari, ditambah satu hari karena 2020 adalah tahun kabisat, menjadi 1.826.
- `60` adalah 5 tahun x 12 bulan.
- Panjang, batas tanggal, dan indeks unik memeriksa **struktur kalender**, bukan ketersediaan pengukuran. Downloader melakukan `reindex` ke kalender lengkap; suatu tanggal tetap dapat memiliki satu baris sekalipun semua nilai meteorologinya kosong. Sel 6 memeriksa nilainya.
- `monthly.index.min() == pd.Period("2019-01", "M")` memastikan index benar-benar PeriodIndex, bukan string. Jika lupa mengubah index, perbandingan dengan `Period` akan gagal atau menghasilkan perilaku yang tidak diharapkan.
- `not daily.index.duplicated().any()` memeriksa tanggal ganda di CSV **harian**. Banyak menit pada tanggal yang sama adalah normal. Pemeriksaan duplikat timestamp **per menit** terjadi lebih awal di `load_month` dan `parse_midc`; assertion notebook tidak menguji parser HHMM.

**Hasil eksekusi:**

- `daily: 1826 hari, 2019-01-01 sampai 2023-12-31` (print di Sel 6).
- `monthly: 60 bulan, 2019-01 sampai 2023-12` (print di Sel 6).
- Tampilan `daily.head()` menunjukkan nilai wind speed harian, arah angin derajat dan sin/cos, suhu, RH, tekanan, presipitasi, `n_valid_minutes`, dan `completeness`.
- Tampilan `monthly.head()` menunjukkan agregat bulanan.
- Tampilan `quality.head()` menunjukkan kolom kualitas.

**Catatan:**

- Assertion ini adalah kontrak, bukan hiasan. Jika dataset diperbarui dengan periode berbeda, assertion harus diperbarui secara sadar, bukan dihapus agar notebook bisa jalan.
- `display` adalah fungsi Jupyter. Di luar Jupyter, gunakan `print`.
- `head()` default menampilkan 5 baris.
- `daily` dan `monthly` memiliki 10 kolom, bukan 8. Dua kolom tambahan adalah metadata kualitas: `n_valid_minutes` dan `completeness`. Kolom ini tidak dipakai sebagai fitur di model utama, tetapi berguna untuk audit.
- `monthly` tidak memiliki `date`; index-nya `month`. Saat digabung atau dibandingkan dengan `daily`, konversi index perlu dilakukan. Ini muncul di `scripts/task_decomposition.py`.

<a id="sel-84c93aa3"></a>

## Sel 6: `84c93aa3` - Missing value harian dan bulanan

**Tipe:** code. **Execution count:** 3.

**Tujuan:** mengukur jumlah dan persentase missing value per kolom, lalu menampilkannya dalam bentuk tabel transposisi yang ringkas.

**Dependensi:** Sel 5 (`daily`, `monthly`).

**Input:** `daily`, `monthly`.

**Output:**

- `missing_daily`: DataFrame dengan kolom `missing_days` dan `missing_pct`, index nama kolom.
- Print rentang `daily` dan `monthly`.
- Tampilan `missing_daily.T`.
- Tampilan `monthly.isna().sum().to_frame("missing_months").T`.

**Alur:**

1. Hitung `daily.isna().sum()` per kolom.
2. Ubah Series menjadi DataFrame dengan nama kolom `missing_days`.
3. Hitung persentase terhadap 1.826 baris, bulatkan 2 desimal.
4. Cetak rentang tanggal dan jumlah baris.
5. Tampilkan tabel missing harian dan bulanan dalam orientasi transposisi.

**Detail kode:**

```python
missing_daily = daily.isna().sum().to_frame("missing_days")
```

- `daily.isna()` menghasilkan DataFrame boolean dengan bentuk sama.
- `.sum()` menjumlahkan `True` per kolom, menghasilkan Series berisi jumlah NaN.
- `.to_frame("missing_days")` mengubah Series menjadi DataFrame satu kolom dengan index nama kolom asli.

```python
missing_daily["missing_pct"] = (missing_daily["missing_days"] / len(daily) * 100).round(2)
```

- `len(daily)` adalah 1.826.
- Persentase dihitung terhadap seluruh baris, bukan terhadap baris non-NaN.
- `.round(2)` membulatkan persentase yang disimpan di kolom baru `missing_pct`. Jumlah `missing_days` dan pengamatan dalam `daily` tidak berubah.

```python
print(f"daily: {len(daily)} hari, {daily.index.min().date()} -> {daily.index.max().date()}")
print(f"monthly: {len(monthly)} bulan, {monthly.index.min()} -> {monthly.index.max()}")
```

- `.date()` mengubah `Timestamp` menjadi `date` agar print lebih ringkas.
- `monthly.index.min()` adalah `Period`, sehingga print menampilkan `2019-01`.

```python
display(missing_daily.T)
display(monthly.isna().sum().to_frame("missing_months").T)
```

- `.T` menempatkan nama variabel sebagai kolom tampilan; `missing_days` dan `missing_pct` menjadi dua baris sehingga jumlah dan persentase tiap variabel bisa dibaca dari atas ke bawah.
- `monthly.isna().sum()` menghitung NaN per kolom bulanan. Hasilnya 0 untuk semua kolom.

**Hasil eksekusi:**

| Kolom | Missing harian | Persentase |
|---|---:|---:|
| `wind_speed_50m` | 0 | 0.00 |
| `wind_dir_deg` | 0 | 0.00 |
| `wind_dir_sin` | 0 | 0.00 |
| `wind_dir_cos` | 0 | 0.00 |
| `temperature_50m` | 19 | 1.04 |
| `relative_humidity` | 2 | 0.11 |
| `pressure` | 0 | 0.00 |
| `precipitation` | 0 | 0.00 |
| `n_valid_minutes` | 0 | 0.00 |
| `completeness` | 0 | 0.00 |

Bulanan: semua kolom 0 missing.

**Interpretasi:**

- Target `wind_speed_50m` tidak memiliki missing value harian. Ini penting karena target tidak boleh diimputasi.
- `temperature_50m` memiliki 19 hari NaN, `relative_humidity` 2 hari NaN. Keduanya akan ditangani di Sel 28 dengan `ffill(limit=2)`. Gap yang lebih panjang dari 2 hari tetap NaN dan barisnya dibuang.
- Tidak ada nilai kosong di tabel bulanan pada snapshot ini. Hari yang gagal ambang suhu 75% tidak otomatis membuat satu bulan gagal; untuk mean bulanan yang dihitung adalah proporsi menit suhu valid sepanjang bulan.
- `pressure` dan `precipitation` tidak missing di level harian. Namun, presipitasi bisa bernilai 0 dalam jumlah besar, yang bukan missing.

**Catatan:**

- `isna().sum()` menghitung NaN, bukan nilai sentinel yang lolos. Sentinel sudah diubah menjadi NaN oleh `parse_midc`.
- `n_valid_minutes` menghitung menit dengan **kecepatan angin valid**, bukan semua baris ataupun semua sensor. `completeness` membagi hitungan itu dengan 1.440. Nilai ini tidak memberi tahu berapa menit suhu valid.
- Tabel di atas menggambarkan `daily` sebelum pengisian. Jika Sel 6 diulang sesudah Sel 28, jumlah suhu kosong bukan lagi 19. Baca ulang CSV di Sel 5 untuk memeriksa data sebelum imputasi.

<a id="sel-1cb74d34"></a>

## Sel 7: `1cb74d34` - Definisi coverage

**Tipe:** markdown.

**Isi:** "Coverage per bulan: `valid_wind_speed / expected_minutes` dari `data_quality.csv`."

**Fungsi:** menjelaskan metrik yang akan dihitung di Sel 8. Coverage berbeda dari completeness harian: pembilangnya adalah jumlah menit wind speed valid di seluruh bulan, penyebutnya adalah jumlah menit yang seharusnya ada di bulan itu.

<a id="sel-4f11145e"></a>

## Sel 8: `4f11145e` - Coverage bulan terburuk dan duplikat sumber

**Tipe:** code. **Execution count:** 4.

**Tujuan:** menghitung coverage wind speed per bulan, menampilkan lima bulan terburuk, dan menghitung berapa bulan yang memiliki menit duplikat di sumber.

**Dependensi:** Sel 5 (`quality`).

**Input:** `quality`.

**Output:**

- `coverage`: salinan `quality` dengan kolom baru `valid_fraction`.
- Tampilan lima baris dengan `valid_fraction` terkecil.
- Print jumlah bulan dengan `n_duplicate_minutes > 0`.

**Alur:**

1. `quality.assign(...)` membuat DataFrame baru dengan kolom `valid_fraction`.
2. `nsmallest(5, "valid_fraction")` mengambil lima baris dengan nilai terkecil.
3. Pilih kolom yang relevan untuk ditampilkan.
4. Hitung jumlah bulan dengan duplikat.
5. Print hasil.

**Detail kode:**

```python
coverage = quality.assign(valid_fraction=quality["valid_wind_speed"] / quality["expected_minutes"])
```

- `assign` mengembalikan DataFrame baru. `quality` asli tidak berubah.
- `valid_wind_speed` adalah jumlah menit dengan wind speed valid setelah sentinel dan physical bounds.
- `expected_minutes` adalah jumlah hari dalam bulan dikali 1.440.
- `valid_fraction` berada di rentang 0 sampai 1. Nilai 1 berarti semua menit valid.

```python
display(coverage.nsmallest(5, "valid_fraction")[["year", "month", "n_rows", "n_duplicate_minutes", "valid_fraction"]])
```

- `nsmallest(5, ...)` mengurutkan naik dan mengambil lima teratas dari urutan itu.
- Kolom `n_rows` adalah jumlah baris setelah duplikat sumber dibuang.
- Kolom `n_duplicate_minutes` adalah jumlah menit duplikat di sumber, bukan jumlah duplikat setelah parsing.
- `valid_fraction` menunjukkan proporsi menit valid.

```python
print("bulan dengan menit duplikat di sumber:", int((coverage["n_duplicate_minutes"] > 0).sum()))
```

- `(coverage["n_duplicate_minutes"] > 0)` menghasilkan boolean Series.
- `.sum()` menghitung `True`.
- `int(...)` memastikan print menampilkan integer, bukan numpy integer.

**Hasil eksekusi:**

| year | month | n_rows | n_duplicate_minutes | valid_fraction |
|---:|---:|---:|---:|---:|
| 2019 | 8 | 44.580 | 60 | 0.998656 |
| 2021 | 5 | 44.625 | 0 | 0.999664 |
| 2021 | 7 | 44.640 | 0 | 0.999754 |
| 2023 | 3 | 44.631 | 0 | 0.999798 |
| 2019 | 1 | 44.640 | 0 | 1.000000 |

Print: `bulan dengan menit duplikat di sumber: 2`.

Bulan kedua yang memiliki duplikat adalah Mei 2023. [data_quality.csv](../../data/processed/data_quality.csv) mencatat 13 baris duplikat, tetapi sesudah deduplikasi tetap ada 44.640 menit unik dari 44.640 yang diharapkan. Tidak ada menit yang hilang pada bulan itu; pengulangan hanya menambah baris mentah. Banyak bulan memiliki `valid_fraction` = 1.0. Untuk tempat kelima yang seri, `nsmallest` mengambil yang muncul lebih dahulu (Januari 2019), bukan Mei 2023.

**Interpretasi:**

- Agustus 2019 berbeda: ekspor mengulang 60 menit dan tidak memuat 60 menit lain. Membuang pengulangan tidak menghapus menit unik; hasilnya memang hanya 44.580 menit berbeda dari 44.640 yang diharapkan. Coverage wind speed 0,998656 adalah yang terendah.
- 2021-05 kehilangan 15 menit, tanpa duplikat.
- 2021-07 memiliki semua baris, tetapi 11 nilai wind speed tidak valid setelah sentinel/bounds. Karena itu `valid_fraction` 0,999754, bukan 1.0.
- 2023-03 kehilangan 9 baris.
- Seluruh bulan melampaui 75% untuk **wind speed**. Sel ini tidak menguji coverage suhu, RH, atau sensor lain. Sel 6 menunjukkan bahwa seluruh variabel modeling memiliki agregat bulanan pada dataset ini.

**Catatan:**

- `n_rows` dan `valid_wind_speed` bisa berbeda. `n_rows` menghitung baris yang ada; `valid_wind_speed` menghitung nilai yang tidak NaN. Bulan dengan semua baris ada tetapi beberapa nilai sentinel akan memiliki `n_rows == expected_minutes` dan `valid_wind_speed < expected_minutes`.
- `n_duplicate_minutes` dihitung dari raw CSV sebelum parsing. Jika ada duplikat yang tidak terdeteksi karena kombinasi `Year`, `DOY`, `MST` berbeda, duplikat itu tidak masuk hitungan.
- Duplikat di sumber ditangani di `scripts/download_data.py` fungsi `load_month`: `raw.duplicated(subset=["Year", "DOY", "MST"], keep="first")`. Baris duplikat dibuang, lalu `parse_midc` memastikan tidak ada timestamp duplikat setelah parsing.
- Coverage bulanan di sel ini adalah pemeriksaan kualitas, bukan fitur model. Jangan memasukkan `valid_fraction` ke fitur karena itu informasi masa depan relatif terhadap hari t.
- `nsmallest` berbeda dari `sort_values().head()`. Hasilnya sama untuk kasus ini, tetapi `nsmallest` lebih eksplisit untuk "nilai terkecil".
