# Bab 5: t+1 Dataset and Linear Baseline

Bab ini mencakup Sel 24 sampai Sel 40. Ini adalah inti kontrak peramalan: bagaimana dataset supervised dibentuk, bagaimana leakage diaudit, bagaimana split kronologis dilakukan, dan bagaimana baseline persistence serta Linear Regression dievaluasi.

<a id="sel-1e2d0dae"></a>

## Sel 24: `1e2d0dae` - Definisi tugas t+1

**Tipe:** markdown.

**Isi:** heading `## 5. t+1 Dataset and Linear Baseline`, lalu definisi:
- Forecast diterbitkan akhir hari t (23:59) untuk target rata-rata wind speed hari t+1.
- Fitur meteorologi memakai nilai hari t dan lag sebelumnya, tidak pernah hari t+1.
- Target adalah `wind_speed_50m(t+1)`.
- Fitur kalender memakai day-of-year hari target (t+1), karena tanggal target sudah diketahui saat forecast terbit.
- Split kronologis berdasarkan `target_date`, tanpa shuffling.

**Fungsi:** menetapkan aturan main. Semua sel setelah ini harus konsisten dengan definisi tersebut. Jika ada fitur yang melanggar, hasilnya tidak sah sebagai peramalan t+1.

**Mengapa definisi ini penting:**

- Peramalan operasional tidak memiliki data meteorologi hari t+1 saat forecast diterbitkan. Memakai data t+1 akan menghasilkan performa semu.
- Tanggal target t+1 sudah diketahui, sehingga fitur kalender seperti day-of-year boleh memakai t+1. Ini bukan leakage karena kalender bukan variabel yang diprediksi.
- Split harus mengikuti tanggal target, bukan tanggal fitur. Baris dengan fitur 2021-12-31 dan target 2022-01-01 adalah forecast untuk 2022, jadi masuk validation.

<a id="sel-00262460"></a>

## Sel 25: `00262460` - Heading feature set

**Tipe:** markdown.

**Isi:** heading `### 5.1 Feature set (16 fitur)`.

**Fungsi:** memperkenalkan daftar nama kolom. Sel 26 menetapkan apa yang boleh masuk ke model; Sel 28 baru membuat kolom lag, kalender, dan targetnya.

<a id="sel-396d64c7"></a>

## Sel 26: `396d64c7` - Daftar 16 fitur

**Tipe:** code. **Execution count:** 13.

**Tujuan:** menetapkan 16 kolom masukan bagi empat model ML pada eksperimen utama. Persistence hanya memakai `wind_speed_lag0`; eksperimen pembanding lima fitur ada di Bab 8.

**Dependensi:** tidak ada.

**Input:** tidak ada.

**Output:** `FEATURES`, list 16 string. Ekspresi terakhir `len(FEATURES)` menampilkan 16.

**Alur:** susun nama kolom dalam urutan yang akan dipakai model, lalu tampilkan panjang daftar. Belum ada data yang dibaca atau digeser; Sel 28 memakai daftar ini untuk menentukan baris yang lengkap.

**Detail kode:**

```python
FEATURES = [
    "wind_speed_lag0", "wind_speed_lag1", "wind_speed_lag2", "wind_speed_lag3",
    "wind_speed_lag4", "wind_speed_lag5", "wind_speed_lag6", "wind_speed_lag7",
    "wind_dir_sin", "wind_dir_cos", "temperature_50m", "pressure",
    "relative_humidity", "precipitation", "doy_sin", "doy_cos",
]
len(FEATURES)
```

Arti setiap fitur:

| Fitur | Arti | Sumber informasi |
|---|---|---|
| `wind_speed_lag0` | Wind speed hari t | Harian, hari t |
| `wind_speed_lag1` | Wind speed hari t-1 | Harian, masa lalu |
| `wind_speed_lag2` | Wind speed hari t-2 | Harian, masa lalu |
| `wind_speed_lag3` | Wind speed hari t-3 | Harian, masa lalu |
| `wind_speed_lag4` | Wind speed hari t-4 | Harian, masa lalu |
| `wind_speed_lag5` | Wind speed hari t-5 | Harian, masa lalu |
| `wind_speed_lag6` | Wind speed hari t-6 | Harian, masa lalu |
| `wind_speed_lag7` | Wind speed hari t-7 | Harian, masa lalu |
| `wind_dir_sin` | Komponen sinus arah angin hari t | Harian, hari t |
| `wind_dir_cos` | Komponen kosinus arah angin hari t | Harian, hari t |
| `temperature_50m` | Suhu harian hari t | Harian, hari t |
| `pressure` | Tekanan harian hari t | Harian, hari t |
| `relative_humidity` | RH harian hari t | Harian, hari t |
| `precipitation` | Presipitasi harian hari t | Harian, hari t |
| `doy_sin` | Komponen sinus day-of-year target t+1 | Kalender target |
| `doy_cos` | Komponen kosinus day-of-year target t+1 | Kalender target |

**Mengapa 8 lag:**

- `lag0` memberi model nilai yang juga dipakai persistence. `lag1` sampai `lag7` memberi riwayat tujuh hari sebelumnya. Rentang ini memungkinkan model memakai riwayat seminggu; pemilihan lag 7 bukan bukti bahwa angin memiliki siklus mingguan.
- Sel 57 menilai bagaimana model terlatih memakai tiap lag. Sel 26 sendiri belum menguji apakah penambahan lag memperbaiki prediksi.

