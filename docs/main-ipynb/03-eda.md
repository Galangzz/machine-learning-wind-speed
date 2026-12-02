# Bab 3: Exploratory Data Analysis

Bab ini mencakup Sel 9 sampai Sel 14. Semua sel di bab ini bersifat deskriptif. Tidak ada model yang di-fit dan tidak ada data yang diubah. Tujuannya adalah memahami bentuk target, pola musiman, dan hubungan linear awal sebelum masuk ke pemodelan.

<a id="sel-acd7de44"></a>

## Sel 9: `acd7de44` - Heading EDA

**Tipe:** markdown.

**Isi:** heading `## 3. Exploratory Data Analysis`.

**Fungsi:** membuka eksplorasi seri harian dari Sel 5, sebelum pengisian gap maupun pembentukan target t+1. Grafik dan korelasi bab ini menggambarkan data 2019 sampai 2023, bukan skor ramalan pada tahun uji.

<a id="sel-64dc6ba5"></a>

## Sel 10: `64dc6ba5` - Time series wind speed harian

**Tipe:** code. **Execution count:** 5.

**Tujuan:** melihat pola wind speed harian sepanjang 2019-2023, termasuk variabilitas jangka pendek, musiman, dan kemungkinan gap besar.

**Dependensi:** Sel 5 (`daily`), Sel 3 (`plt`, `FIG_DIR`).

**Input:** `daily["wind_speed_50m"]`, Series dengan `DatetimeIndex`.

**Output:**

- Figure `fig_daily_wind_speed.png`.
- Tampilan plot di notebook.

**Alur:**

1. Buat figure dan axis dengan ukuran 12 x 4 inci.
2. Plot Series wind speed harian.
3. Atur judul dan label sumbu.
4. Simpan figure ke `results/figures/` dengan resolusi 150 dpi dan bounding box tight.
5. Tampilkan plot.

**Detail kode:**

```python
fig, ax = plt.subplots(figsize=(12, 4))
daily["wind_speed_50m"].plot(ax=ax, linewidth=0.8, color="tab:blue")
```

- `figsize=(12, 4)` memberi rasio lebar terhadap tinggi 3:1, cocok untuk time series lima tahun.
- `Series.plot(ax=ax)` memakai index datetime sebagai sumbu x. Tidak perlu `plt.plot(daily.index, daily["wind_speed_50m"])`.
- `linewidth=0.8`: 1.826 titik harian. Garis tipis mengurangi tumpang tindih.
- `color="tab:blue"`: warna default matplotlib yang mudah dibedakan.

```python
ax.set_title("Rata-rata harian wind speed @ 50 m, NWTC M2 (2019–2023)")
ax.set_xlabel("tanggal")
ax.set_ylabel("m/s")
```

- Judul menyebut lokasi, ketinggian, dan periode.
- Label sumbu x adalah tanggal, sumbu y adalah meter per detik.

```python
fig.savefig(FIG_DIR / "fig_daily_wind_speed.png", dpi=150, bbox_inches="tight")
plt.show()
```

- `dpi=150` cukup untuk laporan dan presentasi, tidak terlalu besar untuk repo.
- `bbox_inches="tight"` memotong margin kosong.
- `plt.show()` menampilkan plot di notebook. `savefig` harus dipanggil sebelum `show` agar figure belum ditutup.

**Hasil eksekusi:** figure time series harian. Secara visual terlihat variabilitas hari ke hari yang besar, gelombang musiman, dan tidak ada gap panjang yang mencolok. Nilai ekstrem rendah dan tinggi muncul di beberapa periode.

**Interpretasi:**

- Puncak dan periode tenang tampak pada deret harian. Sel 13 merangkum pola menurut bulan kalender; grafik visual ini bukan uji formal stasioneritas.
- Saat dua hari berturut-turut berbeda jauh, persistence meleset karena memprediksi nilai kemarin. Grafik tidak menentukan apakah ia sulit dikalahkan; Sel 36 dan 54 membandingkan RMSE pada tanggal uji yang sama.
- Plot ini tidak menunjukkan missing value secara eksplisit. Garis akan terputus jika ada NaN. Karena target tidak memiliki NaN, garis relatif kontinu.
- Jangan membaca plot ini sebagai bukti kausalitas atau tren jangka panjang. Lima tahun terlalu pendek untuk klaim tren iklim.

