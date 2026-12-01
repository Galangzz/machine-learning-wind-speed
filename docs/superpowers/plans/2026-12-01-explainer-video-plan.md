# Explainer Video Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a 5-minute, 1920×1080, 30 fps Indonesian-language explainer video of the NWTC M2 t+1 wind forecasting study, built in Remotion, narrated with ElevenLabs voice Putra.

**Architecture:** A single Remotion composition (`WindForecast`) sequences seven scene components. Scene durations are not authored: they are computed at render time from the real duration of seven MP3s, so audio and visuals cannot drift. All on-screen numbers come from `results/*.csv` and `data/processed/daily.csv` via an extraction script, never from literals in components.

**Tech Stack:** Remotion 4, React 19, TypeScript, `@remotion/media` (Audio), `@remotion/fonts`, mediabunny (audio duration), Node 24, ffmpeg, ElevenLabs API (`eleven_multilingual_v2`).

**Spec:** `video/storyboard.md` (visual plan), `video/script.md` (narration), `docs/superpowers/specs/2026-11-24-wind-speed-forecasting-design.md` (subject matter).

## Global Constraints

- Output: 1920×1080, 30 fps, H.264 MP4, AAC audio, duration 4:40–5:20.
- Narration language: Indonesian. Voice: Putra (`RWiGLY9uXI70QL540WNd`), model `eleven_multilingual_v2`, one generation per scene, `generations_count: 1`.
- Total narration ≤ 5,802 characters (remaining free-tier budget after the 34-character voice test). Current script: 4,107.
- Numbers on screen must match `results/*.csv` / `data/processed/*.csv` exactly. No hard-coded metric values in components.
- No number may be spoken as a bare digit string; narration spells them out.
- No background music. No burned-in captions; deliver `.srt`.
- Palette and type scale are fixed in `src/theme.ts`; scenes must not introduce ad-hoc colors.
- Do not modify `scripts/`, `main.ipynb`, `report.md`, `results/`, `data/`, or the thesis design doc. The video reads them.
- Commit after every task. `video/node_modules/` and `video/out/frames/` are ignored; `video/public/audio/` is committed because it is a deliverable.

## Review Focus

1. **Metric drift.** A component types `2.0042` instead of reading `test_metrics.csv`; after any rerun of the notebook the video would silently lie. The extraction task asserts JSON equals CSV.
2. **Silent scenes.** A missing or renamed MP3 renders a video with a mute scene and exits 0. Each scene must fail loudly if its audio is absent, and the final check counts seven audio streams.
3. **Stale durations.** Regenerating one MP3 without re-running the duration probe leaves `audio.json` wrong and the last scene cut mid-sentence. Duration is computed from the files at render time, not from a committed JSON.
4. **Text overflow at 1080p.** Indonesian labels are long (`relative_humidity`, `TimeSeriesSplit`); a chart label that fits at 1440 px can clip at 1920. Every scene is inspected at three frames as a still.
5. **Font fallback.** If the local WOFF2 files fail to load, layout shifts and render still succeeds. The font task renders a specimen still and checks the expected glyph widths.

---

## File Structure

```
video/
  package.json                 # scripts: studio, data, still, render
  remotion.config.ts
  tsconfig.json
  README.md                    # how to rebuild, budget notes, credits
  narration/scene-0N.txt       # TTS source of truth (exists)
  script.md, storyboard.md     # exists
  scripts/
    extract-data.mjs           # CSV -> src/data/*.json, with assertions
    probe-audio.mjs            # mp3 durations -> src/data/audio.json (diagnostic)
    build-srt.mjs              # narration + starts -> captions/*.srt
  public/
    audio/scene-0N.mp3         # deliverables
    fonts/*.woff2
    data/pytest.txt            # captured real test output
  src/
    index.ts                   # registerRoot
    Root.tsx                   # <Composition id="WindForecast"> + stills
    theme.ts                   # colors, fonts, spacing, type scale
    Video.tsx                  # calculateMetadata + Series of scenes
    scenes.ts                  # scene registry: id, file, component
    data/                      # generated JSON, committed
    components/
      SceneShell.tsx  Kicker.tsx  Stat.tsx  Callout.tsx
      CodeBlock.tsx   Terminal.tsx
      BarChart.tsx    R2Ladder.tsx  SplitBar.tsx  FeatureGrid.tsx  ModelCard.tsx
    scenes/
      Scene01Hook.tsx  Scene02Data.tsx  Scene03Leakage.tsx  Scene04Models.tsx
      Scene05Results.tsx  Scene06Drivers.tsx  Scene07Close.tsx
  captions/wind-forecast-explainer.srt
  out/wind-forecast-explainer.mp4
```