**Mengapa arah angin sin/cos:**

- Arah angin adalah data sirkular. Rata-rata linear 350° dan 10° menghasilkan 180°, yang salah.
- Sin dan cos memetakan arah ke dua komponen kontinu. 360° = 0°.
- Model linear dan SVR bisa memakai kedua komponen tanpa diskontinuitas di 0/360.
- Jangan memakai `wind_dir_sin` tanpa `wind_dir_cos`; keduanya bersama mendefinisikan arah.

**Mengapa `doy` target:**

- Musim target relevan untuk peramalan. Tanggal t+1 sudah diketahui, jadi aman.
- `doy_sin`/`doy_cos` memberi representasi kontinu dan periodik, menghindari diskontinuitas 31 Desember ke 1 Januari.
- `365.25` di Sel 28 adalah panjang tahun rata-rata, cukup untuk encoding musiman.

**Catatan:**

- `wind_speed_50m` tidak ada di `FEATURES`; hanya lag-nya. Target terpisah di kolom `target`.
- `wind_dir_deg` ikut tersalin ke `sup`, tetapi tidak dipakai model utama. Untuk pembanding lima fitur di Sel 67, fungsi dekomposisi mengambil sudut tersebut dari `monthly` atau `daily`, bukan dari `sup`.
- `n_valid_minutes` dan `completeness` tidak dipakai sebagai fitur. Keduanya metadata kualitas.
- Gunakan urutan `FEATURES` yang sama saat fit dan prediksi untuk semua estimator. Urutan ini juga memasangkan nama kolom dengan `coef_` LR dan `feature_importances_` RF di Sel 57.

<a id="sel-43dddc27"></a>

## Sel 27: `43dddc27` - Aturan forward fill dan pembentukan dataset

**Tipe:** markdown.

**Isi:** Gap fitur non-wind-speed diisi dengan nilai terakhir yang diketahui (`ffill`, maksimal 2 hari), sehingga fitur hari t hanya memakai informasi sampai akhir hari t. Interpolasi linear sengaja tidak dipakai karena menarik nilai dari hari t+1. Target dan `wind_speed_50m` tidak pernah diisi.

**Fungsi:** menjelaskan mengapa imputasi memakai forward fill, bukan interpolasi. Ini adalah aturan anti-leakage yang penting.

**Penjelasan tambahan:**

- `ffill(limit=2)` mengisi maksimal dua NaN berurutan. Jika gap lebih dari dua hari, sisa NaN tetap ada dan barisnya akan dibuang saat `dropna`.
- Interpolasi linear `limit_area="inside"` akan memakai nilai sebelum dan sesudah gap. Nilai sesudah gap adalah hari t+1 atau lebih, sehingga fitur hari t bisa memakai informasi masa depan.
- Forward fill hanya memakai nilai terakhir yang diketahui, yang berasal dari masa lalu.
- Target tidak diimputasi karena itu yang diprediksi. Wind speed juga tidak diimputasi karena menjadi dasar lag dan target.

<a id="sel-5f5952a6"></a>

## Sel 28: `5f5952a6` - Fill gap, lag, target, target_date, doy

**Tipe:** code. **Execution count:** 14.

**Tujuan:** mengisi gap fitur pendek, membentuk dataset supervised t+1, menambahkan fitur kalender, dan membuang baris yang tidak lengkap.

**Dependensi:** Sel 5 (`daily`), Sel 26 (`FEATURES`), Sel 3 (`fill_feature_gaps`, `pd`, `np`).

**Input:** `daily`.

**Output:**

- `daily`: nama yang sama kini menunjuk salinan dengan sebagian gap terisi. File `daily.csv` tidak berubah.
- `sup`: DataFrame supervised 1.808 baris.
- Tampilan tabel missing before/after.
- Print jumlah baris supervised.

**Alur:**

1. Definisikan kolom yang diisi gap.
2. Hitung missing sebelum.
3. Panggil `fill_feature_gaps` dengan limit 2.
4. Hitung missing sesudah.
5. Tampilkan perbandingan.
6. Buat `sup` dari `daily` yang sudah diurutkan.
7. Buat lag 0-7.
8. Buat target t+1.
9. Buat `target_date`.
10. Buat `doy_sin`/`doy_cos` dari target date.
11. Drop baris dengan fitur atau target yang masih NaN.
12. Print jumlah baris.

**Detail kode:**

### Kolom yang diisi

```python
GAP_FILL_COLS = [
    "wind_dir_sin", "wind_dir_cos", "temperature_50m",
    "relative_humidity", "pressure", "precipitation",
]
```

- Enam fitur non-wind-speed.
- `wind_speed_50m` tidak termasuk. Target dan lag tidak boleh diimputasi.
- `wind_dir_deg` tidak termasuk karena tidak dipakai sebagai fitur utama. Jika diimputasi, sin/cos harus konsisten; lebih baik tidak dipakai.
- `n_valid_minutes` dan `completeness` tidak termasuk.

### Sebelum dan sesudah

```python
missing_before = daily[GAP_FILL_COLS].isna().sum()
daily = fill_feature_gaps(daily, GAP_FILL_COLS, limit=2)
missing_after = daily[GAP_FILL_COLS].isna().sum()
display(pd.DataFrame({"before": missing_before, "after": missing_after}))
```