**Catatan:**

- Figure disimpan ke `results/figures/`. Folder dibuat di Sel 3.
- Di luar Jupyter, tampilan `plt.show()` bergantung pada backend Matplotlib. File gambar tetap dihasilkan oleh `fig.savefig(...)`.
- Plot memakai rata-rata harian dari data 1 menit, bukan nilai instan. Nilai harian sudah melalui ambang completeness 75%.

<a id="sel-a86a75ed"></a>

## Sel 11: `a86a75ed` - Rata-rata bulanan dari daily

**Tipe:** code. **Execution count:** 6.

**Tujuan:** memperlihatkan siklus musiman dengan menghitung rata-rata bulanan dari Series harian.

**Dependensi:** Sel 5 (`daily`), Sel 3 (`plt`, `FIG_DIR`).

**Input:** `daily["wind_speed_50m"]`.

**Output:**

- Figure `fig_monthly_wind_speed.png`.
- Tampilan plot.

**Alur:**

1. Buat figure 12 x 4.
2. `resample("MS").mean()` untuk rata-rata per bulan.
3. Plot dengan marker bulat dan warna oranye.
4. Atur judul dan label.
5. Simpan dan tampilkan.

**Detail kode:**

```python
daily["wind_speed_50m"].resample("MS").mean().plot(ax=ax, marker="o", color="tab:orange")
```

- `resample("MS")` berarti month start. Setiap bulan diwakili timestamp awal bulan.
- `.mean()` menghitung rata-rata dari nilai harian di bulan itu, bukan dari data 1 menit.
- `marker="o"` menandai setiap bulan. Dengan 60 bulan, marker membantu melihat titik data.
- `color="tab:orange"` membedakan dari plot harian.

**Hasil eksekusi:** figure rata-rata bulanan. Pola musiman terlihat: bulan-bulan awal dan akhir tahun cenderung lebih berangin, pertengahan tahun lebih tenang.

**Interpretasi:**

- Plot ini adalah rata-rata dari rata-rata harian. Secara matematis, ini sama dengan rata-rata semua hari, tetapi bukan rata-rata semua menit jika jumlah menit valid per hari berbeda. Karena setiap hari memiliki bobot yang sama, hari dengan completeness rendah tetap diberi bobot sama dengan hari lengkap. `monthly.csv` memakai bobot menit, sehingga nilainya bisa sedikit berbeda.
- Untuk sanity check dan task decomposition, sumber bulanan yang benar adalah `monthly.csv`, bukan hasil `resample` ini. Plot ini hanya untuk eksplorasi.
- Pola musiman mendukung penambahan fitur `doy_sin` dan `doy_cos` di model t+1.

**Catatan:**

- `"MS"` adalah frekuensi awal bulan pada `DatetimeIndex`; padanan akhir bulan untuk `resample` di pandas versi proyek adalah `"ME"`. Ini berbeda dari `"M"` yang dipakai Sel 5 untuk **periode** bulanan pada `PeriodIndex`.
- Jika ada bulan tanpa data, `resample` akan menghasilkan NaN dan garis terputus. Setelah reindex di downloader, semua bulan ada.
- Jangan memakai plot ini untuk mengklaim nilai bulanan yang sama dengan `monthly.csv`. Sumber agregasinya berbeda.

<a id="sel-8401f0b6"></a>

## Sel 12: `8401f0b6` - Distribusi target dan statistik deskriptif

**Tipe:** code. **Execution count:** 7.

**Tujuan:** melihat bentuk distribusi wind speed harian dan mendapatkan statistik ringkas.

**Dependensi:** Sel 5 (`daily`), Sel 3 (`sns`, `plt`, `FIG_DIR`).

**Input:** `daily["wind_speed_50m"]`.

**Output:**

- Figure `fig_target_distribution.png`.
- Tampilan plot histogram dengan KDE.
- Output `describe()`: count, mean, std, min, 25%, 50%, 75%, max.

