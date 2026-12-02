# Bab 6: Nonlinear Models and Tuning

Bab ini mencakup Sel 41 sampai Sel 54. Isinya adalah protokol tuning untuk SVR, Fine Tree, dan Random Forest, evaluasi validation, refit pada train+validation, penyimpanan hyperparameter, dan tabel metrik final lima model.

<a id="sel-919effe4"></a>

## Sel 41: `919effe4` - Protokol tuning dan refit

**Tipe:** markdown.

**Isi:** heading `## 6. Nonlinear Models and Tuning`, penjelasan bahwa tuning memakai `TimeSeriesSplit(n_splits=3)` di dalam train tanpa shuffling. Konfigurasi terbaik dievaluasi pada validation, lalu model final di-refit pada train+validation dengan pipeline baru (scaler di-fit ulang, bukan memakai scaler train).

**Fungsi:** menetapkan urutan kerja:
1. Tuning hyperparameter hanya pada train, memakai cross-validation berurutan.
2. Konfigurasi terbaik dievaluasi pada validation.
3. Model final di-refit pada train+validation dengan pipeline baru.
4. Hitung metrik akhir per model pada test 2023 tanpa menyetel ulang hiperparameter. Bab 7 memakai hasil uji yang sama untuk menentukan model yang dijelaskan dan merinci error.

**Catatan penting:** validation tidak dipakai untuk memilih hyperparameter. Pemilihan hyperparameter dilakukan oleh `GridSearchCV` di dalam train. Validation adalah cek independen sebelum refit. Ini sedikit berbeda dari sebagian alur machine learning yang memakai validation untuk memilih model, tetapi konsisten dengan protokol yang dijelaskan di design doc.

<a id="sel-b1e28107"></a>

## Sel 42: `b1e28107` - Heading persiapan bersama

**Tipe:** markdown.

**Isi:** heading `### 6.1 Persiapan bersama`.

**Fungsi:** ketiga pencarian berikut memakai data latih dan pembagian waktu yang sama. Perbedaan skor CV berasal dari kandidat model, bukan karena masing-masing diberi periode uji fold yang berbeda.

<a id="sel-7998bf92"></a>

## Sel 43: `7998bf92` - TimeSeriesSplit dan matriks X/y

**Tipe:** code. **Execution count:** 21.

**Tujuan:** menyiapkan cross-validator berurutan dan matriks fitur/target untuk semua model non-linear.

**Dependensi:** Sel 32 (`train`, `val`, `test`), Sel 26 (`FEATURES`), Sel 3 (`TimeSeriesSplit`, `pd`).

**Input:** `train`, `val`, `test`.

**Output:**

- `tscv`: `TimeSeriesSplit(n_splits=3)`.
- `X_train`, `y_train`: 1.078 baris.
- `X_val`, `y_val`: 365 baris.
- `X_test`, `y_test`: 365 baris.
- `X_trainval`, `y_trainval`: 1.443 baris.
- Print ukuran.

**Alur:** buat aturan tiga fold, lalu pisahkan 16 kolom fitur dari target di tiap subset. Sel 45, 47, dan 49 memberi `tscv` hanya data latih; gabungan train+validation baru dipakai untuk refit di Sel 51.

**Detail kode:**

```python
tscv = TimeSeriesSplit(n_splits=3)
```

- `TimeSeriesSplit` membagi data berdasarkan urutan, bukan acak.
- Dengan 1.078 baris dan 3 split, ukuran fold:
  - Fold 1: train 271, validation 269.
  - Fold 2: train 540, validation 269.
  - Fold 3: train 809, validation 269.
- Training window tumbuh, validation selalu di masa depan relatif terhadap training. Tidak ada data masa depan di training.
- `gap=0` berarti tidak ada baris yang sengaja disisihkan di perbatasan fold. Pada dua hari berurutan, nilai angin target terakhir di train sudah diketahui pada akhir hari fitur prediksi berikutnya. Yang tidak boleh terlihat adalah target **berikutnya**. Ukuran fold di atas menghitung baris yang lolos `dropna`, bukan jumlah hari kalender tanpa celah.
- `TimeSeriesSplit` tidak memiliki parameter `shuffle`; ia mengikuti urutan baris, bukan mengurutkan tanggal secara otomatis. Urutan kronologis berasal dari `sup` dan split Sel 32.

```python
X_train, y_train = train[FEATURES], train["target"]
X_val, y_val = val[FEATURES], val["target"]
X_test, y_test = test[FEATURES], test["target"]
X_trainval = pd.concat([X_train, X_val])
y_trainval = pd.concat([y_train, y_val])
print("train/val/test:", len(X_train), len(X_val), len(X_test))
```