- `missing_before`: Series jumlah NaN per kolom.
- `fill_feature_gaps` menyalin DataFrame, lalu `ffill(limit=2)` pada kolom yang dipilih. `daily` kemudian diikat ke DataFrame baru. DataFrame lama tidak dipakai lagi.
- `missing_after`: jumlah NaN yang tersisa.
- `pd.DataFrame({"before": ..., "after": ...})` menyatukan dua Series berdasarkan index nama kolom.
- Output:

| Kolom | Before | After |
|---|---:|---:|
| `wind_dir_sin` | 0 | 0 |
| `wind_dir_cos` | 0 | 0 |
| `temperature_50m` | 19 | 10 |
| `relative_humidity` | 2 | 0 |
| `pressure` | 0 | 0 |
| `precipitation` | 0 | 0 |

- RH dua hari terisi karena gap-nya pendek.
- Suhu 19 hari menjadi 10. Sembilan hari terisi, sepuluh hari tersisa karena gap lebih dari dua hari. Sepuluh hari itu akan dibuang di `dropna`.

### Membentuk `sup`

```python
sup = daily.sort_index().copy()
```

- `sort_index()` defensif; `daily` sudah urut, tetapi `shift` sangat bergantung pada urutan.
- `.copy()` mencegah perubahan pada `sup` memengaruhi `daily`.
- Index `sup` tetap tanggal fitur t.

```python
for lag in range(8):
    sup[f"wind_speed_lag{lag}"] = sup["wind_speed_50m"].shift(lag)
```

- `shift(0)`: nilai hari t.
- `shift(1)`: nilai hari t-1.
- ...
- `shift(7)`: nilai hari t-7.
- Pada tujuh baris pertama, setidaknya satu lag belum tersedia. Pada data ini `lag0` lengkap.
- Tanpa argumen `freq`, `shift(7)` menggeser **nilai** tujuh posisi dan mempertahankan indeks. Karena `daily` masih memuat satu baris per tanggal (termasuk hari dengan fitur kosong), baris 2019-01-08 mengambil nilai 2019-01-01. Jika tanggal dibuang sebelum `shift`, tujuh baris belum tentu berarti tujuh hari.

```python
sup["target"] = sup["wind_speed_50m"].shift(-1)
sup["target_date"] = sup.index + pd.Timedelta(days=1)
```

- `shift(-1)`: nilai hari berikutnya. Baris terakhir memiliki target NaN.
- `target_date`: tanggal target, selalu satu hari setelah index.
- `pd.Timedelta(days=1)` ditambahkan ke seluruh `DatetimeIndex` secara vektor.

```python
doy = sup["target_date"].dt.day_of_year
sup["doy_sin"] = np.sin(2 * np.pi * doy / 365.25)
sup["doy_cos"] = np.cos(2 * np.pi * doy / 365.25)
```

- `day_of_year` menghasilkan 1-366.
- `2 * pi * doy / 365.25` memetakan hari ke radian.
- `sin` dan `cos` memberi encoding periodik. Hari ke-1 dan ke-366 hampir sama arahnya.
- `365.25` memperhitungkan tahun kabisat. Tidak ada masalah jika doy 366; encoding tetap kontinu.

```python
sup = sup.dropna(subset=FEATURES + ["target"]).copy()
print("supervised rows after drop:", len(sup), "of", len(daily))
```

- `dropna(subset=...)` hanya memeriksa 16 fitur dan target.
- Baris dengan NaN di kolom lain (misalnya `wind_dir_deg` atau `completeness`) tidak dibuang.
- Output: 1.808 dari 1.826.
- Aritmetika: 1.826 - 7 (lag pertama) - 1 (target terakhir) - 10 (suhu gap >2 hari) = 1.808. Tiga kelompok ini tidak tumpang tindih.
- `sup` memiliki 22 kolom: 10 kolom daily, 8 lag, `target`, `target_date`, `doy_sin`, `doy_cos`.
- `sup.index` adalah tanggal fitur t. `sup["target_date"]` adalah tanggal target t+1.

**Hasil eksekusi:**

- Tabel before/after seperti di atas.
- `supervised rows after drop: 1808 of 1826`.

**Interpretasi:**

- Dataset supervised kehilangan 18 baris. Itu wajar: 7 hari pertama tidak punya lag lengkap, 1 hari terakhir tidak punya target, dan 10 hari dengan gap suhu panjang.
- `sup` siap dipakai untuk split kronologis. Baris pertama adalah 2019-01-08 dengan target 2019-01-09. Baris terakhir adalah 2023-12-30 dengan target 2023-12-31.
- Nama `wind_speed_50m` tidak masuk `FEATURES`, tetapi **nilainya hari t** tetap menjadi masukan model dengan nama `wind_speed_lag0`. Nilai hari t+1 hanya dipakai sebagai target.
- `target` dan `wind_speed_lag0` berbeda satu hari. Ini inti tugas t+1.

**Catatan:**

