# Peramalan Kecepatan Angin Harian Satu Hari ke Depan: Replikasi dan Ekstensi Perbandingan Model Machine Learning

**Studi kasus:** NREL/NLR National Wind Technology Center M2, Boulder, Colorado, 2019–2023
**Paper acuan:** Altork, Y. (2025). *Comparative analysis of machine learning models for wind speed forecasting: Support vector machines, fine tree, and linear regression approaches.* International Journal of Thermofluids, 27, 101217.

---

## Abstrak

Penelitian ini melakukan replikasi ringan Altork (2025) sebagai *sanity check*, lalu memperluasnya menjadi evaluasi peramalan rata-rata kecepatan angin harian pada ketinggian 50 m untuk hari t+1. Data berasal dari National Wind Technology Center M2, Boulder, Colorado, periode 2019–2023. Data satu menit dari MIDC diagregasi menjadi 1.826 observasi harian dan 60 observasi bulanan. Replikasi bulanan memakai lima input dan proporsi split 70/15/15 seperti paper. Eksperimen utama memakai 16 fitur (kecepatan angin hari t dan tujuh hari sebelumnya, arah angin dalam sin/cos, empat variabel meteorologi, serta dua fitur kalender), dengan split kronologis: latih 2019–2021, validasi 2022, dan uji 2023. Lima prediktor dibandingkan: persistence, Linear Regression, SVR RBF, Fine Tree, dan Random Forest. Pada uji 2023, keempat model ML dengan 16 fitur menurunkan RMSE terhadap persistence. SVR mencatat RMSE terendah pada perbandingan utama, 2,0042 m/s (reduksi 23,74% terhadap persistence 2,6282 m/s), dengan R² 0,0827. Namun, pembanding terpisah berupa Linear Regression lima fitur menghasilkan RMSE t+1 lebih rendah, 1,9945 m/s, dengan R² 0,0916. Replikasi bulanan mencapai R² 0,4819, bukan 0,97 seperti paper; penyebab selisih ini belum dapat dipastikan. Perbandingan internal dengan split kronologis menghasilkan R² 0,4885 untuk bulanan *same-period*, 0,2694 untuk harian *same-period*, dan 0,0916 untuk harian t+1 dengan lima fitur. Hasil tersebut menunjukkan perubahan performa ketika resolusi dan horizon diubah pada konfigurasi yang diuji, bukan penjelasan terverifikasi atas skor paper atau batas kemampuan peramalan.

**Kata kunci:** peramalan kecepatan angin, t+1, NWTC M2, SVR, Random Forest, persistence baseline

---

## 1. Pendahuluan

### 1.1 Latar belakang

Kecepatan angin adalah variabel yang menentukan keluaran daya turbin angin dan merupakan salah satu deret waktu meteorologi yang paling sulit diramalkan karena bersifat non-linear, tidak stasioner, dan sangat bergantung pada kondisi atmosfer lokal. Bagi operator pembangkit, kesalahan peramalan satu hari ke depan berdampak langsung pada penjadwalan dan cadangan daya; karena itu evaluasi model peramalan harus dilakukan pada tugas peramalan yang sebenarnya, bukan pada regresi nilai yang sudah teramati.

### 1.2 Paper acuan dan celah penelitian

Altork (2025) membandingkan Support Vector Machine, Fine Tree, dan Linear Regression pada data meteorologi bulanan NWTC M2 periode 2019–2023 (60 observasi). Lima variabel meteorologi dipetakan ke kecepatan angin pada periode yang sama, dengan proporsi 70% latih, 15% validasi, dan 15% uji. Paper tidak menyediakan seed atau daftar bulan untuk masing-masing subset. Hasil yang dilaporkan: Linear Regression terbaik (RMSE 0,29555; R² 0,97), diikuti SVM (RMSE 0,32275; R² 0,96), lalu Fine Tree (RMSE 0,44042; R² 0,93).

Berdasarkan fitur dan target yang dijelaskan, tugas paper dibaca sebagai regresi *same-period*: tidak ada lag atau horizon eksplisit, dan fitur berasal dari periode yang sama dengan target. Tugas itu berbeda dari memprediksi hari esok menggunakan informasi hari ini. Agregasi bulanan menghaluskan variasi jangka pendek, tetapi penelitian ini tidak mengukur berapa bagian dari R² 0,97 paper yang disebabkan oleh agregasi atau ketersediaan fitur pada periode target. Paper juga menyebut data harian atau per jam, *feature engineering*, serta *ensemble learning* sebagai arah penelitian lanjutan.

Celah inilah yang diisi penelitian ini: mengevaluasi model yang sama pada tugas yang benar-benar bersifat peramalan, yaitu prediksi hari t+1 dari informasi sampai akhir hari t.

### 1.3 Pertanyaan riset

1. Apakah model yang menang pada data bulanan *same-period* juga menang pada peramalan harian t+1?
2. Apakah Random Forest sebagai model *ensemble* non-linear mengungguli Linear Regression, SVR, dan Fine Tree pada tugas t+1?
3. Fitur apa yang paling berpengaruh pada tugas t+1, dan apakah temperatur masih dominan seperti klaim paper?
4. Seberapa besar penurunan performa ketika tugas diubah dari *same-period regression* menjadi peramalan t+1?

---

## 2. Tinjauan Pustaka

**Support Vector Regression (SVR).** SVR dengan kernel RBF memetakan input ke ruang berdimensi lebih tinggi dan mencari fungsi regresi dengan margin kesalahan (ε) yang masih dapat ditoleransi, dikendalikan oleh parameter C dan γ. SVR sensitif terhadap skala fitur sehingga memerlukan normalisasi.

**Fine Tree.** Implementasi proyek memakai satu pohon regresi `DecisionTreeRegressor`, dengan `max_depth` dan `min_samples_leaf` sebagai hyperparameter yang dituning. Pada eksperimen utama, CV memilih `max_depth=5` dan `min_samples_leaf=8`. Label *Fine Tree* dipertahankan untuk menghubungkan pembanding ini dengan paper, bukan untuk menyatakan bahwa konfigurasi atau implementasinya identik dengan model paper.

**Linear Regression.** Model linear yang meminimalkan jumlah kuadrat residual. Kesederhanaannya membuatnya kuat pada data yang telah dihaluskan (agregat bulanan), tetapi terbatas ketika hubungan antar variabel non-linear.

