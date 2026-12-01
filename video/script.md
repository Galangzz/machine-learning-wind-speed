# Narration script — Meramalkan Angin Besok

**Voice:** Putra (ElevenLabs `eleven_multilingual_v2`)
**Total:** 4.000 karakter · 7 scene · audio 5:08
**Status audio:** seluruh scene sudah dihasilkan dan diunduh ke `public/audio/`.
**Aturan penulisan:** angka ditulis sebagai kata ("dua koma nol nol empat dua") agar tidak salah dibaca TTS; istilah teknis (`persistence`, `forward fill`, `Random Forest`, `R kuadrat`) dibiarkan dalam bentuk aslinya karena itulah yang dipakai di kelas dan di laporan.
**Verifikasi:** scene 5 ditranskripsi ulang dengan ElevenLabs Scribe. Hasil transkrip memuat `2,0042 · 23,7% · 2,0089 · 2,027 · 0,57 · 0,0827 · 0,48 · 0,97` — seluruh angka terbaca sesuai naskah.

---

## Scene 1 — Kail · 0:00–0:37 · 490 karakter · 37,15 s

> Setiap kilowatt-jam listrik dari turbin angin bergantung pada satu angka yang belum ada: kecepatan angin besok. Paper acuan penelitian ini melaporkan R kuadrat nol koma sembilan tujuh. Nyaris sempurna. Tapi ada satu pertanyaan yang jarang diajukan: model itu sebenarnya diminta meramalkan apa? Dalam lima menit, kita akan menjalankan ulang percobaannya. Dan ketika tugasnya diubah menjadi benar-benar meramalkan besok, R kuadratnya jatuh ke nol koma nol delapan. Bukan karena kodenya salah.

*Cara baca:* kalimat pertama datar; "nyaris sempurna" diberi jeda sesudahnya; "model itu sebenarnya diminta meramalkan apa?" adalah pertanyaan retoris; "bukan karena kodenya salah" pelan, sebagai jembatan ke scene 2.

---

## Scene 2 — Data dan kontrak t+1 · 0:37–1:24 · 624 karakter · 46,67 s

> Sumber datanya menara National Wind Technology Center M2 di Boulder, Colorado. Rekaman satu menit selama lima tahun, sekitar dua koma enam juta observasi, diagregasi menjadi seribu delapan ratus dua puluh enam hari dan enam puluh bulan. Tapi yang paling menentukan bukan jumlah datanya, melainkan kapan sebuah informasi boleh dipakai. Pada akhir hari t, pukul dua puluh tiga lewat lima puluh sembilan, semua fitur dikunci. Targetnya satu: rata-rata kecepatan angin hari t tambah satu. Meteorologi besok tidak boleh bocor sedikit pun. Fitur musim tetap boleh, karena tanggal besok sudah kita ketahui saat ramalan diterbitkan.

*Sinkron layar:* "seribu delapan ratus dua puluh enam" → counter 1.826; "dikunci" → chip fitur mengunci satu per satu.

---

## Scene 3 — Disiplin kebocoran · 1:24–2:20 · 753 karakter · 56,56 s

> Di sinilah banyak model peramalan gagal. Bukan karena algoritmanya, tapi karena datanya bocor. Perhatikan dua baris ini. Interpolasi linear terlihat rapi; ia mengisi celah satu sampai dua hari. Masalahnya, untuk mengisi hari t, ia memakai nilai hari t tambah satu. Itu bukan mengisi data, itu meramal dengan jawaban. Yang dipakai hanya forward fill, maksimal dua hari, karena ia hanya menarik dari masa lalu. Dan ini bukan sekadar niat: notebook menjalankannya sebagai assertion, dan lima belas unit test menjaga jebakan data tetap tertutup. Split-nya juga kronologis. Latih dua ribu sembilan belas sampai dua ribu dua puluh satu, validasi dua ribu dua puluh dua, uji dua ribu dua puluh tiga. Tidak ada satu baris pun dari masa depan yang ikut berlatih.