- **Jangan ulang Sel 28 pada `daily` yang sudah diisi.** Pada pembacaan baru dari CSV, 19 nilai suhu kosong. Setelah satu kali Sel 28: 10 masih kosong, `sup` berisi 1.808 baris. Jika langsung diulang: 4 masih kosong, `sup` menjadi 1.814 baris. Pengisian kedua memakai hasil pengisian pertama sebagai titik awal dan meneruskan nilai lama ke hari ketiga atau lebih. Tidak ada nilai masa depan yang masuk, tetapi batas dua hari sejak observasi asli terlanggar.
- Untuk mengulang pembentukan fitur, baca kembali `daily.csv` lewat Sel 5 sebelum menjalankan Sel 28 (daftar `FEATURES` dari Sel 26 harus tersedia). Untuk mereproduksi seluruh eksperimen, mulai dengan kernel baru dan jalankan notebook berurutan agar split, model, dan tabel memakai `sup` yang sama.
- `ffill(limit=2)` mengisi maksimal dua NaN berurutan per gap. Ia tidak melihat jarak waktu, tetapi karena data harian, limit 2 berarti 2 hari.
- `sup` masih memiliki `wind_dir_deg`. Jangan memasukkan kolom itu ke `FEATURES` tanpa encoding; ia sirkular.
- `dropna` membuang baris berdasarkan fitur dan target. Jika ada fitur baru dengan NaN, jumlah baris bisa berubah. Sel 30 mengaudit alignment, bukan jumlah baris.
- `doy_sin`/`doy_cos` menggambarkan musim pada tanggal yang **diramalkan**. Memakai tanggal fitur akan menggeser fase satu hari dari definisi itu; kedua tanggal sama-sama sudah diketahui saat prediksi dibuat.

<a id="sel-bfc03053"></a>

## Sel 29: `bfc03053` - Heading audit leakage

**Tipe:** markdown.

**Isi:** heading `### 5.3 Audit leakage`.

**Fungsi:** memisahkan pembuatan fitur dari pemeriksaan hasilnya. Sel 30 mencocokkan nilai dengan seri harian pada tanggal asal, bukan dengan prediksi model.

<a id="sel-6715be56"></a>

## Sel 30: `6715be56` - Empat assertion audit leakage

**Tipe:** code. **Execution count:** 15.

**Tujuan:** memverifikasi bahwa `target`, `target_date`, dan `lag0` selaras dengan `daily`, serta tidak ada nama fitur yang bertabrakan dengan target.

**Dependensi:** Sel 28 (`sup` dan `daily` setelah pengisian), Sel 26 (`FEATURES`), Sel 3 (`np`, `pd`).

**Input:** `sup`, `daily`.

**Output:** print "leakage audit passed..." jika semua assertion lolos.

**Alur:**

1. Cek `target_date` selalu index + 1 hari.
2. Cek `target` sama dengan wind speed di `daily` pada `target_date`.
3. Cek `lag0` sama dengan wind speed di `daily` pada index.
4. Cek `FEATURES` tidak memuat `target` atau `target_date`.
5. Print.

**Detail kode:**

```python
assert (sup["target_date"] == sup.index + pd.Timedelta(days=1)).all()
```

- Memastikan tanggal target tepat sehari setelah tanggal fitur. Assertion ini belum memeriksa isi `target`; pemeriksaan berikutnya yang menangkap nilai bergeser ke hari yang salah.
- `.all()` mengembalikan True jika semua elemen True.

```python
assert np.allclose(
    sup["target"].to_numpy(),
    daily.reindex(sup["target_date"])["wind_speed_50m"].to_numpy(),
)
```

- `daily.reindex(sup["target_date"])` mengambil baris `daily` pada tanggal target.
- `["wind_speed_50m"]` mengambil nilai target sebenarnya.
- `np.allclose` membandingkan array float dengan toleransi.
- Ini membuktikan `target` bukan hasil shift yang salah arah. Jika `target = shift(1)`, nilai akan berbeda dan assertion gagal.

```python
assert np.allclose(
    sup["wind_speed_lag0"].to_numpy(),
    daily.reindex(sup.index)["wind_speed_50m"].to_numpy(),
)
```

- Memastikan `lag0` adalah wind speed hari t, bukan t-1 atau t+1.
- `daily.reindex(sup.index)` mengambil nilai pada tanggal fitur.
- Ini juga memastikan `shift(0)` tidak menggeser data.

```python
assert set(FEATURES).isdisjoint({"target", "target_date"})
```

- Memastikan target tidak masuk daftar fitur.
- `isdisjoint` mengembalikan True jika tidak ada irisan.
- Ini pemeriksaan nama, bukan nilai. Ia tidak mendeteksi fitur yang secara tidak sengaja berisi target dengan nama lain. Karena itu audit ini perlu dibaca bersama kode pembentukan fitur.

```python
print("leakage audit passed: target = wind_speed(t+1), lag0 = wind_speed(t), tidak ada fitur hari t+1")
```

- Output sukses.

**Hasil eksekusi:**

```
leakage audit passed: target = wind_speed(t+1), lag0 = wind_speed(t), tidak ada fitur hari t+1
```

**Interpretasi:**

- Audit ini membuktikan tiga hal: alignment target, alignment lag0, dan pemisahan nama target dari fitur.
- Audit ini tidak membuktikan bahwa semua fitur causal. Misalnya, jika seseorang menambahkan `wind_speed_lag_minus1` (nilai t+1) ke `FEATURES`, assertion 4 tidak akan menangkapnya karena namanya bukan `target`. Karena itu jangan menambah fitur tanpa memeriksa arah shift.
- Audit ini juga tidak memeriksa `doy` memakai target date. Itu dicek secara manual di kode dan dokumentasi.
- Audit ini tidak memeriksa `fill_feature_gaps` hanya forward. Itu dicek di implementasi fungsi dan di Sel 27.

**Catatan:**

- `np.allclose` memakai toleransi default `rtol=1e-05`, `atol=1e-08`. Untuk data ini, cukup.
- `reindex` akan menghasilkan NaN jika ada target_date yang tidak ada di daily. `np.allclose` dengan NaN akan False, sehingga assertion gagal. Ini pengaman tambahan.
- Jika `daily` diubah setelah `sup` dibuat, audit bisa gagal. Itu benar: `sup` harus konsisten dengan `daily`.