**Random Forest.** Breiman (2001) memperkenalkan *random forest* sebagai kumpulan pohon keputusan yang dilatih pada sampel *bootstrap* dengan subset fitur acak di setiap pemisahan. Rata-rata prediksi banyak pohon digunakan sebagai alternatif terhadap satu pohon Fine Tree. Model ini dapat menangkap interaksi non-linear dan menyediakan ukuran kepentingan fitur, tetapi ketahanan terhadap outlier tidak diuji secara khusus dalam penelitian ini. Penambahan Random Forest mengikuti arah pengembangan *ensemble learning* yang disebut Altork (2025).

**Data sirkular.** Arah angin adalah variabel sirkular: 350° dan 10° hanya berjarak 20°, bukan 340°. Fisher (1993) menegaskan bahwa rata-rata linear atas derajat tidak valid; rata-rata harus dihitung secara vektor, `atan2(mean(sin θ), mean(cos θ))`, lalu dienkode sebagai pasangan sin/cos.

**Peramalan deret waktu.** Hyndman & Athanasopoulos (2021) menekankan bahwa evaluasi peramalan memerlukan split kronologis, pembanding baseline naif (*persistence*), dan pemisahan tegas antara data latih, validasi, dan uji. Baseline persistence (`pred(t+1) = y(t)`) adalah standar minimum yang harus dikalahkan agar sebuah model peramalan memiliki nilai tambah.

---

## 3. Data dan Preprocessing

### 3.1 Sumber dan periode

Data berasal dari Measurement and Instrumentation Data Center (MIDC), situs NWTC M2, Boulder, Colorado, dengan resolusi satu menit. Paper mencatat situs pada koordinat 39,9106° N, 105,2347° W, elevasi 1.855 m AMSL, zona MST, dengan data dari menara 82 m; temperatur diukur pada tiga level dan kecepatan/arah angin pada enam level. Lima variabel yang dipakai adalah tekanan, temperatur, arah angin, RH, dan presipitasi; paper juga menyebut parameter lain (dew point, barometric pressure, total liquid precipitation, solar radiation) yang tidak masuk model. Pengunduhan dilakukan per bulan melalui API publik MIDC untuk periode 1 Januari 2019 – 31 Desember 2023 (60 bulan, 1.826 hari teoretis). Data diunduh oleh `scripts/download_data.py` dengan mekanisme *checkpoint* per bulan, penulisan atomik, dan validasi jumlah baris, lalu diagregasi oleh `scripts/preprocess.py`.

### 3.2 Aturan agregasi

- **`MST` adalah HHMM, bukan menit sejak tengah malam.** `MST = 100` berarti 01.00. Kesalahan membaca kolom ini akan menghasilkan timestamp duplikat dan rentang tanggal bergeser; perilaku ini dikunci oleh unit test.
- **Sentinel menjadi `NaN`.** Nilai `-99999`, `-9999`, `-7999`, `-6999`, dan `-999` diperlakukan sebagai data hilang. Selain itu diterapkan batas fisik longgar untuk situs ini (kecepatan angin 0–75 m/s, arah 0–360°, temperatur −90 sampai 60 °C, RH 0–100%, tekanan 300–1.100 mBar, presipitasi 0–500 mm) untuk menangkap glitch sensor yang tidak memakai kode sentinel.
- **Completeness harian minimal 75%** (1.080 dari 1.440 menit valid). Hari di bawah ambang tersebut menghasilkan agregat `NaN`, bukan rata-rata dari beberapa menit data.
- **Presipitasi adalah akumulasi harian yang reset sekitar 00.01.** Nilai pada 00.00 adalah sisa hari sebelumnya, sehingga menit 00.00 dibuang dan diambil nilai maksimum harian, bukan penjumlahan bacaan per menit.
- **Arah angin memakai rata-rata vektor**, lalu dienkode sebagai `wind_dir_sin` dan `wind_dir_cos`.
- **Rata-rata bulanan dan arah angin bulanan dihitung langsung dari data satu menit**, bukan dari rata-rata harian. Presipitasi bulanan merupakan jumlah maksimum harian setelah menit 00.00 disisihkan.

### 3.3 Kualitas data

Dari 60 bulan yang diproses:

| Temuan | Jumlah |
|---|---|
| Bulan dengan menit duplikat di sumber | 2 bulan (2019-08: 60 menit; 2023-05: 13 menit) |
| Bulan dengan baris kurang dari ekspektasi | 3 bulan (2019-08: 44.580 dari 44.640; 2021-05: 44.625; 2023-03: 44.631) |
| Menit bertanda `-99999` (tak terdaftar sebagai sentinel di protokol awal) | 11 menit pada 2021-07, di keenam kolom modeling |
| Menit temperatur mustahil (−266,9 sampai −106,1 °C) | 27 menit |
| Total menit sentinel | 19.317 menit (dominan `-7999` pada temperatur: 17.660 menit) |

Blok duplikat pada 2019-08 adalah cacat ekspor sumber: logger mengulang jendela 12.01–13.00 dan kehilangan 14.11–15.10. Menit duplikat diambil kemunculan pertama dan jumlahnya dicatat pada `data_quality.csv`; setelah itu hari tersebut tetap lolos ambang completeness (1.380 dari 1.440 menit = 95,8%).

Hasil agregasi:

| Dataset | Baris | Rentang | Kecepatan angin hilang |
|---|---|---|---|
| `daily.csv` | 1.826 | 2019-01-01 – 2023-12-31 | 0 hari |
| `monthly.csv` | 60 | 2019-01 – 2023-12 | 0 bulan |

Hari dengan temperatur hilang: 19 hari; RH hilang: 2 hari; tekanan, presipitasi, dan arah angin: 0 hari.

### 3.4 Statistik deskriptif dan EDA

| Statistik | Harian | Bulanan | Paper (bulanan) |
|---|---|---:|---:|
| Mean (m/s) | 4,3967 | 4,4004 | 4,40 |
| Std (m/s) | 2,1418 | 0,7070 | 0,71 |
| Min (m/s) | 0,1890 | 3,4191 | 3,34 |
| Median (m/s) | 3,8217 | 4,2096 | 4,25 |
| Maks (m/s) | 16,5110 | 6,4758 | 6,56 |

Statistik kecepatan angin bulanan mendekati Table 1 paper, khususnya mean dan standar deviasi. Namun, kesamaan ringkasan target tidak membuktikan bahwa nilai input atau pasangan fitur-target identik. Sebagai contoh, Table 1 paper memberi rentang arah angin bulanan 179,34°–231,42°, sedangkan tidak satu pun dari 60 nilai `wind_dir_deg` dalam `data/processed/monthly.csv` berada di rentang tersebut. Perbedaan data atau agregasi karena itu belum dapat dikesampingkan sebagai penyebab selisih replikasi. Nilai paper di tabel di atas diambil dari Table 1; teks paper menyebut 4,25 m/s sebagai *average*, tetapi Table 1 mencatat mean 4,40 dan median 4,25.