---

### Task 1: Scaffold Remotion inside `video/`

**Files:**
- Create: `video/package.json`, `video/remotion.config.ts`, `video/tsconfig.json`, `video/src/index.ts`, `video/src/Root.tsx`, `video/.gitignore`
- Modify: repo `.gitignore`

**Interfaces:**
- Produces: a working Remotion project rooted at `video/`, composition id `WindForecast`, 1920×1080 @ 30 fps, plus npm scripts `studio`, `compositions`, `still`, `render`.

- [ ] **Step 1: Scaffold in a temp directory, because `video/` is non-empty**

```bash
cd /tmp && rm -rf rscaffold && npx create-video@latest --yes --blank --no-tailwind rscaffold
```

- [ ] **Step 2: Copy the project files into `video/`, keeping the existing docs**

```bash
cd /tmp/rscaffold && cp -r package.json remotion.config.ts tsconfig.json src public /home/galangzzz/Development/machine-learning/ml-ta/video/
```

- [ ] **Step 3: Install dependencies in `video/`**

Run: `cd video && npm i`
Expected: `added N packages`, no `ERESOLVE`.

- [ ] **Step 4: Replace the template root with the real one**

`video/src/Root.tsx`:

```tsx
import {Composition} from 'remotion';
import {Video} from './Video';

export const RemotionRoot = () => (
  <Composition
    id="WindForecast"
    component={Video}
    durationInFrames={9000}
    fps={30}
    width={1920}
    height={1080}
  />
);
```

`video/src/index.ts` keeps `registerRoot(RemotionRoot)`.

- [ ] **Step 5: `video/src/Video.tsx` placeholder that renders all seven scene names**

A plain `<AbsoluteFill>` listing scene titles is enough; Task 6 replaces it.

- [ ] **Step 6: Verify the composition registers**

Run: `cd video && npx remotion compositions`
Expected: `WindForecast 1920x1080 30fps 9000 frames`.

- [ ] **Step 7: Ignore generated weight**

Append to repo `.gitignore`:

```
video/node_modules/
video/out/frames/
video/.remotion/
```

- [ ] **Step 8: Commit**

```bash
git add video .gitignore
git commit -m "chore(video): scaffold Remotion project for explainer"
```

---

### Task 2: Extract every number from the repo into JSON

**Files:**
- Create: `video/scripts/extract-data.mjs`
- Create (generated): `video/src/data/metrics.json`, `features.json`, `errors.json`, `daily.json`, `meta.json`
- Modify: `video/package.json` (script `data`)

**Interfaces:**
- Produces:
  - `metrics.json`: `{models: {name, rmse, mae, r2, rmseReductionPct}[], persistenceRmse: number}`
  - `features.json`: `{ranked: {feature, permutation, std, impurity, lrCoef}[]}` sorted by permutation desc
  - `errors.json`: `{bySeason: {season, model, rmse}[], byLevel: {level, model, rmse}[], seasons: string[], models: string[]}`
  - `daily.json`: `{start: '2019-01-01', values: (number|null)[]}` with 1826 entries
  - `meta.json`: `{days: 1826, months: 60, features: 16, train: 1078, val: 365, test: 365, testsPassed: 15, paperR2: 0.97, sanityR2: 0.4819}`
- Consumed by: every scene component.

- [ ] **Step 1: Write the extractor with hard assertions**

`extract-data.mjs` reads with `fs.readFileSync` + a small CSV splitter (no new dependency), writes the five JSON files, and asserts before writing:

