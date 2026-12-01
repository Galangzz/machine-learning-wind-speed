# Research Model Canvas (RMC)

## Paper Identity

| Komponen | Deskripsi |
|---|---|
| **Title** | Comparative Analysis of Machine Learning Models for Wind Speed Forecasting: Support Vector Machines, Fine Tree, and Linear Regression Approaches |
| **Author** | Yousef Altork |
| **Year** | 2025 |
| **Journal** | International Journal of Thermofluids, Volume 27, 101217 |
| **Publisher** | Elsevier |
| **DOI** | https://doi.org/10.1016/j.ijft.2025.101217 |
| **Research Domain** | Renewable Energy / Wind Speed Forecasting |
| **Research Type** | Comparative Machine Learning Study |

---

## 1. Research Background

Wind speed forecasting merupakan aspek penting dalam sistem energi terbarukan, khususnya untuk mendukung optimalisasi pembangkitan energi angin, pengelolaan wind farm, serta menjaga stabilitas pasokan listrik.

Kecepatan angin dipengaruhi oleh berbagai faktor meteorologi, seperti temperatur udara, tekanan atmosfer, arah angin, kelembapan relatif, dan presipitasi. Hubungan antarvariabel tersebut dapat bersifat kompleks dan non-linear sehingga diperlukan pendekatan berbasis Machine Learning untuk menghasilkan prediksi yang akurat.

Penelitian sebelumnya telah menerapkan berbagai pendekatan statistik dan Machine Learning, tetapi masih terdapat kebutuhan untuk melakukan analisis komparatif terhadap model Machine Learning yang lebih sederhana, ringan, dan dapat diinterpretasikan.

## 2. Research Problem

Permasalahan utama yang diangkat dalam penelitian ini adalah:

- Kecepatan angin dipengaruhi oleh berbagai variabel meteorologi yang memiliki hubungan kompleks.
- Akurasi prediksi kecepatan angin diperlukan untuk mendukung pengelolaan dan optimalisasi energi angin.
- Belum banyak analisis komparatif yang secara sistematis mengevaluasi model Machine Learning sederhana seperti Fine Tree, Support Vector Machine (SVM), dan Linear Regression berdasarkan kondisi meteorologi yang berbeda.
- Diperlukan identifikasi model yang memberikan performa prediksi terbaik berdasarkan metrik evaluasi yang terukur.

## 3. Research Gap

Penelitian ini mengidentifikasi beberapa kesenjangan penelitian:

1. Penelitian terdahulu banyak berfokus pada pendekatan Deep Learning atau model statistik konvensional.
2. Analisis komparatif terhadap model Machine Learning sederhana dan interpretatif masih terbatas.
3. Belum terdapat evaluasi sistematis terhadap performa Fine Tree, SVM, dan Linear Regression menggunakan variabel meteorologi yang sama dalam konteks penelitian ini.
4. Diperlukan pemahaman mengenai trade-off antara kompleksitas model dan akurasi prediksi.

**Research Gap Statement:**

A comparative evaluation of lightweight and interpretable machine learning models for wind speed forecasting under different meteorological conditions remains limited, particularly in assessing their predictive accuracy, reliability, and sensitivity to meteorological variables.

## 4. Research Objectives

Tujuan penelitian ini adalah:

1. Membandingkan performa tiga algoritma Machine Learning, yaitu Support Vector Machine, Fine Tree, dan Linear Regression dalam memprediksi kecepatan angin.
2. Mengidentifikasi model Machine Learning yang memberikan akurasi prediksi terbaik.
3. Mengevaluasi performa model menggunakan RMSE, MSE, MAE, dan R².
4. Menganalisis pengaruh variabel meteorologi terhadap hasil prediksi masing-masing model.
5. Memberikan rekomendasi pemilihan model berdasarkan karakteristik data dan kebutuhan forecasting.

## 5. Research Questions

1. Bagaimana performa SVM, Fine Tree, dan Linear Regression dalam memprediksi kecepatan angin?
2. Algoritma Machine Learning manakah yang menghasilkan akurasi prediksi terbaik?
3. Bagaimana pengaruh variabel meteorologi terhadap hasil prediksi masing-masing model?
4. Bagaimana perbedaan kompleksitas, interpretabilitas, dan akurasi ketiga model tersebut?

## 6. Research Object / Dataset

**Dataset:** National Wind Technology Center (NWTC) - M2 Meteorological Tower.