- `train[FEATURES]` adalah DataFrame 1.078 x 16.
- `train["target"]` adalah Series 1.078.
- `X_val`, `X_test` sesuai.
- `pd.concat` menumpuk train dan validation. `X_trainval` 1.443 x 16.
- Print: `train/val/test: 1078 365 365`.

**Catatan stateful:** nama `X_train`, `y_train`, `X_val`, `y_val`, `X_test`, `y_test` sudah dipakai di sanity check (Sel 17) dengan arti berbeda. Di sini mereka ditimpa dengan data t+1. Setelah Sel 43, jangan mengira nama itu masih merujuk sanity. Ini adalah salah satu alasan notebook harus dijalankan berurutan dan dibaca dengan hati-hati.

**Mengapa TimeSeriesSplit, bukan KFold:**

- Data time series memiliki autokorelasi. KFold acak bisa menaruh masa depan di training dan masa lalu di validation, menghasilkan estimasi performa yang terlalu optimistis.
- TimeSeriesSplit meniru skenario operasional: training hanya dari masa lalu, validation dari masa depan.
- `KFold(shuffle=True)` di Sel 19 adalah pilihan untuk tuning pada replikasi bulanan. Paper memberi proporsi latih/validasi/uji, bukan penugasan fold tersebut. Jangan memindahkan pengacakan itu ke tugas t+1.

<a id="sel-be8659e4"></a>

## Sel 44: `be8659e4` - Heading SVR

**Tipe:** markdown.

**Isi:** heading `### 6.2 SVR (RBF)`.

**Fungsi:** memperkenalkan kandidat yang memakai jarak antarcontoh. Sel 45 menempatkan scaler di dalam pipeline agar rentang tiap fitur ditentukan hanya oleh bagian latih pada setiap fold.

<a id="sel-7289548f"></a>

## Sel 45: `7289548f` - Grid search SVR

**Tipe:** code. **Execution count:** 22.

**Tujuan:** mencari hyperparameter SVR RBF terbaik dengan TimeSeriesSplit di dalam train.

**Dependensi:** Sel 43 (`tscv`, `X_train`, `y_train`), Sel 3 (`make_pipeline`, `MinMaxScaler`, `SVR`, `GridSearchCV`).

**Input:** `X_train`, `y_train`.

**Output:**

- `svr_pipe`: pipeline scaler + SVR.
- `svr_grid`: grid hyperparameter.
- `svr_search`: GridSearchCV yang sudah di-fit.
- Print best params dan CV RMSE.

**Alur:** untuk tiap kandidat, hitung skala dari bagian latih fold, latih SVR, lalu ukur RMSE pada bagian berikutnya. `GridSearchCV` memilih rata-rata RMSE terkecil dan melatih kembali pipeline dengan konfigurasi itu pada seluruh train.

**Detail kode:**

```python
svr_pipe = make_pipeline(MinMaxScaler(feature_range=(-1, 1)), SVR(kernel="rbf"))
```

- Pipeline memastikan scaler di-fit di dalam setiap fold CV, bukan di seluruh train sebelum CV. Ini mencegah leakage scaler.
- `SVR(kernel="rbf")`: Support Vector Regression dengan kernel radial basis function. RBF cocok untuk hubungan non-linear dan interaksi antar fitur.
- `feature_range=(-1, 1)` mengikuti paper dan memberi rentang simetris.

```python
svr_grid = {
    "svr__C": [0.1, 1, 10, 100],
    "svr__gamma": ["scale", 0.01, 0.1],
    "svr__epsilon": [0.01, 0.1, 0.5],
}
```

- Prefix `svr__` karena step pipeline bernama `svr`.
- `C`: penalti untuk penyimpangan di luar pita toleransi. `C` lebih besar memberi penalti lebih berat; lebar toleransi bebas penalti ditentukan oleh `epsilon`, bukan `C`.
- `gamma`: mengatur jangkauan pengaruh sebuah contoh. Untuk `gamma="scale"`, SVR memakai `1 / (n_features * X.var())` pada fitur hasil scaling di data fit. Gamma kecil memberi kernel lebih lebar; gamma besar membuat pengaruh relatif lebih lokal.
- `epsilon`: batas simpangan di kedua sisi prediksi yang tidak dipenalti oleh fungsi loss, dalam satuan target (m/s). Error di dalam pita ini tetap dihitung saat mengevaluasi RMSE.
- Total kandidat: 4 x 3 x 3 = 36. Ada 108 fit untuk tiga fold dan satu fit tambahan untuk konfigurasi terpilih pada seluruh train.

```python
svr_search = GridSearchCV(svr_pipe, svr_grid, cv=tscv,
                          scoring="neg_root_mean_squared_error", n_jobs=-1)
svr_search.fit(X_train, y_train)
```