```js
assert(rows.length === 5, 'test_metrics.csv must have 5 model rows'); // header excluded
assert(Math.abs(svr.rmse - 2.0042375495714886) < 1e-12, 'SVR RMSE changed in results/');
assert(daily.values.length === 1826, 'daily.csv row count changed');
```

Exact source columns: `test_metrics.csv` → `model,RMSE,MSE,MAE,R2,RMSE_reduction_pct,MAE_reduction_pct`; `feature_importance.csv` → `feature,rf_impurity,permutation_mean,permutation_std,lr_coef`; `error_by_season.csv`, `error_by_level.csv`; `data/processed/daily.csv` → `wind_speed_50m`.

`meta.paperR2 = 0.97` and `meta.sanityR2 = 0.4819` are the two values not derivable from a metrics CSV (paper value and `sanity_check_metrics.csv` Linear Regression); read `sanityR2` from `sanity_check_metrics.csv` and hard-assert `0.48191231534910806`, hard-code only `paperR2` with the comment `// Altork (2025) reported value, not reproducible here`.

- [ ] **Step 2: Run it**

Run: `cd video && npm run data`
Expected: five files written, printed line `metrics: 5 models, features: 16, daily: 1826, tests: 15`.

Run it twice; the second run must produce byte-identical files (deterministic ordering, no timestamps).

- [ ] **Step 3: Verify a value end to end**

Run: `cd video && node -e "const m=require('./src/data/metrics.json');console.log(m.models.map(x=>x.name+' '+x.rmse).join('\n'))"`
Expected exactly: `SVR 2.0042375495714886`, `Random Forest 2.008867123455458`, `Linear Regression 2.027219067433692`, `Fine Tree 2.151455042228113`, `Persistence 2.6281947443838565`.

- [ ] **Step 4: Commit**

```bash
git add video/scripts video/src/data video/package.json
git commit -m "feat(video): extract metrics and series from results into JSON"
```

---

### Task 3: Theme, local fonts, and a specimen still

**Files:**
- Create: `video/src/theme.ts`, `video/public/fonts/*.woff2`
- Modify: `video/src/Root.tsx` (add `<Still id="Specimen">`)

**Interfaces:**
- Produces: `export const T` (colors) and `export const FONT = {display, body, mono}`; `loadVideoFonts(): Promise<void>` called once from each entry component.

- [ ] **Step 1: Download the three families as WOFF2**

Use `curl` against the Google Fonts CSS2 endpoint with a modern UA, take the `latin` `src` URLs, and save as `Newsreader-SemiBold.woff2`, `Inter-Regular.woff2`, `Inter-Medium.woff2`, `Inter-SemiBold.woff2`, `JetBrainsMono-Regular.woff2`. Verify each file is > 20 KB and starts with `wOF2`.

- [ ] **Step 2: Write `theme.ts`**

```ts
export const T = {bg:'#F6F3EC', surface:'#FFFFFF', ink:'#16181D', muted:'#6E7278',
  rule:'#DCD6C9', accent:'#0E6B62', accentSoft:'#D8E8E4', warn:'#B26B2B', danger:'#A33A2F'};
export const FONT = {display:'Newsreader', body:'Inter', mono:'JetBrains Mono'};
export const TYPE = {h1:104, h2:64, h3:40, body:30, small:22, micro:16};
export const PAD = 96;
```

- [ ] **Step 3: Register fonts with `loadFont` at module scope, with `delayRender` handled by the package**

`src/fonts.ts` exports `loadVideoFonts()` calling `Promise.all([...loadFont({family,url:staticFile(...),weight})])`.

- [ ] **Step 4: Render the specimen and look at it**

Run: `cd video && npx remotion still Specimen out/specimen.png --frame=0`
Expected: `out/specimen.png` shows the title in Newsreader serif, body in Inter, a code line in JetBrains Mono, plus all nine color swatches. Inspect the PNG; if any family falls back, the glyph shapes will be wrong — fix before continuing.

- [ ] **Step 5: Commit**

```bash
git add video/src/theme.ts video/src/fonts.ts video/public/fonts video/src/Root.tsx
git commit -m "feat(video): add academic theme and bundled fonts"
```

---

### Task 4: Reusable components and a component gallery

