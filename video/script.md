# Narration script — Meramalkan Angin Besok

**Voice:** Putra (ElevenLabs `eleven_multilingual_v2`)
**Total:** 4.107 karakter · 615 kata
**Target:** 5 menit. Durasi final ditentukan oleh audio yang benar-benar dihasilkan, bukan oleh perkiraan.
**Aturan penulisan:** angka ditulis sebagai kata ("dua koma nol nol empat dua") agar tidak salah dibaca TTS; istilah teknis (`persistence`, `forward fill`, `Random Forest`, `R kuadrat`) dibiarkan dalam bentuk aslinya karena itulah yang dipakai di kelas dan di laporan.

---

## Scene 1 — Kail · 0:00–0:32

> Setiap kilowatt-jam listrik dari turbin angin bergantung pada satu angka yang belum ada: kecepatan angin besok. Paper acuan penelitian ini melaporkan R kuadrat nol koma sembilan tujuh. Nyaris sempurna. Tapi ada satu pertanyaan yang jarang diajukan: model itu sebenarnya diminta meramalkan apa? Dalam lima menit, kita akan menjalankan ulang percobaannya. Dan ketika tugasnya diubah menjadi benar-benar meramalkan besok, R kuadratnya jatuh ke nol koma nol delapan. Bukan karena kodenya salah.

*Cara baca:* kalimat pertama datar dan tenang; "nyaris sempurna" diberi jeda 0,4 s sesudahnya; "model itu sebenarnya diminta meramalkan apa?" adalah pertanyaan retoris, turun di akhir; "bukan karena kodenya salah" pelan, sebagai jembatan ke scene 2.

---

## Scene 2 — Data dan kontrak t+1 · 0:32–1:12

> Sumber datanya menara National Wind Technology Center M2 di Boulder, Colorado. Rekaman satu menit selama lima tahun, sekitar dua koma enam juta observasi, diagregasi menjadi seribu delapan ratus dua puluh enam hari dan enam puluh bulan. Tapi yang paling menentukan bukan jumlah datanya, melainkan kapan sebuah informasi boleh dipakai. Pada akhir hari t, pukul dua puluh tiga lewat lima puluh sembilan, semua fitur dikunci. Targetnya satu: rata-rata kecepatan angin hari t tambah satu. Meteorologi besok tidak boleh bocor sedikit pun. Fitur musim tetap boleh, karena tanggal besok sudah kita ketahui saat ramalan diterbitkan.

*Cara baca:* "tapi yang paling menentukan…" adalah titik balik scene — beri jeda sebelum dan sesudah. "dikunci" ditekan. Angka disebut perlahan, sekali, tanpa diulang.

*Sinkron layar:* "seribu delapan ratus dua puluh enam" → counter 1.826; "dikunci" → chip fitur mengunci satu per satu.

---

## Scene 3 — Disiplin kebocoran · 1:12–2:10

> Di sinilah banyak model peramalan gagal. Bukan karena algoritmanya, tapi karena datanya bocor. Perhatikan dua baris ini. Interpolasi linear terlihat rapi; ia mengisi celah satu sampai dua hari. Masalahnya, untuk mengisi hari t, ia memakai nilai hari t tambah satu. Itu bukan mengisi data, itu meramal dengan jawaban. Yang dipakai hanya forward fill, maksimal dua hari, karena ia hanya menarik dari masa lalu. Dan ini bukan sekadar niat: notebook menjalankannya sebagai assertion, dan lima belas unit test menjaga jebakan data tetap tertutup. Split-nya juga kronologis. Latih dua ribu sembilan belas sampai dua ribu dua puluh satu, validasi dua ribu dua puluh dua, uji dua ribu dua puluh tiga. Tidak ada satu baris pun dari masa depan yang ikut berlatih.

*Cara baca:* "itu meramal dengan jawaban" adalah kalimat paling penting di video — perlambat, beri jeda 0,5 s sesudahnya. "lima belas unit test" datar dan faktual, bukan bangga.

*Sinkron layar:* "dua baris ini" → dua panel kode muncul; "nilai hari t tambah satu" → panah merah menyeberang; "lima belas unit test" → terminal selesai; "kronologis" → split bar.

---

## Scene 4 — Lima peramal · 2:10–2:42

> Lima peramal diadu. Persistence, yang hanya menyalin nilai hari ini. Linear Regression, dan SVR dengan kernel RBF. Fine Tree, pohon keputusan yang dangkal. Dan Random Forest, tiga ratus pohon. Enam belas fitur masuk: delapan lag kecepatan angin, arah angin dalam sin dan cos, temperatur, tekanan, kelembapan, presipitasi, serta dua fitur musim. Hyperparameter dicari dengan TimeSeriesSplit, hanya di dalam data latih. Model final dilatih ulang pada latih plus validasi, lalu diuji satu kali.