- `cv=tscv`: TimeSeriesSplit, bukan KFold.
- `scoring="neg_root_mean_squared_error"`: maximize negative RMSE.
- `n_jobs=-1`: paralelkan kandidat dan fold.
- `fit` pada train. Validation dan test tidak terlihat.
- Setelah fit, `best_estimator_` adalah pipeline yang di-fit ulang pada seluruh train dengan parameter terbaik. `best_score_` adalah mean CV score terbaik.

```python
print("SVR best:", svr_search.best_params_, "| CV RMSE", round(-svr_search.best_score_, 4))
```

- `best_params_` berisi parameter terbaik.
- `best_score_` negatif; `-best_score_` adalah RMSE.
- Output: C=1, epsilon=0.01, gamma=scale, CV RMSE 2.2172.

**Hasil eksekusi:**

```
SVR best: {'svr__C': 1, 'svr__epsilon': 0.01, 'svr__gamma': 'scale'} | CV RMSE 2.2172
```

**Interpretasi:**

- C=1 bukan nilai ekstrem (0.1 atau 100). Model tidak memilih kompleksitas maksimum.
- `epsilon=0.01` adalah toleransi terkecil yang dicoba. Kombinasinya dengan `C=1` dan `gamma="scale"` mendapat rata-rata RMSE fold terendah; hasil grid ini bukan pengukuran tingkat noise data.
- gamma="scale" adalah default yang menyesuaikan skala data. Grid tidak memilih gamma tetap.
- CV RMSE 2.2172 merangkum tiga fold pada periode latih. RMSE 2.0187 (validasi) dan 2.0042 (uji) berasal dari tahun lain dan model dengan lebih banyak data fit. Selisih ini tidak dapat diatribusikan ke ukuran latih saja.
- Grid search memilih konfigurasi berdasarkan rata-rata 3 fold. Konfigurasi itu belum tentu optimal untuk validation atau test.

**Catatan:**

- `SVR` tidak memiliki `random_state` karena deterministik.
- Scaler di dalam pipeline di-fit ulang per fold. Ini penting. Jika scaler di-fit di luar CV, fold validation bisa bocor.
- `n_jobs=-1` diberikan ke `GridSearchCV`, bukan ke `SVR`. Yang dijalankan paralel di sini adalah fit untuk pasangan kandidat dan fold.
- Grid tidak mencakup `gamma=1`, meskipun design doc menyebutkannya. Yang didokumentasikan adalah kode aktual, bukan design. Jika ingin memperluas grid, ubah kode dan catat hasilnya.

<a id="sel-49501c32"></a>

## Sel 46: `49501c32` - Heading Fine Tree

**Tipe:** markdown.

**Isi:** heading `### 6.3 Fine Tree`.

**Fungsi:** memperkenalkan satu pohon regresi sebagai pembanding SVR dan hutan pohon. Istilah *Fine Tree* mengikuti paper; seberapa dalam pohon yang benar-benar dipilih ditentukan oleh CV di Sel 47.

<a id="sel-5d085f5c"></a>

## Sel 47: `5d085f5c` - Grid search Fine Tree

**Tipe:** code. **Execution count:** 23.

**Tujuan:** mencari kedalaman dan ukuran daun terbaik untuk DecisionTreeRegressor.

**Dependensi:** Sel 43 (`tscv`, `X_train`, `y_train`), Sel 3 (`DecisionTreeRegressor`, `GridSearchCV`, `RANDOM_STATE`).

**Input:** `X_train`, `y_train`.

**Output:**

- `tree_grid`: grid hyperparameter.
- `tree_search`: GridSearchCV yang sudah di-fit.
- Print best params dan CV RMSE.

**Alur:** coba setiap pasangan kedalaman maksimum dan jumlah minimum contoh per daun pada tiga fold kronologis yang sama dengan SVR. Model terpilih diteruskan ke Sel 51; angka yang dicetak di sini belum memakai validasi 2022.

**Detail kode:**

```python
tree_grid = {"max_depth": [None, 5, 10, 20], "min_samples_leaf": [1, 2, 4, 8]}
```

- `max_depth`: kedalaman maksimum tree. `None` berarti tree tumbuh sampai daun murni atau batas lain.
- `min_samples_leaf`: jumlah minimum sampel di daun. Nilai lebih besar mengurangi overfitting.
- Total kandidat: 4 x 4 = 16. Ada 48 fit antar-fold dan satu refit pada seluruh train.

```python
tree_search = GridSearchCV(DecisionTreeRegressor(random_state=RANDOM_STATE), tree_grid, cv=tscv,
                           scoring="neg_root_mean_squared_error", n_jobs=-1)
tree_search.fit(X_train, y_train)
```