**Alur:**

1. Buat figure 8 x 4.
2. `sns.histplot` dengan `dropna()`, 40 bin, KDE, warna hijau.
3. Atur judul dan label.
4. Simpan dan tampilkan.
5. Panggil `describe()` sebagai ekspresi terakhir sel.

**Detail kode:**

```python
sns.histplot(daily["wind_speed_50m"].dropna(), bins=40, kde=True, ax=ax, color="tab:green")
```

- `.dropna()` defensif. Target tidak memiliki NaN, tetapi jika suatu saat ada, plot tetap berjalan.
- `bins=40` memberi resolusi cukup untuk melihat bentuk distribusi tanpa terlalu noisy.
- `kde=True` menambahkan kurva kerapatan. KDE adalah estimasi, bukan histogram yang dihaluskan secara langsung.
- `ax=ax` memastikan plot masuk ke axis yang dibuat.

```python
ax.set_title("Distribusi wind speed harian @ 50 m")
ax.set_xlabel("m/s")
```

- Tidak ada label sumbu y eksplisit; default seaborn adalah count.

```python
daily["wind_speed_50m"].describe()
```

- `describe()` mengembalikan Series statistik. Karena ini ekspresi terakhir, Jupyter menampilkannya sebagai output.

**Hasil eksekusi:**

| Statistik | Nilai |
|---|---:|
| count | 1.826 |
| mean | 4.396697 |
| std | 2.141774 |
| min | 0.189000 |
| 25% | 3.044868 |
| 50% | 3.821707 |
| 75% | 5.116961 |
| max | 16.510985 |

**Interpretasi:**

- Distribusi miring ke kanan. Mean 4.40 lebih besar dari median 3.82. Ada ekor nilai tinggi sampai 16.51 m/s.
- Standar deviasi 2.14 m/s besar relatif terhadap mean. Variabilitas harian tinggi.
- Nilai minimum 0.189 m/s sangat rendah, tetapi masih di atas 0. Ini bisa berupa hari tenang, bukan sentinel.
- Ekor kanan menandai beberapa hari berangin kencang. Bila prediksi meleset jauh pada hari seperti itu, RMSE memberi penalti lebih besar daripada MAE karena menguadratkan error, terlepas dari bentuk distribusi target.
- Analisis error per level di Sel 61 memakai pemotongan kuantil, bukan ambang absolut, karena distribusinya miring.

**Catatan:**

- `describe()` menggunakan `ddof=1` untuk standar deviasi.
- KDE bisa memberikan massa probabilitas di bawah 0 secara visual, meskipun wind speed tidak negatif. Itu artefak estimasi, bukan data.
- `bins=40` adalah pilihan tampilan. Jumlah bin yang berbeda bisa mengubah bentuk histogram, tetapi tidak mengubah statistik.

<a id="sel-7a37278e"></a>

## Sel 13: `7a37278e` - Klimatologi per bulan kalender

**Tipe:** code. **Execution count:** 8.

**Tujuan:** menghitung rata-rata, standar deviasi, dan jumlah hari per bulan kalender, lalu memplot rata-rata dengan error bar satu standar deviasi.

**Dependensi:** Sel 5 (`daily`), Sel 3 (`plt`, `FIG_DIR`).

**Input:** `daily["wind_speed_50m"]`, `daily.index.month`.

**Output:**

- `climatology`: DataFrame 12 baris, kolom `mean`, `std`, `count`, index bulan 1-12.
- Figure `fig_monthly_climatology.png`.
- Tampilan tabel `climatology.round(3)`.

**Alur:**

1. Group by bulan kalender.
2. Agregasi mean, std, count.
3. Buat bar chart dengan `yerr=std` dan `capsize=3`.
4. Atur ticks 1-12 dan label.
5. Simpan dan tampilkan.
6. Tampilkan tabel.

**Detail kode:**

```python
climatology = daily.groupby(daily.index.month)["wind_speed_50m"].agg(["mean", "std", "count"])
```