Gambar 1 memperlihatkan deret waktu harian, Gambar 2 rata-rata bulanan dari seri harian, dan Gambar 3 klimatologi per bulan kalender. Standar deviasi harian 2,14 m/s lebih besar daripada standar deviasi bulanan 0,71 m/s. Perbedaan ini memberi konteks pada skala error absolut; ia tidak dengan sendirinya menentukan seberapa baik model dapat memprediksi tiap target.

![Wind speed harian](results/figures/fig_daily_wind_speed.png)
*Gambar 1. Rata-rata harian kecepatan angin 50 m, 2019–2023.*

![Rata-rata bulanan](results/figures/fig_monthly_wind_speed.png)
*Gambar 2. Rata-rata bulanan kecepatan angin 50 m, 2019–2023.*

![Klimatologi](results/figures/fig_monthly_climatology.png)
*Gambar 3. Klimatologi kecepatan angin per bulan kalender (mean ± std).*

![Distribusi target](results/figures/fig_target_distribution.png)
*Gambar 4. Distribusi kecepatan angin harian.*

Korelasi Pearson fitur harian dengan target **pada hari yang sama** (bukan korelasi lintas hari) ditampilkan pada Gambar 5. Nilai tertinggi berasal dari `wind_dir_sin` (−0,436), `relative_humidity` (−0,381), dan `pressure` (−0,306); temperatur hampir tidak berkorelasi linear (−0,018), dan presipitasi mendekati nol (−0,065). Korelasi *same-day* ini tidak dapat dipakai sebagai bukti kekuatan prediktif untuk t+1; analisis kepentingan fitur pada Bagian 6.3 lebih relevan.

![Korelasi](results/figures/fig_correlation.png)
*Gambar 5. Korelasi Pearson antar fitur harian.*

---

## 4. Metodologi

### 4.1 Definisi tugas t+1

Eksperimen menyimulasikan forecast yang diterbitkan pada akhir hari t (23.59 MST) untuk memprediksi rata-rata kecepatan angin hari t+1; notebook bukan layanan penerbitan prakiraan secara langsung. Konsekuensi yang ditegakkan secara eksplisit:

- seluruh fitur meteorologi memakai nilai hari t (dan lag sebelumnya);
- tidak ada observasi meteorologi hari t+1 yang masuk ke fitur;
- fitur kalender memakai *day-of-year* hari target, karena tanggal t+1 sudah diketahui saat forecast terbit;
- target adalah `wind_speed_50m(t+1)`.

Audit keselarasan dijalankan sebagai assertion di notebook: `target_date` harus sehari setelah tanggal fitur; `target` dan `lag0` harus cocok dengan nilai harian pada tanggal masing-masing melalui `np.allclose`; serta himpunan fitur tidak boleh memuat `target` maupun `target_date`. Assertion nama kolom tidak mendeteksi target yang tersalin dengan nama lain, sehingga pemeriksaan tetap perlu dibaca bersama kode pembentukan fitur dan batas waktu ketersediaan data.

### 4.2 Fitur (16)

Delapan lag kecepatan angin (`lag0`–`lag7`), arah angin hari t dalam bentuk `wind_dir_sin` dan `wind_dir_cos`, temperatur, tekanan, RH, presipitasi hari t, serta `doy_sin` dan `doy_cos` untuk hari target.

### 4.3 Pembentukan dataset dan pengisian gap fitur

Dataset supervised dibentuk dari 1.826 baris harian. Gap pendek pada fitur non-kecepatan-angin diisi dengan nilai terakhir yang diketahui (*forward fill*) maksimal 2 hari, sehingga fitur hari t hanya memakai informasi sampai akhir hari t. Interpolasi linear **tidak** dipakai: pada gap 1–2 hari ia menarik nilai dari hari t+1, yang berarti kebocoran informasi masa depan ke dalam fitur. Target dan `wind_speed_50m` tidak pernah diisi; baris dengan target atau lag hilang dibuang.

Baris final: **1.808 dari 1.826** (18 hari dibuang: 7 hari pertama karena lag 7 belum tersedia, 1 hari terakhir karena target t+1 tidak ada, dan 10 hari yang fiturnya masih kosong setelah pengisian).

Jumlah tersebut berlaku untuk satu kali pengisian dari `daily.csv` asli. Sel 28 mengganti `daily` di memori dengan hasil pengisian. Menjalankannya lagi tanpa memuat ulang CSV dapat meneruskan nilai isian lebih dari dua hari sejak observasi asli. Untuk reproduksi, mulai dengan kernel baru dan jalankan notebook berurutan dari atas.

### 4.4 Split kronologis

| Split | Periode target | Jumlah baris |
|---|---|---|
| Latih | 2019-01-09 – 2021-12-31 | 1.078 |
| Validasi | 2022-01-01 – 2022-12-31 | 365 |
| Uji | 2023-01-01 – 2023-12-31 | 365 |

Tidak ada shuffling. Untuk Linear Regression dan SVR pada eksperimen utama, scaler Min-Max ke [−1, 1] di-fit pada data latih saat evaluasi validasi, lalu di-fit kembali pada latih+validasi untuk model final. Fine Tree dan Random Forest tidak memakai scaler.

### 4.5 Model dan tuning

| Model | Implementasi | Scaling | Hyperparameter |
|---|---|---|---|
| Persistence | `pred(t+1) = y(t)` | tidak | tidak ada |
| Linear Regression | `LinearRegression` | ya | tidak dituning |
| SVR | `SVR(kernel="rbf")` | ya | C ∈ {0,1; 1; 10; 100}, γ ∈ {scale, 0,01; 0,1}, ε ∈ {0,01; 0,1; 0,5} |
| Fine Tree | `DecisionTreeRegressor` | tidak | `max_depth` ∈ {None, 5, 10, 20}, `min_samples_leaf` ∈ {1, 2, 4, 8} |
| Random Forest | `RandomForestRegressor` | tidak | `n_estimators` = 300, `max_depth` ∈ {None, 10, 20}, `min_samples_leaf` ∈ {1, 2, 4}, `max_features` ∈ {sqrt, 1.0} |