<a id="sel-968b6872"></a>

## Sel 31: `968b6872` - Heading split kronologis

**Tipe:** markdown.

**Isi:** heading `### 5.4 Split kronologis berdasarkan tanggal target`.

**Fungsi:** menetapkan tanggal mana yang menentukan tahun evaluasi. Misalnya, prakiraan yang diterbitkan 31 Desember 2022 diuji terhadap kejadian 1 Januari 2023.

<a id="sel-cb7c72bc"></a>

## Sel 32: `cb7c72bc` - Split train/validation/test

**Tipe:** code. **Execution count:** 16.

**Tujuan:** membagi `sup` menjadi train 2019-2021, validation 2022, test 2023 berdasarkan `target_date`.

**Dependensi:** Sel 28 (`sup`), Sel 3 (`pd`).

**Input:** `sup`.

**Output:**

- `train`: 1.078 baris.
- `val`: 365 baris.
- `test`: 365 baris.
- Print rentang `target_date` tiap subset.

**Alur:**

1. Filter `target_date <= 2021-12-31`.
2. Filter `target_date` 2022.
3. Filter `target_date >= 2023-01-01`.
4. Assertion kelengkapan dan urutan.
5. Print.

**Detail kode:**

```python
train = sup[sup["target_date"] <= pd.Timestamp("2021-12-31")]
val = sup[(sup["target_date"] >= pd.Timestamp("2022-01-01")) & (sup["target_date"] <= pd.Timestamp("2022-12-31"))]
test = sup[sup["target_date"] >= pd.Timestamp("2023-01-01")]
```

- Filter memakai `target_date`, bukan index.
- `<=` dan `>=` inklusif. Tidak ada tanggal yang masuk dua subset karena batasnya bersambung.
- Train mencakup target sampai akhir 2021. Validation 2022. Test 2023.
- Baris dengan index 2021-12-31 dan target 2022-01-01 masuk validation. Baris dengan index 2022-12-31 dan target 2023-01-01 masuk test.
- Tidak ada shuffling. Urutan `sup` tetap kronologis.

```python
assert len(train) + len(val) + len(test) == len(sup)
assert train["target_date"].max() < val["target_date"].min()
assert val["target_date"].max() < test["target_date"].min()
```

- Assertion pertama memastikan tidak ada baris yang hilang atau dobel.
- Assertion kedua dan ketiga memastikan tidak ada tumpang tindih dan urutan kronologis.
- `<` bukan `<=`, karena batas antar split harus terpisah.

```python
for name, part in [("train", train), ("validation", val), ("test", test)]:
    print(f"{name}: {len(part)} baris | target_date {part['target_date'].min().date()} -> {part['target_date'].max().date()}")
```

- Print jumlah dan rentang.
- `.date()` meringkas Timestamp.

**Hasil eksekusi:**

```
train: 1078 baris | target_date 2019-01-09 -> 2021-12-31
validation: 365 baris | target_date 2022-01-01 -> 2022-12-31
test: 365 baris | target_date 2023-01-01 -> 2023-12-31
```

**Interpretasi:**

- Target latih pertama jatuh pada 9 Januari 2019: fitur 8 Januari adalah yang pertama memiliki `lag7`. Dari tanggal target pertama itu sampai 31 Desember 2021 ada 1.088 hari kalender. Sepuluh baris fitur masih tidak memiliki suhu setelah satu kali `ffill`, sehingga tersisa 1.078 contoh latih.
- Validation dan test masing-masing 365 hari karena 2022 dan 2023 bukan tahun kabisat.
- Split berdasarkan target date memastikan tidak ada target validation yang masuk training. Fitur lag validation bisa berasal dari 2021, tetapi itu masa lalu dan sah.
- Tahun 2023 tidak masuk fitting atau tuning. Sel 57 kemudian memilih model yang dianalisis berdasarkan RMSE uji 2023. Peringkat itu menggambarkan hasil tahun uji, bukan keputusan yang sudah bisa dibuat pada akhir 2022.

**Catatan:**

- Jika `sup` diurutkan ulang sebelum split, filter tetap benar karena boolean mask, tetapi `pd.concat([train, val])` nanti mengikuti urutan asli. `sup` sudah kronologis.
- `pd.Timestamp` diperlukan karena `target_date` adalah datetime64. Perbandingan dengan string juga bisa, tetapi Timestamp lebih eksplisit.
- Jangan memakai `train`/`val`/`test` sebagai nama variabel untuk data lain setelah sel ini. Mereka dipakai di seluruh sisa notebook.
- `train` dan `val` nanti digabung menjadi `trainval` di Sel 38 dan `X_trainval` di Sel 43. Ini bukan data leakage karena validation hanya dipakai untuk refit final setelah konfigurasi dipilih.

<a id="sel-fb748a06"></a>

## Sel 33: `fb748a06` - Heading metrik

**Tipe:** markdown.

**Isi:** heading `### 5.5 Metrik dan akumulator hasil`.

**Fungsi:** menyiapkan satu perhitungan metrik untuk semua prediktor, sehingga skor persistence dan keempat model ML dapat masuk ke tabel yang sama.

<a id="sel-1a0beb9d"></a>

## Sel 34: `1a0beb9d` - Fungsi metrik dan akumulator