- `daily.index.month` menghasilkan integer 1-12 untuk setiap tanggal, sehingga pengelompokan menggabungkan bulan yang sama dari tahun berbeda.
- `["wind_speed_50m"]` memilih kolom target sebelum agregasi.
- `agg(["mean", "std", "count"])` menghasilkan tiga kolom.
- `count` adalah jumlah hari non-NaN. Januari memiliki 155 hari (31 x 5), Februari 141 hari (28 x 4 + 29 dari 2020), bulan 30 hari memiliki 150, bulan 31 hari memiliki 155.

```python
ax.bar(climatology.index, climatology["mean"], yerr=climatology["std"], capsize=3, color="tab:purple")
```

- `yerr=climatology["std"]` memakai satu standar deviasi, bukan standard error. Ini menunjukkan variabilitas antarhari, bukan ketidakpastian mean.
- `capsize=3` memberi ujung horizontal pada error bar.
- Bar menunjukkan mean; error bar menunjukkan sebaran.

```python
ax.set_xticks(range(1, 13))
```

- Memastikan semua bulan 1-12 muncul, termasuk jika ada bulan tanpa data. Di sini semua ada.

**Hasil eksekusi:**

| Bulan | Mean | Std | Count |
|---:|---:|---:|---:|
| 1 | 5.047 | 2.979 | 155 |
| 2 | 5.098 | 2.806 | 141 |
| 3 | 4.203 | 2.180 | 155 |
| 4 | 4.575 | 2.106 | 150 |
| 5 | 3.855 | 1.210 | 155 |
| 6 | 4.074 | 1.140 | 150 |
| 7 | 3.992 | 0.835 | 155 |
| 8 | 3.883 | 1.115 | 155 |
| 9 | 3.863 | 1.307 | 150 |
| 10 | 4.209 | 2.100 | 155 |
| 11 | 4.559 | 2.428 | 150 |
| 12 | 5.450 | 3.104 | 155 |

**Interpretasi:**

- **Rata-rata:** Desember tertinggi (5.450 m/s), diikuti Februari (5.098) dan Januari (5.047). Mei terendah (3.855 m/s).
- **Sebaran antarhari:** Desember memiliki standar deviasi terbesar (3.104 m/s); Juli yang terkecil (0.835 m/s). Jadi Juli paling konsisten, tetapi bukan bulan dengan rata-rata terendah.
- Bandingkan dengan Sel 59: pada **uji 2023**, RMSE terbesar terjadi di DJF dan terkecil di JJA. Klimatologi memakai lima tahun, sehingga kesesuaian pola itu memberi konteks, bukan bukti penyebab error model.
- Error bar satu standar deviasi lebar di musim dingin. Jangan menafsirkan error bar sebagai confidence interval mean.
- `count` berbeda antar bulan karena jumlah hari. Februari 141 karena 2020 kabisat.

**Catatan:**

- `groupby(daily.index.month)` mengabaikan tahun. Ini klimatologi 5 tahun, bukan rata-rata per tahun.
- `std` adalah standar deviasi sampel antarhari, bukan standar error.
- Bar chart dengan error bar satu standar deviasi bisa terlihat tumpang tindih. Itu bukan masalah; tujuannya menunjukkan variabilitas, bukan uji signifikansi.
- Jika ada hari NaN di target, `count` akan lebih kecil. Target tidak memiliki NaN.

<a id="sel-458b4a8b"></a>

## Sel 14: `458b4a8b` - Matriks korelasi Pearson

**Tipe:** code. **Execution count:** 9.

**Tujuan:** melihat korelasi linear antar fitur harian dan target, lalu mengurutkan korelasi terhadap target.

**Dependensi:** Sel 5 (`daily`), Sel 3 (`sns`, `plt`, `FIG_DIR`).

**Input:** `daily[CORR_COLS]`.

**Output:**

- `corr`: matriks korelasi 7 x 7.
- Figure `fig_correlation.png`.
- Tampilan heatmap.
- Tabel korelasi terhadap `wind_speed_50m`, diurutkan menurun.

**Alur:**

1. Definisikan `CORR_COLS`.
2. Hitung matriks korelasi Pearson.
3. Plot heatmap dengan anotasi dan colormap diverging.
4. Simpan dan tampilkan.
5. Ambil kolom target, urutkan, ubah ke DataFrame, bulatkan 3.