Tuning SVR, Fine Tree, dan Random Forest memakai `TimeSeriesSplit(n_splits=3)` di dalam data latih dengan metrik `neg_root_mean_squared_error`. Scaler SVR berada di dalam pipeline sehingga di-fit hanya pada bagian latih setiap fold. Konfigurasi terpilih dievaluasi pada validasi 2022, lalu salinan model di-refit pada latih+validasi dan dinilai pada uji 2023. Linear Regression tidak menjalani pencarian hyperparameter.

Hiperparameter tidak dipilih dari test. Namun, Sel 57 kemudian memilih model ML dengan RMSE test terendah untuk analisis fitur dan visualisasi. Peringkat ini bersifat deskriptif untuk 2023, bukan keputusan pemilihan model yang sudah tersedia pada akhir 2022. Untuk pemilihan sebelum tahun uji, gunakan hasil validasi; dalam eksperimen ini Random Forest memiliki RMSE validasi terendah.

### 4.6 Metrik

RMSE, MSE, MAE, dan R². Perbandingan terhadap persistence dilaporkan sebagai reduksi relatif: `(RMSE_persistence − RMSE_model) / RMSE_persistence × 100%`.

### 4.7 Sanity check replikasi

Replikasi ringan mengikuti struktur perbandingan paper: data bulanan, lima fitur, tiga model, dan proporsi split 70/15/15. Bagian ini memeriksa alur data dan modeling, bukan menyatakan seluruh prosedur atau angka paper telah direproduksi.

Untuk replikasi, dataset bulanan (60 observasi) memakai lima input: tekanan, temperatur, arah angin **dalam derajat sebagai satu fitur**, RH, dan presipitasi. Proporsi 70/15/15 menghasilkan 42/9/9 observasi. Paper melaporkan proporsi split dan normalisasi Min-Max [−1, 1], tetapi tidak memberikan seed atau daftar bulan tiap subset. Pengacakan dengan `random_state=42` adalah pilihan studi ini, bukan pembagian bulan paper yang berhasil direproduksi. LR dan SVR memakai scaler di dalam pipeline; Fine Tree tidak. Model untuk metrik uji di-refit pada gabungan latih+validasi.

---

## 5. Hasil Sanity Check Replikasi

| Model | RMSE | MSE | MAE | R² |
|---|---|---|---|---|
| Linear Regression | 0,4923 | 0,2424 | 0,3380 | 0,4819 |
| Fine Tree | 0,5156 | 0,2658 | 0,4189 | 0,4318 |
| SVR | 0,5372 | 0,2886 | 0,3754 | 0,3831 |

**Angka paper (bukan hasil studi ini, hanya pembanding):** Linear Regression RMSE 0,29555 / MSE 0,087352 / MAE 0,18061 / R² 0,97; SVM RMSE 0,32275 / R² 0,96; Fine Tree RMSE 0,44042 / R² 0,93.

Pipeline berjalan dan urutan model sebagian konsisten: Linear Regression tetap yang terbaik, sebagaimana pada paper. Namun tiga perbedaan perlu dicatat jujur:

1. **R² jauh lebih rendah** (0,4819 versus 0,97). Angka paper tidak dapat direproduksi dengan data dan protokol yang tersedia.
2. **Urutan SVR dan Fine Tree terbalik.** Pada studi ini SVR justru terburuk (0,5372) sedangkan Fine Tree di tengah (0,5156); pada paper SVR (0,32275) lebih baik daripada Fine Tree (0,44042).
3. **RMSE lebih besar** untuk semua model (0,49–0,54 versus 0,30–0,44).

Penyebab selisih belum dapat dipastikan. Nilai input persis, penugasan bulan ke subset, dan konfigurasi model paper tidak tersedia untuk dicocokkan. Ringkasan target bulanan yang mirip juga tidak meniadakan perbedaan fitur pada §3.4. Pada split proyek, standar deviasi sembilan target uji adalah 0,7255 m/s; ukuran uji yang kecil membuat skor peka terhadap bulan yang terpilih.

MSE dan R² terbitan tidak cukup untuk merekonstruksi pembagian bulan paper. Penarikan kesimpulan tentang varians target dari kedua metrik mensyaratkan sampel evaluasi, skala, dan definisi metrik yang sama, serta memperhitungkan pembulatan R². Karena syarat itu belum dapat diverifikasi, penelitian ini tidak menyimpulkan bahwa paper memakai split ekstrem atau menetapkan satu penyebab pasti atas selisih hasil.

Untuk mengukur sensitivitas pada data proyek, protokol 42/9/9 diulang 1.000 kali dengan seed berbeda memakai Linear Regression. Model final selalu di-fit pada 51 bulan latih+validasi dan dinilai pada sembilan bulan uji. R² median 0,4240; rentang persentil 5–95 adalah −4,5840 sampai 0,7826; maksimum 0,9160; hanya 0,5% split mencapai R² > 0,90; dan tidak satu pun mencapai 0,95 atau 0,97. R² replikasi 0,4819 berada di dalam rentang hasil yang diamati. Eksperimen ini menunjukkan variasi skor akibat pembagian sampel pada data proyek, bukan membuktikan bahwa R² 0,97 mustahil pada seluruh pembagian atau menentukan penyebab skor paper.

![Stabilitas R² replikasi bulanan](results/figures/fig_monthly_split_stability.png)

*Gambar 6. Distribusi R² dari 1.000 split acak pada replikasi bulanan. Garis oranye adalah R² replikasi tesis; garis merah adalah R² paper. Split dengan R² < −1 diklip ke −1 dan diberi anotasi.*

Karena itu hasil ini diposisikan sebagai *sanity check* alur data dan modeling, bukan sebagai replikasi angka.

---

## 6. Hasil Peramalan t+1

### 6.1 Metrik pada test 2023

| Model | RMSE | MSE | MAE | R² | RMSE reduction vs persistence (%) | MAE reduction vs persistence (%) |
|---|---|---|---|---|---|---|
| SVR | 2,0042 | 4,0170 | 1,3523 | 0,0827 | 23,7409 | 24,9262 |
| Random Forest | 2,0089 | 4,0355 | 1,4219 | 0,0784 | 23,5648 | 21,0667 |
| Linear Regression | 2,0272 | 4,1096 | 1,4405 | 0,0615 | 22,8665 | 20,0337 |
| Fine Tree | 2,1515 | 4,6288 | 1,5357 | −0,0570 | 18,1394 | 14,7465 |
| Persistence | 2,6282 | 6,9074 | 1,8013 | −0,5774 | 0,0000 | 0,0000 |

Temuan utama:

- **Semua model ML mengalahkan persistence.** Reduksi RMSE berkisar 18,14%–23,74%.
- **SVR memiliki RMSE terendah pada perbandingan utama 16 fitur**, sedikit di bawah Random Forest (2,0042 versus 2,0089 m/s; selisih 0,0046 m/s atau 0,23%). Belum ada uji signifikansi atau interval ketidakpastian selisih antarmodel.
- **Linear Regression 16 fitur hanya 1,1% di belakang SVR** dalam RMSE. Ini menunjukkan hasil yang berdekatan pada 2023, bukan bukti bahwa model linear telah mencapai batas informasi yang tersedia.
- **Fine Tree adalah satu-satunya model ML dengan R² negatif** (−0,0570), artinya lebih buruk daripada memprediksi rata-rata uji, meskipun masih lebih baik daripada persistence.
- **R² tertinggi pada perbandingan utama adalah 0,0827.** Pada sampel uji ini, error kuadrat SVR sekitar 8,27% lebih rendah daripada prediksi konstan rata-rata target uji. Hasil tersebut tidak menetapkan batas kemampuan semua model atau fitur yang mungkin.

Tabel di atas hanya memuat eksperimen utama dengan 16 fitur. Pembanding terpisah pada §7.1, Linear Regression lima fitur, menghasilkan RMSE t+1 lebih rendah, 1,9945 m/s, dengan R² 0,0916 pada 365 tanggal target uji yang sama. Karena itu, SVR tidak disebut sebagai model terbaik di seluruh eksperimen.

### 6.2 Hyperparameter final

| Model | Konfigurasi terbaik | RMSE validasi 2022 |
|---|---|---|
| SVR | C = 1, ε = 0,01, γ = scale | 2,0187 |
| Fine Tree | `max_depth` = 5, `min_samples_leaf` = 8 | 2,0325 |
| Random Forest | `n_estimators` = 300, `max_depth` = 20, `min_samples_leaf` = 4, `max_features` = sqrt | 1,9725 |

Random Forest memiliki RMSE validasi terbaik, tetapi keunggulan itu tidak berlanjut ke test: pada 2023 SVR justru lebih baik (2,0042 versus 2,0089 m/s). Ini contoh klasik bahwa peringkat model pada satu tahun validasi tidak otomatis berlaku pada tahun berikutnya.

### 6.3 Feature importance

Permutation importance dihitung pada SVR, model dengan RMSE test terendah dalam perbandingan utama 16 fitur, menggunakan `n_repeats=30`, `random_state=42`, dan `scoring="neg_root_mean_squared_error"` pada test 2023. Nilainya adalah rata-rata kenaikan RMSE dalam m/s saat satu kolom diacak, relatif terhadap RMSE SVR tanpa pengacakan. Standar deviasi mengukur variasi antaracak pada sampel yang sama, bukan interval kepercayaan untuk tahun lain. Impurity importance berasal dari Random Forest dan koefisien berasal dari LR; ketiganya bukan ukuran dengan skala yang setara.

| Peringkat | Fitur | Permutation importance (mean ± std) | RF impurity | Koefisien LR (setelah scaling) |
|---|---|---|---|---|
| 1 | `wind_dir_sin` | 0,0381 ± 0,0156 | 0,0644 | −0,2174 |
| 2 | `wind_dir_cos` | 0,0312 ± 0,0139 | 0,0682 | −0,2522 |
| 3 | `doy_cos` | 0,0306 ± 0,0162 | 0,1041 | 0,5544 |
| 4 | `temperature_50m` | 0,0262 ± 0,0082 | 0,0612 | 0,3897 |
| 5 | `relative_humidity` | 0,0131 ± 0,0072 | 0,0873 | −0,2206 |
| 6 | `wind_speed_lag4` | 0,0115 ± 0,0044 | 0,0481 | −0,0055 |
| 7 | `pressure` | 0,0113 ± 0,0049 | 0,0859 | −1,0300 |
| 8 | `wind_speed_lag0` | 0,0080 ± 0,0107 | 0,1293 | 1,6086 |

![Feature importance](results/figures/fig_feature_importance.png)
*Gambar 7. Fitur teratas menurut permutation importance SVR, model dengan RMSE uji terendah pada perbandingan utama 16 fitur.*

Catatan interpretasi:

- **Dua komponen arah angin memiliki permutation mean tertinggi pada SVR di uji 2023**, diikuti `doy_cos` dan temperatur. Ini peringkat untuk model dan sampel evaluasi tersebut, bukan ukuran pengaruh fisik atau peringkat universal.
- **Perbandingan dengan paper bersifat kualitatif.** Paper tidak menjelaskan prosedur perhitungan nilai sensitivitasnya; nilai yang dilaporkan hanya importance ternormalisasi. Permutation importance di sini adalah metode berbeda pada tugas berbeda (harian t+1 vs bulanan *same-period*), sehingga klaim “temperatur dominan” hanya dapat dibandingkan secara kualitatif, bukan sebagai perbandingan metode yang setara.
- **`doy_cos` (musim) berada di peringkat ketiga**, masuk akal karena rezim angin di Boulder sangat musiman.
- **Importance negatif berarti pengacakan menurunkan RMSE rata-rata pada sampel ini**, misalnya pada `wind_speed_lag2` (−0,0309 m/s) dan `wind_speed_lag7` (−0,0051 m/s). Penyebabnya tidak ditentukan oleh tabel; korelasi, variasi sampel, dan cara model memakai fitur perlu diperiksa terpisah. Skor per kolom tidak mengukur kontribusi gabungan delapan lag.
- **Sin dan cos arah angin berasal dari satu sudut.** Mengacak satu komponen sambil mempertahankan komponen lain dapat menghasilkan pasangan yang tidak mewakili sudut asli. Sel ini tidak menghitung importance arah melalui pengacakan pasangan secara bersama.
- **Koefisien LR di tabel mengikuti fitur hasil scaling** Min-Max pada latih+validasi, bukan satuan fisik asli. Koefisien regresi tanpa scaling tetap bermakna dalam satuannya sendiri, tetapi tidak dapat langsung dibandingkan dengan koefisien hasil scaling.

### 6.4 Error per musim

RMSE pada test 2023, dipilah menurut musim target (`error_by_season.csv`):

| Musim | SVR | Random Forest | Linear Regression | Fine Tree | Persistence | n |
|---|---|---|---|---|---|---|
| DJF | 2,7290 | 2,8258 | 2,8151 | 2,9944 | 3,6818 | 90 |
| MAM | 2,2758 | 2,1559 | 2,1699 | 2,2919 | 2,7714 | 92 |
| JJA | 0,9051 | 0,9214 | 0,9661 | 1,0743 | 1,2220 | 92 |
| SON | 1,6378 | 1,6529 | 1,7152 | 1,7946 | 2,2415 | 91 |