**Tipe:** code. **Execution count:** 17.

**Tujuan:** mendefinisikan fungsi metrik dan cara menyimpan hasil per model.

**Dependensi:** Sel 3 (`mean_absolute_error`, `mean_squared_error`, `r2_score`, `np`).

**Input:** tidak ada.

**Output:**

- `regression_metrics(y_true, y_pred)`: fungsi metrik.
- `results`: list kosong.
- `add_result(model_name, y_true, y_pred)`: fungsi untuk menambah baris hasil.

**Alur:** sel ini mendefinisikan dua fungsi dan membuat daftar kosong. Baru saat Sel 36 memanggil `add_result`, `regression_metrics` membandingkan target dengan prediksi dan baris pertama masuk ke `results`.

**Detail kode:**

```python
def regression_metrics(y_true, y_pred):
    mse = mean_squared_error(y_true, y_pred)
    return {
        "RMSE": float(np.sqrt(mse)),
        "MSE": float(mse),
        "MAE": float(mean_absolute_error(y_true, y_pred)),
        "R2": float(r2_score(y_true, y_pred)),
    }
```

- Sama seperti `sanity_metrics`, tetapi nama kolomnya dipakai untuk tabel utama.
- `float(...)` untuk kompatibilitas CSV/JSON.
- `r2_score` bisa negatif.

```python
results = []

def add_result(model_name, y_true, y_pred):
    row = {"model": model_name, **regression_metrics(y_true, y_pred)}
    results.append(row)
    return row
```

- `results` adalah list global. Setiap model menambah satu dict.
- `**regression_metrics(...)` menggabungkan dict metrik ke dict row.
- `return row` memungkinkan pemanggil memakai hasil langsung, meskipun di notebook tidak selalu dipakai.
- Urutan penambahan: persistence, LR, SVR, Fine Tree, RF. Urutan ini penting karena Sel 36 mengambil `results[0]`.

**Catatan:**

- Sel 34 selalu memulai `results` dari daftar kosong, sebagaimana Sel 19 memulai `sanity_results_rows`. Sebaliknya, Sel 36, 38, dan 51 **menambahkan** baris ke `results`. Menjalankan salah satunya dua kali tanpa reset dapat menggandakan nama model; mengulang Sel 34 saja menghapus semua hasil di memori.
- `results` belum menjadi DataFrame. Konversi terjadi di Sel 40 dan Sel 54.
- Metrik dihitung pada test, bukan validation, kecuali dinyatakan lain.

<a id="sel-f7643df3"></a>

## Sel 35: `f7643df3` - Heading baseline persistence

**Tipe:** markdown.

**Isi:** heading `### 5.6 Baseline persistence`.

**Fungsi:** memperkenalkan pembanding yang sudah tersedia pukul 23:59 hari t: gunakan rata-rata angin hari ini sebagai ramalan untuk besok.

<a id="sel-8a04dd52"></a>

## Sel 36: `8a04dd52` - Evaluasi persistence

**Tipe:** code. **Execution count:** 18.

**Tujuan:** mengevaluasi baseline persistence pada test dan menyimpan hasilnya sebagai baris pertama.

**Dependensi:** Sel 34 (`add_result`, `results`), Sel 32 (`test`).

**Input:** `test["target"]`, `test["wind_speed_lag0"]`.

**Output:**

- Baris persistence di `results`.
- `persistence_rmse`, `persistence_mae`.
- Print RMSE dan MAE.

**Alur:**

1. Prediksi persistence = lag0.
2. Tambah hasil.
3. Ambil RMSE/MAE dari `results[0]`.
4. Print.

**Detail kode:**

```python
add_result("Persistence", test["target"], test["wind_speed_lag0"])
```

- `test["target"]` adalah wind speed hari t+1.
- `test["wind_speed_lag0"]` adalah wind speed hari t.
- Persistence mengasumsikan hari t+1 sama dengan hari t.
- Tidak ada model yang di-fit. Ini baseline naif.

```python
persistence_rmse = results[0]["RMSE"]
persistence_mae = results[0]["MAE"]
```

- `results[0]` adalah baris persistence karena ditambahkan pertama.
- Jika urutan penambahan berubah, nilai ini akan salah. Ini fragility yang perlu disadari.
- RMSE dan MAE dipakai sebagai denominator reduksi di Sel 40 dan Sel 54.

```python
print(f"persistence test RMSE {persistence_rmse:.4f} | MAE {persistence_mae:.4f}")
```

- Output: RMSE 2.6282, MAE 1.8013.

**Hasil eksekusi:**

```
persistence test RMSE 2.6282 | MAE 1.8013
```

**Interpretasi:**

- Persistence RMSE 2.6282 m/s. Ini besar dibandingkan mean wind speed sekitar 4.4 m/s.
- MSE 6.9074, R2 -0.5774. R2 negatif berarti persistence lebih buruk daripada memprediksi rata-rata test. Ini bisa terjadi karena perubahan hari ke hari besar.
- Meskipun sederhana, persistence adalah baseline penting. Model ML harus mengalahkannya untuk dianggap berguna.
- Semua model ML di bab berikutnya mengalahkan persistence, dengan reduksi RMSE 18-24%.

**Catatan:**