**Detail kode:**

```python
CORR_COLS = [
    "wind_speed_50m", "wind_dir_sin", "wind_dir_cos", "temperature_50m",
    "relative_humidity", "pressure", "precipitation",
]
corr = daily[CORR_COLS].corr()
```

- `CORR_COLS` memilih target dan enam fitur. `wind_dir_deg` tidak dimasukkan karena sin/cos sudah mewakili arah; memasukkan ketiganya akan redundan.
- `.corr()` default Pearson. Setiap pasangan menggunakan observasi yang lengkap untuk pasangan itu (pairwise complete). Karena temperature dan RH memiliki NaN, jumlah observasi tiap sel bisa sedikit berbeda.
- Matriks simetris, diagonal 1.

```python
sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm", center=0, ax=ax)
```

- `annot=True` menampilkan nilai korelasi di setiap sel.
- `fmt=".2f"` dua desimal.
- `cmap="coolwarm"` diverging: biru untuk negatif, merah untuk positif.
- `center=0` memastikan warna netral di sekitar nol, sehingga tanda korelasi mudah dibaca.

```python
corr["wind_speed_50m"].sort_values(ascending=False).to_frame("pearson_r").round(3)
```

- Mengambil kolom target dari matriks.
- `sort_values(ascending=False)` mengurutkan dari korelasi positif terbesar ke negatif.
- `to_frame("pearson_r")` memberi nama kolom.
- `.round(3)` membulatkan tampilan.

**Hasil eksekusi:**

| Fitur | Pearson r |
|---|---:|
| `wind_speed_50m` | 1.000 |
| `temperature_50m` | -0.018 |
| `precipitation` | -0.065 |
| `wind_dir_cos` | -0.122 |
| `pressure` | -0.306 |
| `relative_humidity` | -0.381 |
| `wind_dir_sin` | -0.436 |

**Interpretasi:**

- Di antara fitur yang dihitung, `wind_dir_sin` memiliki korelasi paling besar secara absolut dengan kecepatan angin **hari yang sama** (`r = -0.436`). Dengan konvensi 0° = utara dan 90° = timur, sinus membedakan komponen timur dan barat; selatan (180°) justru memiliki sinus nol. Tanda korelasi dengan sinus saja tidak menunjuk satu arah asal angin.
- `relative_humidity` (`r = -0.381`) dan `pressure` (`r = -0.306`) sama-sama berkorelasi negatif dengan kecepatan angin. Secara terpisah, kelembapan lebih tinggi maupun tekanan lebih tinggi cenderung berpasangan dengan angin lebih lambat pada hari yang sama. Ini hubungan dua variabel, bukan efek setelah mengendalikan variabel lain.
- `temperature_50m` (`r = -0.018`) dan `precipitation` (`r = -0.065`) menunjukkan hubungan linear yang lemah pada sampel ini. Angka tersebut tidak menyingkirkan hubungan non-linear atau musiman.
- Korelasi hanya mengukur hubungan linear. Model non-linear seperti RF dan SVR bisa memanfaatkan hubungan yang tidak tertangkap di sini.

**Catatan:**

- Pearson mengasumsikan hubungan linear dan sensitif terhadap outlier. Untuk distribusi miring dan data sirkular, korelasi ini hanya eksplorasi awal.
- Sin dan cos berasal dari satu sudut; keterkaitan geometris itu tidak mensyaratkan korelasi Pearson tinggi. Satu komponen saja tidak cukup untuk merekonstruksi arah.
- Pairwise complete observations berarti setiap sel matriks bisa dihitung dari jumlah baris berbeda. Perbedaan kecil karena hanya 19 hari suhu dan 2 hari RH yang missing.
- Heatmap menampilkan 7 x 7 sel. Angka diagonal 1.00.
- Sel 14 tidak menggeser target ke besok. Gunakan metrik t+1 di Sel 54 untuk menilai kemampuan meramal dan Sel 57 untuk melihat seberapa besar RMSE model uji berubah saat satu fitur diacak.