- `DecisionTreeRegressor(random_state=42)`: seed untuk pemilihan split fitur saat ada ties.
- Tidak ada scaling karena tree tidak sensitif skala.
- `cv=tscv`, `scoring` neg RMSE, `n_jobs=-1`.
- `fit` pada train.

```python
print("Fine Tree best:", tree_search.best_params_, "| CV RMSE", round(-tree_search.best_score_, 4))
```

- Output: max_depth=5, min_samples_leaf=8, CV RMSE 2.3891.

**Hasil eksekusi:**

```
Fine Tree best: {'max_depth': 5, 'min_samples_leaf': 8} | CV RMSE 2.3891
```

**Interpretasi:**

- CV memilih kedalaman maksimum 5 dan minimal 8 contoh per daun. Keduanya membatasi ukuran pohon. Sel ini mencetak konfigurasi pemenang, bukan skor setiap kandidat; dari output ini saja kita tidak tahu seberapa jauh pohon tanpa batas tertinggal.
- CV RMSE 2.3891 adalah yang tertinggi di antara tiga model non-linear. Fine Tree memang lebih lemah dari SVR dan RF pada data ini.
- Validation RMSE 2.0325 dan test 2.1515. Test lebih buruk, tetapi masih mengalahkan persistence.
- R2 test -0.0570, artinya Fine Tree lebih buruk dari rata-rata test, meskipun lebih baik dari persistence. Ini penting untuk dilaporkan apa adanya.

**Catatan:**

- `max_depth=5` dengan 16 fitur dan 1.078 baris cukup dangkal. Model mungkin underfit, tetapi itulah yang dipilih CV.
- `min_samples_leaf=8` mengurangi variansi.
- Tree tidak memakai `max_features`; semua fitur dipertimbangkan di setiap split.
- Seed mengendalikan pengacakan urutan fitur yang diperiksa saat mencari split. Jika beberapa split sama baiknya, pilihan split bisa mengubah struktur pohon. Ini bukan pengacakan urutan hari pada data.

<a id="sel-9146558b"></a>

## Sel 48: `9146558b` - Heading Random Forest dan catatan n_jobs

**Tipe:** markdown.

**Isi:** heading `### 6.4 Random Forest`, dan catatan bahwa `n_jobs=1` pada `GridSearchCV` karena estimator RF sudah paralel, untuk menghindari oversubscription.

**Fungsi:** menjelaskan keputusan paralelisasi. RF memakai `n_jobs=-1` untuk paralel antar-tree. Jika GridSearchCV juga `n_jobs=-1`, akan ada dua lapis paralel yang berebut CPU. Di mesin dengan core terbatas, ini bisa memperlambat, bukan mempercepat.

<a id="sel-f96259c7"></a>

## Sel 49: `f96259c7` - Grid search Random Forest

**Tipe:** code. **Execution count:** 24.

**Tujuan:** mencari konfigurasi Random Forest terbaik dengan TimeSeriesSplit.

**Dependensi:** Sel 43 (`tscv`, `X_train`, `y_train`), Sel 3 (`RandomForestRegressor`, `GridSearchCV`, `RANDOM_STATE`).

**Input:** `X_train`, `y_train`.

**Output:**

- `rf_grid`: grid hyperparameter.
- `rf_search`: GridSearchCV yang sudah di-fit.
- Print best params dan CV RMSE.

**Alur:** evaluasi satu pasangan kandidat/fold pada satu waktu. Di dalam tiap fit, RF melatih pohon secara paralel. Setelah membandingkan skor ketiga fold, pencarian melatih hutan terpilih pada seluruh train.

**Detail kode:**

```python
rf_grid = {
    "n_estimators": [300],
    "max_depth": [None, 10, 20],
    "min_samples_leaf": [1, 2, 4],
    "max_features": ["sqrt", 1.0],
}
```

- `n_estimators`: jumlah pohon, tetap 300 pada semua kandidat. Karena tidak ada nilai lain di grid, Sel 49 tidak menguji apakah 300 adalah jumlah yang optimal.
- `max_depth`: [None, 10, 20].
- `min_samples_leaf`: [1, 2, 4].
- `max_features`: ["sqrt", 1.0]. "sqrt" = sqrt(16) = 4 fitur per split; 1.0 = semua 16 fitur.
- Total kandidat: 1 x 3 x 3 x 2 = 18. Ada 54 fit untuk CV, lalu satu refit konfigurasi terpilih.

```python
rf_search = GridSearchCV(
    RandomForestRegressor(random_state=RANDOM_STATE, n_jobs=-1),
    rf_grid, cv=tscv, scoring="neg_root_mean_squared_error", n_jobs=1,
)
rf_search.fit(X_train, y_train)
```