**Files:**
- Create: `video/src/components/SceneShell.tsx`, `Kicker.tsx`, `Stat.tsx`, `Callout.tsx`, `CodeBlock.tsx`, `Terminal.tsx`, `BarChart.tsx`, `R2Ladder.tsx`, `SplitBar.tsx`, `FeatureGrid.tsx`, `ModelCard.tsx`
- Modify: `video/src/Root.tsx` (add `<Still id="Kit">`)
- Create: `video/src/components/Kit.tsx`

**Interfaces (exact, later tasks depend on these):**

```ts
SceneShell: {index: number; total: number; kicker: string; title?: string; children: React.ReactNode}
BarChart:   {rows: {label: string; value: number; tone?: 'accent'|'warn'|'mute'}[]; unit: string; enterAt: number; stagger?: number}
R2Ladder:   {steps: {value: number; label: string; tone: 'accent'|'mute'|'danger'}[]; enterAt: number}
CodeBlock:  {code: string; language: 'python'; highlight?: number[]; tone?: 'ok'|'bad'; label?: string; enterAt: number}
Terminal:   {lines: string[]; typing?: string; enterAt: number}
SplitBar:   {segments: {label: string; value: number; tone: 'accent'|'mute'|'warn'}[]; enterAt: number}
FeatureGrid:{features: string[]; groups: {label: string; count: number; tone: 'accent'|'warn'|'mute'}[]; enterAt: number}
ModelCard:  {name: string; note: string; glyph: 'arrow'|'line'|'curve'|'tree'|'forest'; tone: 'accent'|'warn'|'mute'; enterAt: number}
Stat:       {value: string; label: string; tone?: 'accent'|'warn'|'danger'; enterAt: number}
Callout:    {title: string; body: string; tone: 'accent'|'warn'|'danger'; enterAt: number}
```

Every component animates only from `enterAt` using `useCurrentFrame`, `interpolate` with `extrapolateLeft/Right: 'clamp'`, and `spring({damping: 200})` at most. No `Math.random`, no `Date.now`.

- [ ] **Step 1: Build `SceneShell` first** — it owns the persistent frame: top-left `NWTC M2 · t+1`, bottom-right `${index}/${total}`, 2 px progress rule at the bottom scaled by the composition's progress, and a 96 px safe margin.

- [ ] **Step 2: Build the remaining components in the order listed**, each with its animation window inside the first 20 frames of `enterAt`.

- [ ] **Step 3: Compose `Kit.tsx`** showing every component once, stacked at readable size, with a caption naming it.

- [ ] **Step 4: Render three stills of the gallery and inspect**

Run: `cd video && npx remotion still Kit out/kit-0.png --frame=0 && npx remotion still Kit out/kit-45.png --frame=45 && npx remotion still Kit out/kit-90.png --frame=90`
Expected: at frame 0 elements are still entering (nothing clipped mid-word); at 45 and 90 all numbers are fully rendered and no text crosses the 96 px margin.

- [ ] **Step 5: Commit**

```bash
git add video/src/components video/src/Root.tsx
git commit -m "feat(video): add reusable scene components with gallery"
```

---

### Task 5: Generate the seven narration files

**Files:**
- Create: `video/public/audio/scene-01.mp3` … `scene-07.mp3`
- Create: `video/scripts/download-audio.mjs` (helper that curls a URL to a path)
- Modify: `video/src/data/audio.json` (diagnostic copy only, never used for timing)

**Interfaces:**
- Consumes: `video/narration/scene-0N.txt` verbatim.
- Produces: seven MP3s, 44.1 kHz, one per scene.

- [ ] **Step 1: Generate scene 1 only, then stop and measure**

Call `creative_generate_speech` with `voice_id: 'RWiGLY9uXI70QL540WNd'`, `model_id: 'eleven_multilingual_v2'`, `prompt` = exact file content, `generations_count: 1`. Never call it twice for the same scene; a second call charges again.

- [ ] **Step 2: Poll until complete, then download**

`creative_get_flow_run_status({flow_id, session_ids})` until `all_completed`. Take `media[0].master_url` and `curl -L` it to `video/public/audio/scene-01.mp3`. Verify with `ffprobe -v error -show_entries format=duration -of csv=p=0` that duration > 20 s.