![Error per musim](results/figures/fig_error_by_season.png)
*Gambar 8. RMSE per musim pada test 2023 untuk keempat model ML dan persistence.*

Musim dingin (DJF) adalah periode tersulit (RMSE SVR 2,7290 m/s) dan musim panas (JJA) yang termudah (0,9051 m/s). Pola ini konsisten dengan variabilitas angin yang lebih besar pada musim dingin. Keempat model ML mengalahkan persistence di keempat musim, dengan keunggulan SVR terbesar pada DJF (0,9528 m/s) dan terkecil pada JJA (0,3169 m/s). Peringkat antar model ML sendiri tidak stabil: SVR terbaik pada DJF, JJA, dan SON, tetapi pada MAM Random Forest (2,1559) dan Linear Regression (2,1699) lebih baik daripada SVR (2,2758).

### 6.5 Error per level kecepatan angin

RMSE pada test 2023, dipilah menurut tertile kecepatan angin target (`error_by_level.csv`):

| Level | SVR | Random Forest | Linear Regression | Fine Tree | Persistence | n |
|---|---|---|---|---|---|---|
| Rendah | 1,5084 | 1,8936 | 1,9098 | 2,0014 | 2,2903 | 122 |
| Sedang | 0,7776 | 1,0283 | 0,9996 | 1,2582 | 1,6524 | 121 |
| Tinggi | 3,0237 | 2,7275 | 2,7671 | 2,8762 | 3,5654 | 122 |

![Error per level](results/figures/fig_error_by_level.png)
*Gambar 9. RMSE per tertile kecepatan angin target untuk keempat model ML dan persistence.*

Error absolut SVR terbesar terjadi pada tertile kecepatan angin tinggi (RMSE 3,0237 m/s). Pada kelompok ini Random Forest (2,7275), Linear Regression (2,7671), dan Fine Tree (2,8762) memiliki RMSE lebih rendah daripada SVR, kebalikan dari peringkat pada tertile rendah dan sedang. Pada level rendah dan sedang, selisih RMSE persistence terhadap SVR masing-masing 0,7818 m/s dan 0,8748 m/s.

Level ditentukan dari kuantil target aktual 2023 untuk analisis setelah kejadian, bukan kategori yang sudah diketahui saat ramalan diterbitkan. Hasil ini belum menyediakan aturan memilih model untuk hari esok. Penelitian juga tidak mengukur keluaran daya turbin; rata-rata kecepatan angin harian tidak langsung menentukan daya atau kerugian operasional tanpa model turbin dan data yang sesuai.

### 6.6 Visualisasi prediksi pada test

![Time series prediksi](results/figures/fig_test_timeseries.png)
*Gambar 10. Nilai aktual t+1, prediksi SVR, dan persistence pada sampel uji 2023. Sumbu waktu memakai tanggal fitur t, sehingga tanggal terakhir di sumbu adalah sehari sebelum tanggal target terakhir.*

![Scatter prediksi](results/figures/fig_test_scatter.png)
*Gambar 11. Prediksi SVR versus aktual dengan garis 1:1.*

![Residual](results/figures/fig_residuals.png)
*Gambar 12. Distribusi residual SVR (predicted − actual).*

Rata-rata residual adalah −0,2546 m/s dengan standar deviasi 1,9907 m/s: prediksi SVR lebih rendah daripada aktual secara rata-rata pada tahun uji. Scatter pada Gambar 11 menunjukkan kesalahan pada nilai ekstrem. Statistik ini tidak menentukan sendiri penyebab bias atau membenarkan koreksi yang ditentukan dari test.

---

## 7. Diskusi

### 7.1 Mengapa R² turun drastis?

Pada eksperimen utama 16 fitur, R² tertinggi untuk t+1 adalah 0,0827; pada pembanding LR lima fitur, R²-nya 0,0916. Replikasi bulanan mencapai 0,4819, sedangkan paper melaporkan 0,97. Selisih replikasi dan perubahan tugas perlu dibedakan.

**Replication gap (0,97 → 0,4819).** Paper melaporkan R² 0,97, sedangkan replikasi bulanan studi ini mencapai 0,4819. Selisih ini bukan akibat peralihan ke tugas harian, karena keduanya bulanan *same-period*. Perbedaan fitur pada §3.4, pembagian bulan, agregasi, dan konfigurasi model belum dapat dipisahkan pengaruhnya. Dalam 1.000 split pada data proyek, maksimum R² teramati adalah 0,9160. Eksperimen tersebut tidak mengidentifikasi penyebab selisih dengan paper.

**Perbandingan tugas di dalam proyek.** Angka 0,4819 di §5 berasal dari split bulanan acak 70/15/15. Dekomposisi menggunakan batas tahun yang sama untuk semua setup (latih 2019–2021, validasi 2022, uji 2023), sehingga skor LR bulanan menjadi 0,4885. Ada empat setup dan satu baris tambahan SVR untuk menghubungkan tabel dengan eksperimen utama. Perbandingan LR lima fitur dari bulanan *same-period* sampai harian t+1 menghasilkan R² 0,4885 → 0,2694 → 0,0916. Baris SVR 16 fitur bukan perubahan horizon saja karena algoritma dan fiturnya juga berbeda. Semua model dekomposisi di-fit pada gabungan latih+validasi; hasilnya ada di `results/task_decomposition.csv`.

| Setup | Fitur | Model | n uji | R² | RMSE (m/s) |
|---|---:|---|---:|---:|---:|
| Bulanan *same-period* | 5 | LR | 12 | 0,4885 | 0,3835 |
| Harian *same-period* | 5 | LR | 365 | 0,2694 | 1,7887 |
| Harian t+1 | 5 | LR | 365 | 0,0916 | 1,9945 |
| Harian t+1 | 16 | LR | 365 | 0,0615 | 2,0272 |
| Harian t+1 | 16 | SVR | 365 | 0,0827 | 2,0042 |

Dari bulanan *same-period* ke harian *same-period*, R² LR turun dari 0,4885 ke 0,2694. Agregasi bulanan menghaluskan variasi, tetapi perbandingan ini juga mengubah jumlah observasi latih/uji dan sebaran fitur serta target. Hasilnya tidak mengisolasi pengaruh penghalusan saja, dan tidak menjelaskan skor paper.