- `RandomForestRegressor(random_state=42, n_jobs=-1)`: paralel antar-tree.
- `GridSearchCV(..., n_jobs=1)`: satu kandidat/fold pada satu waktu, agar tidak oversubscribe.
- `cv=tscv`, `scoring` neg RMSE.
- Fit pada train.

```python
print("Random Forest best:", rf_search.best_params_, "| CV RMSE", round(-rf_search.best_score_, 4))
```

- Output: n_estimators=300, max_depth=20, max_features=sqrt, min_samples_leaf=4, CV RMSE 2.1162.

**Hasil eksekusi:**

```
Random Forest best: {'max_depth': 20, 'max_features': 'sqrt', 'min_samples_leaf': 4, 'n_estimators': 300} | CV RMSE 2.1162
```

**Interpretasi:**

- RF memilih depth 20, leaf 4, max_features sqrt. Ini konfigurasi yang cukup kompleks tetapi masih diregularisasi.
- `max_features="sqrt"` mengurangi korelasi antar-tree dan biasanya meningkatkan generalisasi.
- CV RMSE 2.1162 adalah yang terbaik di antara tiga model non-linear. Validation RMSE 1.9725 juga terbaik.
- Di uji 2023, RF mencatat RMSE 2.0089 m/s dan SVR 2.0042 m/s. Selisih dari [nilai sebelum pembulatan](../../results/test_metrics.csv) adalah 0.0046 m/s. Pada validasi 2022 urutannya terbalik.

**Catatan:**

- `n_estimators=300` bukan hasil tuning, tetapi nilai tetap. Ini mengurangi waktu dan menghindari grid yang terlalu besar.
- `n_jobs=-1` pada RF bisa menghabiskan semua core. Jika menjalankan notebook di mesin dengan RAM terbatas, pertimbangkan `n_jobs=2` atau `n_jobs=4`.
- Outer `GridSearchCV` `n_jobs=1` tidak berarti RF tidak paralel; RF tetap paralel di dalam setiap fit.
- `max_features=1.0` berarti semua fitur, yang membuat tree lebih berkorelasi. Grid memilih sqrt.

<a id="sel-22d3126f"></a>

## Sel 50: `22d3126f` - Heading evaluasi dan refit

**Tipe:** markdown.

**Isi:** heading `### 6.5 Validation, refit train+validation, evaluasi test`.

**Fungsi:** menandai peralihan dari memilih hiperparameter di train ke dua pengukuran: model yang di-fit pada train memprediksi 2022; salinan yang dilatih ulang hingga akhir 2022 memprediksi 2023.

<a id="sel-f99466ab"></a>

## Sel 51: `f99466ab` - Validasi, clone, refit, test

**Tipe:** code. **Execution count:** 25.

**Tujuan:** mengevaluasi model terbaik pada validation, membuat salinan yang di-fit pada train+validation, mengevaluasi test, dan menyimpan model final.

**Dependensi:** Sel 45, 47, dan 49 (tiga objek pencarian), Sel 43 (matriks validasi, train+validation, dan uji), Sel 38 (`final_models` berisi LR), Sel 34 (`add_result`), Sel 3 (`clone`, `mean_squared_error`, `np`).

**Input:** hasil grid search dan matriks data.

**Output:**

- `svr_final`, `tree_final`, `rf_final`: model yang di-fit pada train+validation.
- `svr_val_rmse`, `tree_val_rmse`, `rf_val_rmse`.
- Baris SVR, Fine Tree, RF di `results`.
- `final_models` diperbarui.
- Print validation RMSE.

**Alur:** untuk setiap pencarian, prediksi validasi dari model yang hanya melihat train. Latih salinan baru pada train+validation, prediksi test, dan tambahkan metrik uji ke `results`. Ketiga model final tetap di memori untuk analisis fitur dan error.

**Detail kode:**

```python
def evaluate_search(name, search):
    val_rmse = float(np.sqrt(mean_squared_error(y_val, search.best_estimator_.predict(X_val))))
    final = clone(search.best_estimator_).fit(X_trainval, y_trainval)
    add_result(name, y_test, final.predict(X_test))
    print(f"{name}: validation RMSE {val_rmse:.4f}")
    return final, val_rmse
```