*Cara baca:* "itu meramal dengan jawaban" adalah kalimat terpenting di video — perlambat, jeda sesudahnya.

---

## Scene 4 — Lima peramal · 2:20–3:02 · 491 karakter · 41,94 s

> Lima peramal diadu. Persistence, yang hanya menyalin nilai hari ini. Linear Regression, dan SVR dengan kernel RBF. Fine Tree, pohon keputusan yang dangkal. Dan Random Forest, tiga ratus pohon. Enam belas fitur masuk: delapan lag kecepatan angin, arah angin dalam sin dan cos, temperatur, tekanan, kelembapan, presipitasi, serta dua fitur musim. Hyperparameter dicari dengan TimeSeriesSplit, hanya di dalam data latih. Model final dilatih ulang pada latih plus validasi, lalu diuji satu kali.

---

## Scene 5 — Hasil · 3:02–3:54 · 676 karakter · 51,69 s

> Hasilnya jujur. Semua model mengalahkan persistence. SVR memberi RMSE dua koma nol nol empat dua meter per detik, dua puluh tiga koma tujuh persen lebih baik daripada persistence. Random Forest dua koma nol nol delapan sembilan. Linear Regression dua koma nol dua tujuh. Persistence bahkan kalah dari sekadar menebak rata-rata: R kuadratnya minus nol koma lima tujuh. Tapi lihat R kuadrat model terbaik: nol koma nol delapan dua tujuh. Di data bulanan, Linear Regression mencapai nol koma empat delapan. Jarak dari nol koma sembilan tujuh ke nol koma nol delapan bukan kemunduran model. Itu selisih antara menjawab soal yang jawabannya sudah ada, dan menjawab soal yang belum.

---

## Scene 6 — Fitur dan pola error · 3:54–4:36 · 550 karakter · 42,54 s

> Lalu informasi apa yang benar-benar dipakai model? Bukan temperatur. Arah angin menempati dua peringkat teratas, disusul musim, baru temperatur. Masuk akal: angin di Boulder bergantung pada arah datangnya massa udara dan musim. Pola errornya juga konsisten. Musim dingin paling sulit, RMSE dua koma tujuh tiga, meski persistence jauh lebih buruk di tiga koma enam delapan. Musim panas paling mudah, nol koma sembilan. Dan satu kelemahan penting: pada hari berangin kencang, SVR justru paling tidak akurat, tiga koma nol dua, kalah dari Random Forest.

---

## Scene 7 — Penutup · 4:36–5:08 · 416 karakter · 31,44 s

> Jadi apa yang bisa dibawa pulang? Model yang menang di data bulanan tidak otomatis menang di tugas peramalan. Kompleksitas bukan kuncinya: selisih SVR dan Linear Regression hanya satu persen. Yang menentukan adalah protokol evaluasi, karena protokollah yang memberi arti pada sebuah angka. Dan selama error masih dua meter per detik, ramalan ini belum cukup untuk keputusan operasional tanpa interval ketidakpastian.

---

## Anggaran karakter

| Scene | Karakter | Durasi audio |
|---|---|---|
| 1 | 490 | 37,15 s |
| 2 | 624 | 46,67 s |
| 3 | 753 | 56,56 s |
| 4 | 491 | 41,94 s |
| 5 | 676 | 51,69 s |
| 6 | 550 | 42,54 s |
| 7 | 416 | 31,44 s |
| **Total** | **4.000** | **5:08** |

Tingkat baca terukur: 12,9 karakter per detik. Scene 5–7 dipangkas sebelum dihasilkan (dari 1.749 menjadi 1.642 karakter) agar total tetap di bawah 5:20 setelah scene 1–4 terukur lebih lambat dari perkiraan.

Sisa kredit ElevenLabs setelah narasi: 1.328 karakter — cukup untuk satu kali regenerasi satu scene, tidak untuk menulis ulang seluruh narasi.