Dari harian *same-period* ke harian t+1 dengan lima fitur, R² turun dari 0,2694 ke 0,0916. Algoritma dan nama fitur sama, tetapi untuk suatu tanggal target, t+1 hanya boleh memakai cuaca hari sebelumnya, bukan cuaca pada hari target. Keduanya dinilai pada 365 tanggal target uji yang sama; pergeseran target dan penyaringan nilai kosong dapat mengubah contoh yang tersedia saat pelatihan.

Di antara konfigurasi t+1 pada tabel ini, LR lima fitur menghasilkan RMSE terendah (1,9945 m/s), diikuti SVR 16 fitur (2,0042) dan LR 16 fitur (2,0272). Perbandingan lima dan 16 fitur bukan ablasi lag yang terkontrol: arah dalam derajat diganti sin/cos, fitur kalender dan riwayat angin ditambahkan, serta kebutuhan lag membuang contoh awal saat pelatihan. Hasil yang aman adalah bahwa konfigurasi 16 fitur belum memperbaiki RMSE LR pada uji 2023, bukan bahwa lag pasti tidak berguna atau seluruh *feature engineering* gagal.

### 7.2 Apakah model non-linear mengungguli Linear Regression?

Pada perbandingan utama 16 fitur, SVR (2,0042 m/s) dan Random Forest (2,0089) mencatat RMSE masing-masing sekitar 1,1% dan 0,9% lebih rendah daripada LR (2,0272), sementara Fine Tree lebih tinggi. Ini perbedaan teramati pada 2023. Tanpa uji perbedaan error atau interval ketidakpastian yang memperhitungkan ketergantungan waktu, belum dapat disimpulkan apakah keunggulan itu signifikan atau bertahan pada tahun lain. Pada pembanding lima fitur, LR justru mencatat RMSE t+1 terendah dalam tabel dekomposisi. Eksperimen ini belum menunjukkan keunggulan umum model non-linear atas LR.

### 7.3 Apakah ML mengalahkan persistence?

**Ya, berdasarkan RMSE uji 2023**, untuk keempat model ML dengan 16 fitur, di keempat musim dan ketiga level target. Klaim ini dapat diperiksa pada `results/error_by_season.csv` dan `results/error_by_level.csv`: RMSE persistence selalu yang tertinggi dalam setiap kelompok, termasuk ketika dibandingkan dengan Fine Tree. Namun, pernyataan itu tidak berlaku untuk semua metrik: pada level rendah, MAE persistence lebih kecil daripada MAE LR, RF, dan Fine Tree.

Reduksi RMSE SVR sebesar 23,74% menunjukkan perbaikan atas aturan memakai kecepatan hari ini untuk meramal besok. R² 0,0827 tetap rendah karena menggunakan pembanding lain, yaitu prediksi konstan rata-rata target uji. Rata-rata uji tersebut baru diketahui setelah tahun uji berakhir, sehingga bukan baseline ramalan yang tersedia sebelumnya. RMSE SVR 2,0042 m/s masih perlu dinilai terhadap kebutuhan aplikasi, biaya kesalahan, dan ketidakpastian. Penelitian ini belum menentukan ambang error yang dapat diterima untuk penjadwalan pembangkit.

### 7.4 Mengapa hasil berbeda dari paper?

Replikasi mencapai R² LR 0,4819, bukan 0,97, dan urutan SVR serta Fine Tree berbeda dari paper. Studi ini menetapkan sendiri pembagian bulan dengan seed 42, grid hyperparameter, penempatan scaler hanya pada bagian latih, dan aturan agregasi. Kesetaraan seluruh keputusan tersebut dengan eksperimen paper belum dapat diverifikasi. Perbedaan arah angin bulanan juga menunjukkan bahwa input belum identik. Karena itu, selisih hasil dilaporkan sebagai masalah replikasi yang belum terselesaikan, bukan bukti kesalahan paper atau akibat pasti dari split tertentu. Terpisah dari masalah replikasi, skor regresi bulanan *same-period* tidak dapat langsung dipakai sebagai tolok ukur peramalan harian t+1.

### 7.5 Implikasi praktis

- Pada SVR dan uji 2023, pengacakan komponen arah angin dan `doy_cos` memberi kenaikan RMSE lebih besar daripada pengacakan temperatur. Temuan ini perlu diperiksa pada periode lain dan dengan pengacakan fitur berkelompok.
- LR tetap menjadi pembanding penting: konfigurasi lima fiturnya mencatat RMSE t+1 terendah pada tabel dekomposisi. Eksperimen belum menunjukkan bahwa kompleksitas tambahan selalu memberi manfaat.
- Error absolut terbesar pada kelompok target tinggi dan musim dingin layak menjadi fokus evaluasi berikutnya. Manfaat penambahan data NWP atau resolusi per jam belum diuji di sini.
- RF mencatat RMSE lebih rendah daripada SVR pada kelompok target tinggi yang diketahui setelah kejadian. Temuan ini belum menjadi aturan pemilihan model sebelum target diamati.

---

## 8. Keterbatasan

1. **Satu lokasi, lima tahun.** Hasil tidak dapat digeneralisasi ke situs lain atau periode lain; 2023 adalah satu-satunya tahun uji.
2. **Resolusi harian.** Rata-rata harian menghilangkan dinamika intra-hari yang relevan untuk operasi turbin.
3. **Tanpa data prakiraan cuaca (NWP).** Fitur hanya berasal dari observasi masa lalu; model tidak memiliki informasi tentang kondisi sinoptik yang akan datang.
4. **Tanpa interval ketidakpastian.** Semua metrik bersifat titik; tidak ada interval prediksi.
5. **Presipitasi jarang dan hampir selalu nol**, sehingga kontribusinya sulit diukur dan permutation importance-nya mendekati nol (−0,0004).
6. **Asumsi stasioneritas** antar tahun; perubahan rezim angin tidak dimodelkan.
7. **Replikasi bulanan memakai 9 observasi uji**, sehingga R² sangat tidak stabil dan urutan model sensitif terhadap pemilihan sampel.
8. **Cacat data sumber.** 2019-08 kehilangan 60 menit dan menduplikasi 60 menit lain; 2021-05 dan 2023-03 sedikit di bawah jumlah menit ekspektasi; sentinel `-99999` tidak tercantum pada protokol awal dan ditemukan saat audit. `data_quality.csv` menyimpan jumlah duplikat, menit hilang, dan menit valid per variabel. Aturan sentinel serta batas fisik berada di `scripts/preprocess.py`; CSV kualitas tidak merinci semua kode sentinel.
9. **Grid tuning terbatas.** `n_estimators` Random Forest difiksasi pada 300 dan pencarian dilakukan pada grid kecil dengan tiga fold; hasil dapat berubah dengan pencarian yang lebih luas.
10. **Importance individual, bukan kontribusi kelompok atau kausalitas.** Pengacakan dilakukan per kolom, bukan bersama untuk pasangan arah angin atau kelompok lag. Ketergantungan antarfitur dapat memengaruhi hasil, tetapi bukan penjelasan otomatis bagi importance negatif. Peringkat ini hanya menggambarkan perubahan RMSE model terlatih pada sampel uji yang sama.
11. **Pemilihan model untuk analisis berdasarkan test.** Sel 57 menggunakan RMSE 2023 untuk memilih model yang dijelaskan. Walaupun test tidak dipakai untuk fitting atau tuning hiperparameter, tahun itu bukan uji independen tambahan bagi pemenang yang baru dipilih. Klaim keunggulan pada tahun lain memerlukan evaluasi baru.
12. **Belum ada uji signifikansi selisih antarmodel atau validasi operasional.** Penelitian melaporkan perbedaan metrik titik, tanpa mengukur biaya penjadwalan, keluaran daya, atau batas error yang dapat diterima oleh operator.