- [ ] **Step 3: Calibrate before spending the rest**

Compute observed chars/second = 490 / duration. Expected range 12–17. If duration > 42 s for scene 1, the whole script will not fit 5 minutes: trim scene 3 and scene 5 by one sentence each **before** generating them, and record the new totals in `video/script.md`.

- [ ] **Step 4: Generate scenes 2–7 one at a time**, repeating steps 1–2. After each, append the duration to `video/src/data/audio.json` and listen for a misread number. If a number is misread, rewrite that scene's text with the number spelled differently and regenerate **that scene only**.

- [ ] **Step 5: Verify the budget**

Run: `cd video && node -e "const a=require('./src/data/audio.json');const t=Object.values(a).reduce((s,x)=>s+x,0);console.log((t/60).toFixed(2)+' min')"`
Expected: between 4.4 and 5.3. If over 5.3, trim narration; do not speed up playback.

- [ ] **Step 6: Commit**

```bash
git add video/public/audio video/src/data/audio.json video/scripts/download-audio.mjs
git commit -m "feat(video): add Indonesian narration for seven scenes"
```

---

### Task 6: Wire the composition to the real audio durations

**Files:**
- Create: `video/src/scenes.ts`, `video/src/audio-duration.ts`
- Modify: `video/src/Video.tsx`, `video/src/Root.tsx`

**Interfaces:**
- Produces: `SCENES: {id: string; file: string; Component: React.FC}[]` (7 entries, order fixed); `getAudioDuration(src: string): Promise<number>` (mediabunny `Input` + `UrlSource`).
- `Video` props: `{starts: number[]; durations: number[]}` computed in `calculateMetadata`.

- [ ] **Step 1: `scenes.ts`** exports the registry with component references and audio filenames.

- [ ] **Step 2: `Video.tsx` computes timing at render time**

```tsx
export const calculateMetadata: CalculateMetadataFunction<{}> = async () => {
  const durations = await Promise.all(SCENES.map((s) => getAudioDuration(staticFile(`audio/${s.file}`))));
  const frames = durations.map((d) => Math.ceil((d + 0.6) * 30));
  return {durationInFrames: frames.reduce((a, b) => a + b, 0), props: {durations: frames, starts: ...}};
};
```

Audio: each scene renders `<Audio src={staticFile(...)} />` as its first child inside its `<Series.Sequence>`, so a scene cannot exist without sound.

- [ ] **Step 3: Fail loudly on missing audio**

In each scene, `if (!existsSync(...))` is not available in the browser bundle; instead, `getAudioDuration` rejects during `calculateMetadata`, which aborts the render. Do not wrap it in try/catch.

- [ ] **Step 4: Verify total duration against the sum of MP3s**

Run: `cd video && npx remotion compositions`
Expected: `WindForecast 1920x1080 30fps N frames` where `N/30` is within 5 s of `sum(durations) + 7*0.6`.

- [ ] **Step 5: Commit**

```bash
git add video/src/scenes.ts video/src/Video.tsx video/src/audio-duration.ts video/src/Root.tsx
git commit -m "feat(video): derive scene timing from narration audio"
```

---

### Task 7: Scene 1 (hook) and Scene 2 (data contract)

**Files:**
- Create: `video/src/scenes/Scene01Hook.tsx`, `Scene02Data.tsx`
- Modify: `video/src/scenes.ts`

- [ ] **Step 1: Scene 1** — title block (kicker, title, subtitle, name/NIM/course/lecturer/UNESA), then the 1,826-point wind line drawn left→right, then `R² 0,97` and its fall to `0,0827`. Use `daily.json` for the line; use `meta.paperR2` and `metrics.models` for the numbers.

- [ ] **Step 2: Scene 2** — tower SVG (stroke-dashoffset reveal), 1,440 ticks collapsing to one bar, counters 2,629,440 → 1,826 → 60, then the day-t / day-t+1 contract with feature chips locking at `23:59` and tomorrow's weather struck out.