- `search.best_estimator_`: estimator terbaik yang sudah di-fit ulang oleh `GridSearchCV` pada seluruh train. Untuk SVR ini adalah pipeline scaler + model; untuk Fine Tree dan RF ini estimator pohon langsung, tanpa scaler.
- `predict(X_val)`: mengukur hasil validasi sebelum contoh 2022 dilibatkan dalam pelatihan. Pipeline SVR menerapkan scaler dari train tanpa memanggil `fit` lagi.
- `val_rmse`: RMSE validation.
- `clone(search.best_estimator_)`: estimator baru dengan hiperparameter sama tetapi tanpa hasil pelatihan.
- `.fit(X_trainval, y_trainval)`: latih salinan pada train+validation. Untuk SVR, langkah ini juga menghitung ulang min/max scaler pada train+validation.
- `add_result(name, y_test, final.predict(X_test))`: prediksi test dan simpan metrik.
- Print validation RMSE.
- Fungsi mengembalikan model terlatih dan angka RMSE validasi. Model disimpan di `final_models`; yang ditulis ke JSON di Sel 53 hanya parameter pilihan dan RMSE validasi, bukan model terlatih.

```python
svr_final, svr_val_rmse = evaluate_search("SVR", svr_search)
tree_final, tree_val_rmse = evaluate_search("Fine Tree", tree_search)
rf_final, rf_val_rmse = evaluate_search("Random Forest", rf_search)
```

- Tiga model dievaluasi dengan urutan yang sama seperti grid search.
- `results` sekarang berisi persistence, LR, SVR, Fine Tree, RF.

```python
final_models.update({"SVR": svr_final, "Fine Tree": tree_final, "Random Forest": rf_final})
sorted(final_models)
```

- `final_models` sebelumnya hanya LR. `update` menambahkan tiga model.
- `sorted(final_models)` menampilkan key terurut: Fine Tree, Linear Regression, Random Forest, SVR.
- Ekspresi terakhir ditampilkan di notebook.

**Hasil:** Sel 51 mencetak RMSE validasi dan menampilkan daftar nama model. RMSE uji masuk ke `results`; kolom uji di tabel berikut dicocokkan dengan [test_metrics.csv](../../results/test_metrics.csv) yang ditulis Sel 54.

| Model | Validation RMSE | Test RMSE |
|---|---:|---:|
| SVR | 2.0187 | 2.0042 |
| Fine Tree | 2.0325 | 2.1515 |
| Random Forest | 1.9725 | 2.0089 |

**Interpretasi:**

- RF memiliki validation RMSE terbaik, 1.9725. SVR 2.0187, Fine Tree 2.0325.
- Di test, SVR terbaik 2.0042, RF 2.0089, Fine Tree 2.1515. Urutan validation dan test berbeda untuk SVR/RF, tetapi selisihnya kecil.
- Validation dan test sama-sama 365 baris, tetapi tahun berbeda. Perbedaan performa bisa berasal dari variasi antar-tahun, bukan hanya model.
- LR validation 2.0148 (dari Sel 38) berada di antara SVR dan RF. LR test 2.0272. Model linear tetap kompetitif.
- RMSE Fine Tree naik dari 2.0325 pada validasi menjadi 2.1515 pada uji. Satu pasangan tahun belum cukup untuk menyimpulkan kestabilan model secara umum.

**Mengapa clone, bukan refit `best_estimator_` langsung:**

- `best_estimator_` sudah fit pada train. Refit langsung pada train+validation sebenarnya bisa dilakukan untuk beberapa model, tetapi pipeline dan scaler akan menyimpan state lama sampai `fit` menimpanya. `clone` memastikan objek baru, parameter sama, tanpa state.
- `clone` juga menghindari kebingungan jika `best_estimator_` adalah objek yang dipakai di tempat lain.
- Untuk pipeline, `clone` menyalin step dan parameter, lalu `fit` akan fit ulang scaler dan estimator.

**Catatan:**

- `search.best_estimator_` di-fit pada seluruh train, bukan hanya fold terakhir. GridSearchCV default `refit=True`.
- Validation RMSE dihitung dari model yang fit pada train, bukan model yang fit pada train+validation. Ini benar untuk evaluasi independen. Setelah refit, validation sudah menjadi bagian training, jadi tidak bisa dipakai sebagai validation lagi.
- Tidak ada tuning berdasarkan test. Mengulang Sel 51 akan menambah lagi tiga entri ke `results`, bukan menggantinya; Sel 54 akan menulis semuanya ke CSV. Untuk membuat ulang tabel final, bangun kembali akumulator Sel 34 dan jalankan sel-sel berikutnya berurutan.
- `final_models` sekarang berisi empat model. Sel 57 mengambil RF dan LR dari dict ini.

<a id="sel-1a1b6330"></a>

## Sel 52: `1a1b6330` - Heading hyperparameter final

**Tipe:** markdown.

**Isi:** heading `### 6.6 Hyperparameter final dan tabel metrik`.