---

## 9. Kesimpulan

1. **Peringkat bergantung pada konfigurasi dan tahun evaluasi.** LR mencatat RMSE terendah pada replikasi bulanan (0,4923 m/s). Pada perbandingan utama t+1 dengan 16 fitur, SVR terendah (2,0042 m/s), tetapi pembanding LR lima fitur menghasilkan RMSE t+1 lebih rendah (1,9945 m/s). SVR bukan pemenang seluruh eksperimen, dan peringkat uji 2023 belum membuktikan keunggulan pada tahun lain.
2. **RF kompetitif, tetapi belum terbukti unggul secara umum.** RMSE uji RF 2,0089 m/s hanya 0,0046 m/s di atas SVR. RF memiliki RMSE validasi terendah (1,9725 m/s) dan RMSE terendah pada kelompok target tinggi di uji 2023. Signifikansi serta kestabilan selisih antarmodel belum diuji.
3. **Pada SVR uji 2023, komponen arah dan kalender mendapat permutation mean tertinggi.** Nilainya 0,0381 m/s untuk `wind_dir_sin`, 0,0312 untuk `wind_dir_cos`, dan 0,0306 untuk `doy_cos`, dibanding 0,0262 untuk temperatur. Hasil ini bukan pengukuran pengaruh fisik, importance gabungan, atau bantahan langsung terhadap sensitivitas yang dilaporkan paper pada tugas berbeda.
4. **Perubahan resolusi dan horizon menurunkan skor LR pada perbandingan internal.** Dengan batas tahun kronologis yang sama, R² LR lima fitur berubah dari 0,4885 (bulanan *same-period*) ke 0,2694 (harian *same-period*) dan 0,0916 (harian t+1). Perbandingan ini tidak mengisolasi seluruh perubahan data dan tidak menetapkan penyebab *replication gap* antara 0,97 pada paper dan 0,4819 pada replikasi bulanan.
5. **Keempat model ML 16 fitur menurunkan RMSE terhadap persistence pada uji 2023**, baik secara tahunan maupun pada tiap musim dan level target. Reduksi tahunan 18,14%–23,74% menunjukkan manfaat terhadap baseline tersebut. Klaim ini tidak berlaku untuk semua metrik per kelompok; kelayakan penggunaan untuk keputusan pembangkit belum diuji.

---

## Referensi

Altork, Y. (2025). Comparative analysis of machine learning models for wind speed forecasting: Support vector machines, fine tree, and linear regression approaches. *International Journal of Thermofluids, 27*, 101217. https://doi.org/10.1016/j.ijft.2025.101217

Breiman, L. (2001). Random forests. *Machine Learning, 45*(1), 5–32.

Fisher, N. I. (1993). *Statistical analysis of circular data*. Cambridge University Press.

Hyndman, R. J., & Athanasopoulos, G. (2021). *Forecasting: Principles and practice* (3rd ed.). OTexts.

Jager, D., & Andreas, A. (1996). *NREL National Wind Technology Center (NWTC): M2 Tower; Boulder, Colorado (Data)*. NREL Report No. DA-5500-56489. https://www.osti.gov/biblio/1052222

Jager, D., & Andreas, A. (2014). *NREL National Wind Technology Center (NWTC): M2 Tower; Boulder, Colorado (Data)*. NREL Data Catalog. https://doi.org/10.7799/1052222

---

## Lampiran

### A. Konfigurasi model final

Sumber: `results/best_params.json`.

| Model | Hyperparameter | RMSE validasi 2022 |
|---|---|---|
| SVR | `C` = 1, `epsilon` = 0,01, `gamma` = scale | 2,0186600753618062 |
| Fine Tree | `max_depth` = 5, `min_samples_leaf` = 8 | 2,032548887802719 |
| Random Forest | `n_estimators` = 300, `max_depth` = 20, `min_samples_leaf` = 4, `max_features` = sqrt | 1,9725057460045885 |

### B. Lingkungan dan reproducibility

| Komponen | Versi |
|---|---|
| Python | 3.14.10 |
| numpy | 2.5.5 |
| pandas | 3.1.1 |
| scikit-learn | 1.9.1 |
| matplotlib | 3.11.2 |
| seaborn | 0.13.2 |

- Seed 42 dipakai untuk split bulanan acuan, `KFold` acak pada tuning bulanan, estimator pohon/RF, dan permutation importance. Split utama serta `TimeSeriesSplit` tidak mengacak data; `GridSearchCV` mengevaluasi seluruh grid, bukan mengambil kandidat secara acak. Eksperimen stabilitas split sengaja memakai seed 0–999.
- Split: latih 2019-01-09–2021-12-31 (1.078 baris), validasi 2022 (365), uji 2023 (365).
- Perintah reproduksi: `uv sync`, `uv run python -m scripts.download_data`, `uv run pytest -q`, lalu eksekusi `main.ipynb` dari atas ke bawah.
- Semua angka pada laporan ini berasal dari `results/sanity_check_metrics.csv`, `results/test_metrics.csv`, `results/feature_importance.csv`, `results/error_by_season.csv`, `results/error_by_level.csv`, `results/monthly_split_stability.csv`, `results/monthly_split_stability_summary.csv`, `results/task_decomposition.csv`, `results/best_params.json`, `data/processed/*.csv`, atau output notebook.