- [ ] **Step 3: Render stills at scene start, midpoint, end** and inspect text bounds, number formatting (comma decimal, Indonesian), and that nothing overlaps the persistent frame.

- [ ] **Step 4: Commit**

```bash
git add video/src/scenes/Scene01Hook.tsx video/src/scenes/Scene02Data.tsx video/src/scenes.ts
git commit -m "feat(video): add hook and data-contract scenes"
```

---

### Task 8: Scene 3 (leakage) with real code and real test output

**Files:**
- Create: `video/public/data/pytest.txt`, `video/src/scenes/Scene03Leakage.tsx`
- Modify: `video/src/scenes.ts`

- [ ] **Step 1: Capture the real test output, once**

```bash
cd /home/galangzzz/Development/machine-learning/ml-ta && uv run pytest -q 2>&1 | tail -3 > /tmp/pytest.txt && cat /tmp/pytest.txt
```
Copy the exact lines into `video/public/data/pytest.txt`. Do not paraphrase and do not invent test names.

- [ ] **Step 2: Build the two code panels** with `CodeBlock`: left `out[cols].interpolate(limit_area="inside")` labelled `dilarang`, right `out[cols] = out[cols].ffill(limit=limit)` labelled `dipakai`. Snippets come verbatim from `scripts/preprocess.py` (docstring of `fill_feature_gaps`) and the notebook's gap-fill cell; elide with `…` and keep line breaks as in the source.

- [ ] **Step 3: Animate the leak** — a cell labelled `t+1` lights `danger`, an arrow curves into cell `t`, a strike-through lands, then the allowed arrow runs only from `t-2`/`t-1` into `t`.

- [ ] **Step 4: Terminal beat** — type `uv run pytest -q`, then print the file's lines, ending on `15 passed`.

- [ ] **Step 5: Split bar** — `2019–2021 1.078` | `2022 365` | `2023 365`, with `tidak ada shuffling` and a hairline on the test segment.

- [ ] **Step 6: Render stills, inspect, commit**

```bash
git add video/public/data/pytest.txt video/src/scenes/Scene03Leakage.tsx video/src/scenes.ts
git commit -m "feat(video): add leakage scene with real code and test output"
```

---

### Task 9: Scenes 4–5 (models, results)

**Files:**
- Create: `video/src/scenes/Scene04Models.tsx`, `Scene05Results.tsx`
- Modify: `video/src/scenes.ts`

- [ ] **Step 1: Scene 4** — five `ModelCard`s entering on the beat, the 16-cell `FeatureGrid` grouping `lag0–7` (8), `wind_dir_sin/cos` (2), meteorology (4), `doy_sin/cos` (2). The grid must read from `meta.features` and fail if the sum ≠ 16.

- [ ] **Step 2: TimeSeriesSplit diagram** — three folds, each a train bar followed by a test block; label `hanya di dalam data latih`.

- [ ] **Step 3: Scene 5** — `BarChart` from `metrics.json` sorted ascending by RMSE so persistence is drawn first and SVR last; tone map: Persistence `warn`, SVR `accent`, others `mute`. Reference line at `persistenceRmse`.

- [ ] **Step 4: R² ladder** — 0,97 → 0,4819 → 0,0827 with protocol labels; the last step in `danger`.

- [ ] **Step 5: Number formatting** — one helper `fmt(n, digits)` producing Indonesian decimals (comma) with a thin space for thousands. Every chart and stat uses it; no `toFixed` calls inside scenes.

- [ ] **Step 6: Render stills at the moment each number is spoken, inspect for clipping, commit**

```bash
git add video/src/scenes/Scene04Models.tsx video/src/scenes/Scene05Results.tsx video/src/scenes.ts
git commit -m "feat(video): add model and results scenes"
```

---

### Task 10: Scenes 6–7 (drivers, close)

**Files:**
- Create: `video/src/scenes/Scene06Drivers.tsx`, `Scene07Close.tsx`
- Modify: `video/src/scenes.ts`

- [ ] **Step 1: Scene 6** — top-6 permutation bars from `features.json` (indices 0–5 after sorting), wind direction and season in `accent`, temperature in `mute` with the note `peringkat 4, bukan 1`.