**Fungsi:** memisahkan dua artefak yang sering tertukar: Sel 53 menyimpan konfigurasi dan **RMSE validasi** ke JSON, sedangkan Sel 54 menyimpan **metrik uji** ke CSV.

<a id="sel-eefd2e8e"></a>

## Sel 53: `eefd2e8e` - Simpan hyperparameter ke JSON

**Tipe:** code. **Execution count:** 26.

**Tujuan:** menyimpan hyperparameter terbaik dan validation RMSE ke `results/best_params.json`, lalu mencetaknya.

**Dependensi:** Sel 45, 47, 49 (`svr_search`, `tree_search`, `rf_search`), Sel 51 (ketiga nilai `*_val_rmse`), Sel 3 (`RESULTS_DIR`, `json`).

**Input:** hasil grid search dan validation RMSE.

**Output:**

- `best`: dict tiga model.
- `results/best_params.json`.
- Print JSON.

**Alur:** pasangkan `best_params_` setiap pencarian dengan RMSE validasi 2022 untuk model itu, tulis kamusnya sebagai JSON, lalu cetak isinya. Sel ini tidak menghitung RMSE atau melatih ulang model.

**Detail kode:**

```python
best = {
    "SVR": {"params": svr_search.best_params_, "val_rmse": svr_val_rmse},
    "Fine Tree": {"params": tree_search.best_params_, "val_rmse": tree_val_rmse},
    "Random Forest": {"params": rf_search.best_params_, "val_rmse": rf_val_rmse},
}
```

- Setiap model punya `params` dan `val_rmse`.
- `best_params_` adalah dict parameter pipeline. Untuk SVR, key-nya `svr__C`, `svr__epsilon`, `svr__gamma`.
- LR tidak menjalani pencarian hiperparameter dalam eksperimen ini. RMSE validasinya ditampilkan di Sel 38, bukan di JSON ini.

```python
with open(RESULTS_DIR / "best_params.json", "w") as f:
    json.dump(best, f, indent=2, default=str)
print(json.dumps(best, indent=2, default=str))
```

- `open(..., "w")` menulis file. Path adalah `results/best_params.json`.
- `json.dump` dengan `indent=2` membuat file mudah dibaca.
- `default=str` hanya bekerja bila encoder tidak dapat menulis tipe aslinya (misalnya `np.int64`). Angka pada JSON di bawah tersimpan sebagai angka, bukan string.
- `print(json.dumps(...))` menampilkan isi yang sama.

**Hasil eksekusi:**

```json
{
  "SVR": {
    "params": {
      "svr__C": 1,
      "svr__epsilon": 0.01,
      "svr__gamma": "scale"
    },
    "val_rmse": 2.0186600753618062
  },
  "Fine Tree": {
    "params": {
      "max_depth": 5,
      "min_samples_leaf": 8
    },
    "val_rmse": 2.032548887802719
  },
  "Random Forest": {
    "params": {
      "max_depth": 20,
      "max_features": "sqrt",
      "min_samples_leaf": 4,
      "n_estimators": 300
    },
    "val_rmse": 1.9725057460045885
  }
}
```

**Catatan:**

- File ini adalah artefak reproducibility. Appendix laporan bisa merujuk ke file ini.
- Jika notebook dijalankan ulang dengan grid berbeda, file ditimpa. Tidak ada versioning otomatis.
- `best_params_` tidak menyertakan `kernel="rbf"` karena kernel ditetapkan saat pipeline dibuat, bukan bagian dari grid. Untuk mereproduksi SVR, lihat kode Sel 45 dan `scripts/task_decomposition.py` yang menetapkan `kernel="rbf"`.

<a id="sel-6b35c3ea"></a>

## Sel 54: `6b35c3ea` - Tabel metrik final lima model

**Tipe:** code. **Execution count:** 27.

**Tujuan:** membangun ulang `metrics_df` dari lima hasil, menghitung reduksi terhadap persistence, menyimpan CSV final, dan menampilkan tabel.

**Dependensi:** Sel 34 (`results`), Sel 36 (`persistence_rmse`, `persistence_mae`), Sel 3 (`RESULTS_DIR`, `pd`, `np`).

**Input:** `results` berisi lima baris.

**Output:**

- `metrics_df` final 5 baris.
- `results/test_metrics.csv` final.
- Tampilan tabel.

**Alur:**

1. DataFrame dari `results`.
2. Hitung reduksi RMSE/MAE.
3. Urutkan RMSE, reset index.
4. Simpan CSV.
5. Assertion finite.
6. Assertion RF RMSE < 100.
7. Tampilkan.

**Detail kode:**

