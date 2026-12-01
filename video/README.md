# Video explainer — Meramalkan Angin Besok

Video 16:9, 1920×1080, 30 fps, ±5 menit, narasi Bahasa Indonesia.
Menjelaskan tugas akhir pada `docs/superpowers/specs/2026-11-24-wind-speed-forecasting-design.md`
dengan alur: **protokol evaluasi menentukan arti sebuah angka**.

| Berkas | Isi |
|---|---|
| `out/wind-forecast-explainer.mp4` | video final (H.264 + AAC) |
| `captions/wind-forecast-explainer.srt` | subtitle terpisah (tidak dibakar ke frame) |
| `public/audio/scene-0N.mp3` | narasi per scene, hasil ElevenLabs |
| `narration/scene-0N.txt` | teks narasi — satu-satunya sumber kebenaran TTS |
| `script.md` | skrip + cara baca + durasi terukur |
| `storyboard.md` | rencana visual per scene |
| `src/data/*.json` | angka yang diekstrak dari `results/` dan `data/processed/` |

## Menjalankan ulang

```bash
cd video
npm install
npm run data                  # results/*.csv -> src/data/*.json (dengan assertion)
npx remotion studio           # pratinjau
npx remotion render WindForecast out/wind-forecast-explainer.mp4 \
  --codec=h264 --crf=18 --audio-bitrate=192k
node scripts/build-srt.mjs    # setelah audio berubah
```

`npm run data` gagal dengan `ASSERTION FAILED` bila isi `results/` berubah. Itu
disengaja: video tidak boleh menampilkan angka yang tidak lagi cocok dengan hasil.

## Cara kerja timing

Durasi tiap scene **tidak ditulis manual**. `src/Video.tsx` membaca durasi MP3
lewat mediabunny saat render (`calculateMetadata`), lalu menetapkan
`durationInFrames = ceil((durasi + 0,6) × 30)`. Konsekuensinya:

- audio tidak bisa bergeser dari visual;
- MP3 yang hilang atau berganti nama menggagalkan render, bukan menghasilkan scene bisu;
- mengganti satu MP3 otomatis mengubah panjang video.

`src/data/audio.json` hanya catatan diagnostik dari `scripts/probe-audio.mjs`,
bukan sumber timing.

## Mengganti narasi

1. Sunting `narration/scene-0N.txt`.
2. Hasilkan ulang **hanya scene itu** (ElevenLabs, `eleven_multilingual_v2`,
   voice Putra `RWiGLY9uXI70QL540WNd`, satu generasi). Jangan mengulang panggilan
   yang sama: setiap panggilan menagih kredit lagi.
3. Unduh ke `public/audio/scene-0N.mp3` (`node scripts/download-audio.mjs <url> <file>`).
4. `node scripts/probe-audio.mjs`, lalu render ulang.

Anggaran: tier gratis 10.000 karakter/bulan. Narasi memakai 4.000 karakter;
transkripsi verifikasi scene 5 memakai 474. **Sisa ±1.300 karakter** — cukup untuk
satu scene, bukan untuk menulis ulang seluruh narasi. Periksa dengan
`account_get_usage` sebelum menghasilkan ulang.

## Atribusi

Narasi dihasilkan dengan ElevenLabs (tier gratis), voice *Putra*. Kredit
"Narasi: ElevenLabs · Suara: Putra" tercetak di kartu penutup. Atribusi ini
wajib dipertahankan bila video dipublikasikan.

## Batasan yang diketahui

- **Subtitle bersifat perkiraan per kalimat.** Waktu tiap kalimat dibagi
  proporsional terhadap jumlah karakter di dalam durasi scene yang terukur.
  Verifikasi kata-per-kata hanya dilakukan pada scene 5 (via ElevenLabs Scribe);
  scene lain tidak ditranskripsi karena keterbatasan kredit.
- Tidak ada musik latar; tidak ada logo institusi (tidak tersedia berkasnya).
- Angka pada layar berasal dari `results/`; bila notebook dijalankan ulang dan
  hasilnya berubah, jalankan `npm run data` dan render ulang.
- Pemisah ribuan pada video memakai titik (`1.826`) mengikuti konvensi Indonesia;
  rencana awal menyebut thin space. Desimal tetap koma (`2,0042`).
- `npm run lint` (`eslint src && tsc`) adalah gerbang wajib: ia menangkap hook
  yang dipanggil di dalam loop sebelum sempat menjadi error render.