- Persistence tidak mengestimasi parameter dari data latih. Sel ini menilai aturan yang sudah ditentukan di awal, bukan memilih lag yang terlihat paling baik di data uji.
- R2 negatif bukan bug. R2 = 1 - SSE/SST; jika SSE > SST, R2 < 0.
- `results[0]` mengasumsikan persistence pertama. Jika ingin lebih robust, cari baris dengan `model == "Persistence"` seperti di Sel 40. Kode saat ini bekerja karena urutannya terkendali.

<a id="sel-b2195a1f"></a>

## Sel 37: `b2195a1f` - Heading Linear Regression

**Tipe:** markdown.

**Isi:** heading `### 5.7 Linear Regression`.

**Fungsi:** beralih dari aturan persistence tanpa pelatihan ke model pertama yang belajar dari 16 fitur. Sel 38 membedakan model untuk validasi dan model final untuk uji.

<a id="sel-0bc1d97a"></a>

## Sel 38: `0bc1d97a` - Scaler train-only, validasi, refit train+val

**Tipe:** code. **Execution count:** 19.

**Tujuan:** melatih Linear Regression dengan dua tahap: validasi memakai scaler train-only, lalu model final memakai pipeline baru yang di-fit pada train+validation.

**Dependensi:** Sel 32 (`train`, `val`, `test`), Sel 26 (`FEATURES`), Sel 34 (`add_result`), Sel 3 (`MinMaxScaler`, `LinearRegression`, `mean_squared_error`, `make_pipeline`, `pd`, `np`).

**Input:** `train`, `val`, `test`.

**Output:**

- `lr_scaler`: scaler yang di-fit pada train.
- `lr_train_scaled`: model LR yang di-fit pada train scaled.
- `lr_val_rmse`: RMSE validation.
- `lr_final`: pipeline final yang di-fit pada train+validation.
- Baris LR di `results`.
- `final_models`: dict dengan LR.
- Print validation RMSE.

**Alur:**

1. Buat scaler MinMax [-1, 1].
2. Fit dan transform train.
3. Cocokkan min/max yang disimpan scaler dengan min/max data latih.
4. Fit LR pada train scaled.
5. Prediksi validation dengan scaler train.
6. Hitung RMSE validation.
7. Buat pipeline baru.
8. Fit pada train+validation.
9. Prediksi test dan tambah hasil.
10. Simpan model final.

**Detail kode:**

```python
lr_scaler = MinMaxScaler(feature_range=(-1, 1))
X_train_scaled = lr_scaler.fit_transform(train[FEATURES])
```

- `fit_transform` menghitung min/max per fitur pada train, lalu transform.
- `feature_range=(-1, 1)` mengikuti paper dan menyamakan skala dengan SVR.
- `train[FEATURES]` adalah DataFrame 1.078 x 16.
- Scaler tidak melihat validation atau test.

```python
assert np.allclose(lr_scaler.data_min_, train[FEATURES].min().to_numpy())
assert np.allclose(lr_scaler.data_max_, train[FEATURES].max().to_numpy())
```

- `data_min_` dan `data_max_` adalah array min/max per fitur yang dipelajari scaler.
- `train[FEATURES].min().to_numpy()` menghitung min dari train.
- `np.allclose` mencocokkan ekstrem yang disimpan scaler dengan ekstrem train. Ketidaksesuaian akan terdeteksi, tetapi data tambahan yang masih berada di dalam rentang train belum tentu mengubah ekstrem. Bukti langsung tentang asal data fit adalah pemanggilan `fit_transform(train[FEATURES])`.

```python
lr_train_scaled = LinearRegression().fit(X_train_scaled, train["target"])
lr_val_rmse = float(np.sqrt(mean_squared_error(val["target"], lr_train_scaled.predict(lr_scaler.transform(val[FEATURES])))))
```

- Fit LR pada train scaled.
- Prediksi validation dengan scaler yang sama. `transform`, bukan `fit_transform`, agar tidak menghitung ulang statistik dari validation.
- Hitung RMSE manual dengan `mean_squared_error` lalu `sqrt`.
- Output 2.0148.

```python
lr_final = make_pipeline(MinMaxScaler(feature_range=(-1, 1)), LinearRegression())
trainval = pd.concat([train, val])
lr_final.fit(trainval[FEATURES], trainval["target"])
```

- Pipeline baru, bukan `lr_scaler` + `lr_train_scaled`.
- `make_pipeline` akan membuat step `minmaxscaler` dan `linearregression`.
- `trainval` adalah concat train dan validation, 1.443 baris.
- `fit` pada trainval akan fit scaler baru pada trainval, lalu LR. Ini yang diinginkan untuk model final.
- Jangan memakai scaler train untuk model final karena validation sekarang bagian dari training.

```python
add_result("Linear Regression", test["target"], lr_final.predict(test[FEATURES]))
final_models = {"Linear Regression": lr_final}
```

- Prediksi test memakai pipeline yang sudah fit pada trainval. Scaler di dalam pipeline otomatis transform test.
- Tambah hasil test ke `results`.
- `final_models` menyimpan model untuk analisis nanti.
- LR adalah model pertama di `final_models`; Sel 51 menambahkan model lain.

**Hasil eksekusi:**

```
Linear Regression validation RMSE (scaler train-only): 2.0148
```

Test: RMSE 2.0272, MSE 4.1096, MAE 1.4405, R2 0.0615 (dari tabel Sel 40/54).

**Interpretasi:**