| Komponen | Keterangan |
|---|---|
| Data Source | National Renewable Energy Laboratory (NREL); NREL Data Catalog DOI [10.7799/1052222](https://doi.org/10.7799/1052222) (paper ref. [35]); laporan 1996 DA-5500-56489 |
| Location | Boulder, Colorado, United States |
| Observation Period | 2019–2023 |
| Data Frequency | Monthly Average |
| Total Observations | 60 data points |
| Data Type | Meteorological Data |
| Target Variable | Wind Speed (m/s) |

### Independent Variables (Features)

| No. | Feature | Description |
|---|---|---|
| 1 | Atmospheric Pressure | Tekanan atmosfer |
| 2 | Ambient Temperature | Temperatur udara |
| 3 | Wind Direction | Arah angin |
| 4 | Relative Humidity | Kelembapan relatif |
| 5 | Precipitation | Presipitasi |

### Dependent Variable (Target)

- Wind Speed (m/s): Kecepatan angin yang menjadi variabel target prediksi.

### Site and Measurement Details

- Koordinat situs: 39,9106° N, 105,2347° W.
- Elevasi: 1.855 m di atas permukaan laut (AMSL); zona waktu Mountain Standard Time (MST).
- Data berasal dari menara meteorologi 82 m; temperatur udara diukur pada tiga level, kecepatan dan arah angin pada enam level.
- Parameter lain yang disebut paper: dew point temperature, barometric pressure, total liquid precipitation, dan solar radiation. Relative humidity sudah menjadi salah satu dari lima input.
- Periode: 2019–2023; 60 observasi bulanan (12 per tahun), lima input dan satu output.
- Split: 70% latih (42 observasi), 15% validasi (9), 15% uji (9). Penugasan acak/seed tidak dilaporkan.
- Agregasi: rata-rata bulanan; metode agregasi dari data mentah tidak dirinci.

### Statistik Data (Table 1 paper)

| Parameter | Ta [°C] (50 m) | RH [%] | Pressure [mBar] | Precipitation [mm] | Wind direction [°] | Wind speed [m/s] |
|---|---:|---:|---:|---:|---:|---:|
| Minimum | −13,6 | 32,58 | 806,68 | 0 | 179,34 | 3,34 |
| Maximum | 24,1 | 69,13 | 819,82 | 2,27 | 231,42 | 6,56 |
| Standard deviation | 9,32 | 7,33 | 2,97 | 1,28 | 10,13 | 0,71 |
| Variance | 86,71 | 53,71 | 8,78 | 1,60 | 102,60 | 0,50 |
| Median | 8,47 | 45,59 | 813,67 | 0,39 | 201,03 | 4,25 |
| Mean | 9,95 | 46,45 | 813,56 | 0,33 | 202,33 | 4,40 |

Catatan: teks paper menyebut 4,25 m/s sebagai *average wind speed*, tetapi Table 1 mencatat **mean 4,40 m/s** dan **median 4,25 m/s**. Untuk perbandingan, gunakan mean 4,40 atau sebut 4,25 sebagai median.

## 7. Research Methodology

Penelitian menggunakan pendekatan kuantitatif dengan metode supervised machine learning regression.

### Research Workflow

1. Data Collection
2. Data Filtering and Visualization
3. Data Normalization
4. Dataset Splitting
5. Machine Learning Model Development
6. Model Training, Validation, and Testing
7. Performance Evaluation
8. Model Comparison
9. Optimal Model Selection

### Data Preprocessing

- Data filtering dan visualization.
- Agregasi bulanan dari data meteorologi; metode agregasi dari data mentah tidak dirinci.
- Normalisasi data menggunakan Min-Max Scaling dengan rentang -1 hingga 1.
- Pembagian dataset: 60 observasi → 42 latih (70%), 9 validasi (15%), 9 uji (15%). Seed/penugasan acak tidak dilaporkan.

### Normalization Formula

Z = 2 × (Zi - Zmin) / (Zmax - Zmin) - 1

## 8. Proposed Models / Algorithms

Penelitian membandingkan tiga algoritma Machine Learning.

| Algorithm | Description | Characteristics |
|---|---|---|
| Support Vector Machine (SVM) | Menggunakan pendekatan Support Vector Regression (SVR) untuk memprediksi nilai kontinu. | Mampu menangani hubungan non-linear menggunakan kernel function. |
| Fine Tree | Menggunakan algoritma Decision Tree untuk membentuk percabangan berdasarkan threshold fitur. | Interpretatif dan mampu menangkap pola berbasis threshold. |
| Linear Regression | Memodelkan hubungan linear antara variabel independen dan variabel dependen. | Sederhana, cepat, dan mudah diinterpretasikan. |

### Model Configuration

- **SVM:** Kernel RBF dianggap paling sesuai; nilai `C`, `gamma`, dan `epsilon` tidak dilaporkan.
- **Fine Tree:** Maximum tree depth dan splitting criteria dipilih pengguna; nilai persis tidak dilaporkan. Paper menyebut Gini/entropy, yang biasanya untuk klasifikasi; untuk target regresi kontinu, kriteria yang tepat adalah MSE. Studi ini memakai `DecisionTreeRegressor` (MSE).
- **Linear Regression:** Bentuk regresi linear standar tanpa polynomial features dan tanpa hyperparameter.
- Semua model dijalankan dengan MATLAB Machine Learning Toolbox.

## 9. Evaluation Metrics

Penelitian menggunakan empat metrik evaluasi untuk mengukur performa model.

| Metric | Purpose | Optimal Value |
|---|---|---|
| RMSE (Root Mean Squared Error) | Mengukur besarnya kesalahan prediksi dengan memberikan penalti lebih besar pada error yang tinggi. | Lower is better |
| MSE (Mean Squared Error) | Mengukur rata-rata kuadrat selisih antara nilai aktual dan prediksi. | Lower is better |
| MAE (Mean Absolute Error) | Mengukur rata-rata nilai absolut kesalahan prediksi. | Lower is better |
| R² (Coefficient of Determination) | Mengukur proporsi variasi target yang dapat dijelaskan oleh model. | Closer to 1 is better |

## 10. Research Results / Findings

Hasil penelitian menunjukkan bahwa Linear Regression menghasilkan performa terbaik dibandingkan SVM dan Fine Tree.

### Model Performance Comparison

| Model | RMSE | MSE | MAE | R² |
|---|---:|---:|---:|---:|
| SVM | 0.32275 | 0.104170 | 0.21934 | 0.96 |
| Fine Tree | 0.44042 | 0.193970 | 0.34410 | 0.93 |
| **Linear Regression** | **0.29555** | **0.087352** | **0.18061** | **0.97** |

### Key Findings

1. **Linear Regression**
   - Menghasilkan performa prediksi terbaik.
   - Memiliki nilai RMSE, MSE, dan MAE terendah.
   - Memperoleh R² sebesar 0.97.
   - Mampu menangkap pola linear dalam dataset dengan baik.

2. **Support Vector Machine (SVM)**
   - Menempati posisi kedua berdasarkan performa evaluasi.
   - Memiliki kemampuan menangani hubungan non-linear.
   - Menjadi alternatif yang baik ketika hubungan antarvariabel lebih kompleks.

3. **Fine Tree**
   - Memiliki performa prediksi paling rendah dibandingkan dua model lainnya.
   - Menawarkan interpretabilitas melalui struktur decision tree.
   - Mengalami peningkatan error pada rentang kecepatan angin yang lebih tinggi.

### Sensitivity Analysis

Penelitian juga menemukan bahwa temperatur merupakan variabel yang paling berpengaruh terhadap prediksi kecepatan angin pada ketiga model.

| Feature | Fine Tree | SVM | Linear Regression |
|---|---:|---:|---:|
| Temperature | 1.00 | 1.00 | 1.00 |
| Pressure | 0.83 | 0.78 | 0.57 |
| Wind Direction | 0.67 | 0.86 | 0.51 |
| Relative Humidity | 0.50 | 0.57 | 0.43 |
| Precipitation | 0.33 | 0.35 | 0.34 |

*Note: Values represent the normalized importance/sensitivity values reported in the paper.*

Paper tidak menjelaskan prosedur perhitungan nilai sensitivitas; yang dilaporkan hanya Fig. 6 dan nilai ternormalisasi pada tabel di atas. Karena itu, interpretasi harus dibatasi pada nilai yang dilaporkan.

## 11. Research Contribution

Penelitian memberikan beberapa kontribusi:

1. Menyediakan perbandingan performa tiga algoritma Machine Learning untuk wind speed forecasting.
2. Mengidentifikasi Linear Regression sebagai model dengan akurasi terbaik pada dataset yang digunakan.
3. Menunjukkan bahwa temperatur merupakan variabel meteorologi paling berpengaruh terhadap prediksi kecepatan angin.
4. Memberikan gambaran trade-off antara kompleksitas model, interpretabilitas, dan akurasi prediksi.
5. Memberikan dasar evaluasi untuk pengembangan model forecasting dalam sektor energi terbarukan.

## 12. Research Limitations

Beberapa keterbatasan yang dapat diidentifikasi berdasarkan pembahasan paper:

1. Dataset hanya menggunakan pengamatan dari satu lokasi, yaitu NWTC di Boulder, Colorado.
2. Dataset menggunakan monthly average selama lima tahun dengan total hanya 60 observasi.
3. Penggunaan rata-rata bulanan dapat menghilangkan variasi kecepatan angin dalam jangka pendek.
4. Penelitian hanya membandingkan tiga algoritma Machine Learning.
5. Pengujian pada berbagai lokasi geografis dan periode waktu belum dilakukan.
6. Nilai hyperparameter, seed/penugasan acak split, dan metode agregasi bulanan tidak dilaporkan, sehingga reproduksi angka secara persis tidak dapat dipastikan.
7. Dengan hanya 9 observasi uji, R² sangat sensitif terhadap pemilihan bulan; angka R² 0,97 sebaiknya tidak diperlakukan sebagai benchmark yang stabil.

### Catatan metodologis

Paper melaporkan proporsi split 70/15/15, normalisasi Min-Max [−1, 1], lima input, dan 60 observasi bulanan. Namun paper tidak melaporkan nilai hyperparameter, seed/penugasan acak split, metode agregasi bulanan, dan prosedur perhitungan sensitivitas. Angka R² 0,97 karena itu tidak dapat direproduksi secara persis dari informasi yang tersedia, dan sangat sensitif terhadap sembilan bulan yang masuk set uji.

## 13. Future Research Directions

Penulis merekomendasikan beberapa arah penelitian selanjutnya:

1. Menggunakan data dengan resolusi waktu yang lebih tinggi, seperti daily dan hourly data.
2. Mengembangkan pendekatan feature engineering untuk menangani variasi kecepatan angin pada interval waktu yang lebih pendek.
3. Menambahkan variabel meteorologi lainnya untuk meningkatkan akurasi prediksi.
4. Mengembangkan model kombinasi atau ensemble learning.
5. Mengeksplorasi Genetic Algorithm (GA) dan metode optimasi lainnya.
6. Melakukan evaluasi pada berbagai lokasi geografis untuk mengetahui kemampuan adaptasi model.

---

## Research Model Canvas Summary

| Research Component | Summary |
|---|---|
| **Research Background** | Pentingnya wind speed forecasting untuk optimalisasi energi angin dan stabilitas pasokan listrik. |
| **Research Problem** | Kompleksitas hubungan antara variabel meteorologi dan kebutuhan prediksi kecepatan angin yang akurat. |
| **Research Gap** | Terbatasnya analisis komparatif terhadap model Machine Learning sederhana dan interpretatif. |
| **Research Objective** | Membandingkan SVM, Fine Tree, dan Linear Regression untuk menentukan model terbaik. |
| **Research Question** | Model manakah yang menghasilkan prediksi kecepatan angin paling akurat? |
| **Research Object** | Dataset meteorologi NWTC M2 Tower, Boulder, Colorado (2019–2023). |
| **Input Variables** | Temperature, Pressure, Wind Direction, Relative Humidity, Precipitation. |
| **Output Variable** | Wind Speed (m/s). |
| **Research Method** | Supervised Machine Learning - Regression. |
| **Algorithms** | SVM, Fine Tree, Linear Regression. |
| **Evaluation Metrics** | RMSE, MSE, MAE, R². |
| **Best Model** | Linear Regression. |
| **Main Finding** | Linear Regression memperoleh RMSE 0.29555 dan R² 0.97. |
| **Research Contribution** | Perbandingan model dan analisis sensitivitas variabel meteorologi untuk wind speed forecasting. |
| **Future Work** | Penggunaan data hourly/daily, additional features, ensemble learning, dan optimasi model. |

---

## Reference

Altork, Y. (2025). Comparative analysis of machine learning models for wind speed forecasting: Support vector machines, fine tree, and linear regression approaches. *International Journal of Thermofluids, 27*, 101217.

https://doi.org/10.1016/j.ijft.2025.101217