- [ ] **Step 2: Season panel** — four columns, SVR vs persistence RMSE from `errors.json`, persistence consistently taller; DJF annotated `2,73 vs 3,68`.

- [ ] **Step 3: High-wind callout** — `tertile angin tinggi: SVR 3,02 — lebih buruk dari Random Forest 2,73` from `errors.json`.

- [ ] **Step 4: Scene 7** — three numbered takeaways, then the closing card with the exact identity strings and the credit line `Narasi: ElevenLabs · Suara: Putra`.

- [ ] **Step 5: Render stills, inspect, commit**

```bash
git add video/src/scenes/Scene06Drivers.tsx video/src/scenes/Scene07Close.tsx video/src/scenes.ts
git commit -m "feat(video): add drivers and closing scenes"
```

---

### Task 11: Render, inspect, subtitle, and ship

**Files:**
- Create: `video/scripts/build-srt.mjs`, `video/captions/wind-forecast-explainer.srt`, `video/README.md`
- Create (generated): `video/out/wind-forecast-explainer.mp4`

- [ ] **Step 1: Render the full video**

```bash
cd video && npx remotion render WindForecast out/wind-forecast-explainer.mp4 --codec=h264 --crf=18 --audio-bitrate=192k
```
Expected: exit 0, file > 40 MB.

- [ ] **Step 2: Verify the container, not the vibes**

```bash
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames -of default=nw=1 out/wind-forecast-explainer.mp4
ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,channels -of default=nw=1 out/wind-forecast-explainer.mp4
```
Expected: `1920`, `1080`, `30/1`, one AAC stereo stream, duration 4:40–5:20.

- [ ] **Step 3: Inspect six frames across the film**

```bash
cd video && npx remotion render WindForecast out/frames --frames=0,900,2400,4200,6300,8700 --image-format=png
```
Look at each PNG. Check: no clipped text, no overlapping labels, correct decimal comma, palette respected, closing card identity correct.

- [ ] **Step 4: Watch it end to end, listening for audio**

Confirm each scene's narration starts on its first frame and ends before the cut; no scene is silent; no number is misread. If one scene fails, fix the scene and re-render; if the narration itself is wrong, regenerate only that MP3 (budget permitting) and re-render.

- [ ] **Step 5: Build the subtitle file**

`build-srt.mjs` splits each narration file into sentences, allocates each sentence a span proportional to its character count inside the measured scene audio duration, offsets by the scene start, and writes `captions/wind-forecast-explainer.srt` with `HH:MM:SS,mmm` timestamps and ≤ 42 characters per line, max 2 lines.

- [ ] **Step 6: Write `video/README.md`**

Include: prerequisites, `npm run data`, the audio regeneration procedure and its character budget, `npx remotion render …`, where the storyboard and script live, and the ElevenLabs attribution requirement.

- [ ] **Step 7: Commit**

```bash
git add video/scripts/build-srt.mjs video/captions video/README.md video/out/wind-forecast-explainer.mp4
git commit -m "feat(video): render final explainer and add subtitles"
```

---

## Self-Review

- **Spec coverage:** storyboard scenes 1–7 → Tasks 7–10; design system → Task 3; data provenance → Task 2; narration and budget → Task 5; timing → Task 6; render and inspection → Task 11. Captions and packaging are Task 11.
- **Step scan:** each step names one artifact and one check. The only steps with more than one artifact are Task 4's component batch (deliberate: they share one gallery and one inspection pass) and Task 9's two scenes (share one chart primitive).
- **Type consistency:** `BarChart`, `R2Ladder`, `CodeBlock`, `Terminal`, `SplitBar`, `FeatureGrid`, `ModelCard` signatures are declared once in Task 4 and referenced by name in Tasks 7–10. `getAudioDuration` is declared in Task 6 and used nowhere else. `fmt()` is introduced in Task 9 Step 5 and used by Tasks 9–10.
- **Review focus mapping:** (1) Task 2 assertions; (2) Task 6 calculateMetadata rejection + Task 11 audio stream check; (3) Task 6 render-time computation; (4) Tasks 7–10 still inspection; (5) Task 3 specimen still.