- RMSE validasi 2022 adalah 2.0148 m/s; RMSE uji 2023 setelah refit adalah 2.0272 m/s. Selisihnya kecil pada dua tahun ini, tetapi bukan ukuran kestabilan lintas tahun.
- R2 0.0615 berarti model menjelaskan sekitar 6% variansi test. Rendah, tetapi positif.
- LR mengalahkan persistence: RMSE 2.0272 vs 2.6282, reduksi 22.87%.
- Kedua RMSE di atas berasal dari tahun dan model terlatih yang berbeda. Keduanya tidak mengukur selisih antara error latih dan error uji untuk model yang sama, jadi tidak cukup untuk menyimpulkan derajat overfitting.

**Catatan:**

- `lr_scaler` dan `lr_train_scaled` hanya dipakai untuk validasi. Model final memakai `lr_final`.
- `trainval` adalah DataFrame, bukan tuple. `pd.concat` mempertahankan index. Untuk LR, urutan tidak masalah.
- `final_models` akan diupdate di Sel 51. Jika Sel 51 dilewati, `final_models` hanya berisi LR.
- Test tidak dipakai untuk fit scaler atau model. Test hanya dipakai untuk prediksi dan metrik.

<a id="sel-2adfdfdf"></a>

## Sel 39: `2adfdfdf` - Heading tabel metrik

**Tipe:** markdown.

**Isi:** heading `### 5.8 Tabel metrik test`.

**Fungsi:** menandai hasil sementara dua prediktor. Berkas yang ditulis Sel 40 punya nama yang sama dengan tabel final lima prediktor di Sel 54.

<a id="sel-2d2dbbe7"></a>

## Sel 40: `2d2dbbe7` - Tabel metrik intermediate

**Tipe:** code. **Execution count:** 20.

**Tujuan:** mengubah `results` menjadi DataFrame, menghitung reduksi terhadap persistence, mengurutkan, menyimpan CSV, dan menampilkan tabel.

**Dependensi:** Sel 34 (`results`), Sel 36 (`persistence_rmse`, `persistence_mae`), Sel 3 (`RESULTS_DIR`, `pd`, `np`).

**Input:** `results` berisi persistence dan LR.

**Output:**

- `metrics_df`: DataFrame 2 baris.
- `results/test_metrics.csv` versi intermediate.
- Tampilan tabel.

**Alur:**

1. Buat DataFrame.
2. Hitung reduksi RMSE dan MAE.
3. Urutkan RMSE dan reset index.
4. Simpan CSV.
5. Assertion persistence reduction ~0.
6. Tampilkan.

**Detail kode:**

```python
metrics_df = pd.DataFrame(results)
```

- `results` berisi dua dict: persistence dan LR.
- Kolom: `model`, `RMSE`, `MSE`, `MAE`, `R2`.

```python
metrics_df["RMSE_reduction_pct"] = 100 * (persistence_rmse - metrics_df["RMSE"]) / persistence_rmse
metrics_df["MAE_reduction_pct"] = 100 * (persistence_mae - metrics_df["MAE"]) / persistence_mae
```

- Formula: `(persistence - model) / persistence * 100`.
- Nilai positif berarti model lebih baik dari persistence.
- Persistence sendiri menghasilkan 0.
- Dengan nilai sebelum pembulatan, reduksi LR adalah 22.8665% untuk RMSE dan 20.0337% untuk MAE. Menghitung ulang dari angka empat desimal di layar dapat menghasilkan digit terakhir yang berbeda.

```python
metrics_df = metrics_df.sort_values("RMSE").reset_index(drop=True)
metrics_df.to_csv(RESULTS_DIR / "test_metrics.csv", index=False)
```

- Urutkan dari RMSE terkecil.
- Simpan CSV. File ini akan ditimpa di Sel 54 setelah lima model selesai.
- `index=False` karena index sudah reset.

```python
assert abs(metrics_df.loc[metrics_df["model"] == "Persistence", "RMSE_reduction_pct"].iloc[0]) < 1e-9
```

- Memastikan reduksi persistence benar-benar 0. Jika tidak, formula atau denominator salah.
- Toleransi 1e-9 cukup untuk floating point.

```python
metrics_df.round(4)
```

- Menampilkan tabel dengan empat desimal.

**Hasil eksekusi:**

| Model | RMSE | MSE | MAE | R2 | Reduksi RMSE (%) | Reduksi MAE (%) |
|---|---:|---:|---:|---:|---:|---:|
| Linear Regression | 2.0272 | 4.1096 | 1.4405 | 0.0615 | 22.8665 | 20.0337 |
| Persistence | 2.6282 | 6.9074 | 1.8013 | -0.5774 | 0.0000 | 0.0000 |

**Interpretasi:**

- LR mengalahkan persistence dengan margin yang jelas: RMSE turun 22.87%, MAE turun 20.03%.
- R2 LR 0.0615 rendah, tetapi lebih baik dari persistence -0.5774.
- Tabel ini belum final. Model non-linear ditambahkan di Bab 6, lalu tabel dibangun ulang di Sel 54.
- File CSV yang berlaku setelah seluruh notebook dijalankan adalah versi Sel 54, bukan versi ini. Jika notebook dihentikan setelah Sel 40, CSV berisi dua model.

**Catatan:**

- `metrics_df` adalah variabel global. Sel 54 menimpanya.
- Reduksi persentase bisa negatif jika model lebih buruk dari persistence. Di sini tidak.
- `RMSE_reduction_pct` dan `MAE_reduction_pct` dihitung terhadap persistence test, bukan validation.
- Jangan membandingkan reduksi antar model dengan denominator berbeda. Denominatornya sama, persistence.