*Cara baca:* daftar model dibaca dengan ritme merata, seperti menyebut peserta; "hanya di dalam data latih" ditekan karena itu inti disiplinnya.

*Sinkron layar:* tiap nama model → kartu masuk; "enam belas fitur" → grid menyala; "TimeSeriesSplit" → diagram fold.

---

## Scene 5 — Hasil · 2:42–3:38

> Hasilnya jujur, dan justru itu yang menarik. Semua model mengalahkan persistence. SVR memberi RMSE dua koma nol nol empat dua meter per detik, sekitar dua puluh tiga koma tujuh persen lebih baik daripada menyalin nilai hari ini. Random Forest dua koma nol nol delapan sembilan. Linear Regression dua koma nol dua tujuh. Persistence bahkan kalah dari sekadar menebak rata-rata: R kuadratnya minus nol koma lima tujuh. Tapi lihat R kuadrat model terbaik: nol koma nol delapan dua tujuh. Padahal di data bulanan, Linear Regression mencapai nol koma empat delapan. Jarak dari nol koma sembilan tujuh ke nol koma nol delapan bukan kemunduran model. Itu selisih antara menjawab soal yang jawabannya sudah ada, dan menjawab soal yang belum.

*Cara baca:* tiga angka RMSE disebut lebih cepat dan datar (fakta); "tapi lihat R kuadrat model terbaik" adalah pergantian nada — lebih pelan, lebih dekat. Kalimat terakhir ditutup dengan jeda penuh sebelum cut.

*Sinkron layar:* tiap RMSE → bar tumbuh; "minus nol koma lima tujuh" → angka persistence berubah merah; "nol koma empat delapan" → anak tangga kedua; "jarak" → ketiga anak tangga terlihat bersama.

---

## Scene 6 — Fitur dan pola error · 3:38–4:22

> Lalu informasi apa yang benar-benar dipakai model? Bukan temperatur. Arah angin menempati dua peringkat teratas, disusul musim, baru temperatur. Masuk akal: angin di Boulder sangat bergantung pada arah datangnya massa udara dan musim. Pola errornya juga konsisten. Musim dingin paling sulit, dengan RMSE dua koma tujuh tiga, meski persistence jauh lebih buruk di tiga koma enam delapan. Musim panas paling mudah, nol koma sembilan. Dan ada satu kelemahan yang penting secara operasional: pada hari berangin kencang, SVR justru paling tidak akurat, tiga koma nol dua, kalah dari Random Forest.

*Cara baca:* "bukan temperatur" dipisah tegas, hampir seperti koreksi. Bagian kelemahan dibaca lebih rendah dan lebih pelan — ini pengakuan, bukan promosi.

*Sinkron layar:* "bukan temperatur" → bar temperatur berwarna abu-abu; "musim dingin" → kolom DJF; "angin kencang" → callout tertile tinggi.

---

## Scene 7 — Penutup · 4:22–5:00

> Jadi apa yang bisa dibawa pulang? Model yang menang di data bulanan tidak otomatis menang di tugas peramalan. Kompleksitas bukan kuncinya: selisih SVR dan Linear Regression hanya sekitar satu persen. Yang menentukan adalah protokol evaluasi, karena protokollah yang memberi arti pada sebuah angka. Dan selama error masih dua meter per detik, ramalan ini belum cukup untuk keputusan operasional tanpa interval ketidakpastian.

*Cara baca:* "protokol evaluasi" adalah kata kunci video — beri penekanan dan jeda sesudahnya. Kalimat terakhir melambat, lalu hening 0,6 s sebelum closing card.

---

## Anggaran karakter

| Scene | Karakter | Kata | Target durasi |
|---|---|---|---|
| 1 | 490 | 70 | 0:32 |
| 2 | 624 | 93 | 0:40 |
| 3 | 753 | 119 | 0:58 |
| 4 | 491 | 72 | 0:32 |
| 5 | 733 | 117 | 0:56 |
| 6 | 592 | 89 | 0:44 |
| 7 | 424 | 61 | 0:38 |
| **Total** | **4.107** | **615** | **5:00** |

Sisa anggaran ElevenLabs setelah uji suara: ±5.800 karakter. Skrip ini memakai 4.107, menyisakan ±1.700 karakter untuk satu kali regenerasi scene yang gagal — bukan untuk menulis ulang seluruh narasi.