```python
metrics_df = pd.DataFrame(results)
metrics_df["RMSE_reduction_pct"] = 100 * (persistence_rmse - metrics_df["RMSE"]) / persistence_rmse
metrics_df["MAE_reduction_pct"] = 100 * (persistence_mae - metrics_df["MAE"]) / persistence_mae
metrics_df = metrics_df.sort_values("RMSE").reset_index(drop=True)
metrics_df.to_csv(RESULTS_DIR / "test_metrics.csv", index=False)
```

- Sama seperti Sel 40, tetapi `results` sekarang berisi lima model.
- CSV menimpa versi intermediate. Versi final inilah yang berlaku.
- Urutan: SVR, RF, LR, Fine Tree, Persistence.

```python
assert np.isfinite(metrics_df[["RMSE", "MSE", "MAE", "R2"]].to_numpy()).all()
assert metrics_df.loc[metrics_df["model"] == "Random Forest", "RMSE"].iloc[0] < 100
```

- Assertion pertama memastikan semua metrik finite. NaN atau inf akan menandakan bug.
- Assertion kedua adalah alarm kasar: RMSE RF sebesar 100 m/s atau lebih jauh di luar skala target pada data ini. Jika gagal, periksa satuan, target, dan prediksi; assertion tidak menentukan sendiri penyebabnya atau menjamin kualitas model jika lolos.
- Assertion ini hanya mengecek RF. Model lain tidak dicek dengan ambang yang sama. Untuk pemeriksaan menyeluruh, lakukan pengecekan serupa untuk semua model.

```python
metrics_df.round(4)
```

- Tampilan tabel.

**Hasil eksekusi:**

| Model | RMSE | MSE | MAE | R2 | Reduksi RMSE (%) | Reduksi MAE (%) |
|---|---:|---:|---:|---:|---:|---:|
| SVR | 2.0042 | 4.0170 | 1.3523 | 0.0827 | 23.7409 | 24.9262 |
| Random Forest | 2.0089 | 4.0355 | 1.4219 | 0.0784 | 23.5648 | 21.0667 |
| Linear Regression | 2.0272 | 4.1096 | 1.4405 | 0.0615 | 22.8665 | 20.0337 |
| Fine Tree | 2.1515 | 4.6288 | 1.5357 | -0.0570 | 18.1394 | 14.7465 |
| Persistence | 2.6282 | 6.9074 | 1.8013 | -0.5774 | 0.0000 | 0.0000 |

**Interpretasi:**

- Di antara empat model ML **dengan 16 fitur**, SVR mencatat RMSE uji terendah, 2.0042 m/s, hanya 0.0046 m/s di bawah RF sebelum pembulatan. Tabel tidak memuat interval ketidakpastian selisih kedua model. LR lima fitur (1.9945 m/s) ada di [Bab 8](08-task-decomposition.md), bukan di tabel utama ini.
- RF terbaik di validation (1.9725), SVR terbaik di test. Ini contoh variasi antar-tahun dan kecilnya perbedaan antar-model.
- LR hanya 0.023 m/s lebih buruk dari SVR dan 0.018 m/s lebih buruk dari RF. Model linear tetap kompetitif. Ini temuan penting: kompleksitas non-linear tidak memberi keuntungan besar.
- Semua model mengalahkan persistence dengan reduksi RMSE 18-24%. Itu klaim utama yang bisa dibuat.
- R² tertinggi pada perbandingan utama adalah 0.0827. Mengalahkan persistence dan menjelaskan sebagian kecil variasi target dapat terjadi sekaligus: R² menggunakan rata-rata target uji, sedangkan reduksi RMSE menggunakan ramalan persistence sebagai pembanding.
- Fine Tree R2 -0.0570, lebih buruk dari rata-rata test, meskipun lebih baik dari persistence. Ini menunjukkan tree yang dipilih CV tidak cukup generalisasi.
- Persistence R2 -0.5774. Baseline ini memang lemah untuk daily mean, meskipun sering kuat untuk wind speed jam-jaman.

**Catatan:**

- File `test_metrics.csv` sekarang berisi lima model. Jika notebook dihentikan sebelum Sel 54, file berisi dua model dari Sel 40.
- `metrics_df` dipakai di Sel 57 untuk memilih model ML terbaik. Karena sudah diurutkan RMSE, baris pertama setelah exclude persistence adalah SVR.
- Kedua assertion bekerja setelah penulisan CSV. Keduanya tidak memeriksa apakah setiap nama model muncul tepat sekali. Saat memeriksa tabel akhir, cocokkan lima nama model beserta jumlah barisnya.
- Reduksi MAE SVR 24.93% lebih besar dari reduksi RMSE 23.74%. Ini berarti SVR memperbaiki error tipikal lebih baik daripada error besar. Error besar masih menjadi masalah, seperti terlihat di analisis level tinggi.
