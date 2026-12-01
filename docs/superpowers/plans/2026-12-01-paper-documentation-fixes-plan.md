# Paper Documentation Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align `rmc.md`, `report.md`, and `review_jurnal_kelompok_11.md` with the details actually reported in the Altork (2025) PDF, and correct claims that the paper does not specify details it does report.

**Architecture:** Documentation-only changes. No code, no experiment rerun. The paper's Table 1, site description, split/normalization, and missing-detail caveats are added where they belong.

**Spec:** `docs/superpowers/specs/2026-11-24-wind-speed-forecasting-design.md`; source PDF in the repo root.

## Global Constraints

- Work on branch `thesis-split-stability` (the branch that has the current report).
- Read-only on the PDF; do not commit the PDF.
- Do not change any result CSV or rerun the notebook.
- All paper numbers must match the PDF text/Table 1 exactly; all study numbers must match `results/` or the report's existing tables.
- The report's figure numbering already includes the split-stability figure; do not renumber figures.
- Do not stage `scripts/download_data.py`, `assignment-requirements.md`, or `rmc.md` until the RMC is edited and intentionally added.

## Review Focus

1. **Overclaiming.** The report currently says the paper does not detail the split; it does report 70/15/15 and Min-Max. Correct to "reports proportions/normalization, but not seed/assignment, hyperparameters, or monthly aggregation."
2. **Data-match evidence.** Add the paper's Table 1 stats next to the study's monthly stats; this supports that the R² gap is not a data difference.
3. **Variance arithmetic.** Use the paper's own Table 1 variance 0.50 and the implied test variance 2.91; state it is near the maximum possible for 9 points (2.916), not above it.
4. **RMC completeness.** Add site details, Table 1, split sizes, and the missing-detail caveats.
5. **Review accuracy.** Correct the UTS review's claim that the split method is unexplained.

---

## File Structure

```
rmc.md                              # add site details, Table 1, split, caveats
report.md                           # §2.1, §3.4, §4.7, §5, §7.4
review_jurnal_kelompok_11.md        # weakness #3 wording
docs/superpowers/plans/2026-12-01-paper-documentation-fixes-plan.md
```

---

### Task 1: Update the RMC

**Files:**
- Modify: `rmc.md`

- [ ] **Step 1: Add site and measurement details after the dataset table**

Add: coordinates 39.9106 N, 105.2347 W; elevation 1855 m AMSL; MST; 82-m tower; temperature at three levels, wind speed/direction at six levels; other parameters (dew point, barometric pressure, total liquid precipitation, solar radiation); 60 monthly observations; split 70/15/15 (42/9/9); random assignment/seed not reported; monthly aggregation method not detailed.

- [ ] **Step 2: Add the paper's Table 1 statistics**

Add a table with the paper's min, max, std, variance, median, and mean for Ta, RH, pressure, precipitation, wind direction, and wind speed. Add the note that the text calls 4.25 m/s "average" while Table 1 reports mean 4.40 and median 4.25.

- [ ] **Step 3: Clarify what the paper does and does not report**

Update §7 (preprocessing), §8 (model configuration), §10 (sensitivity), and §12 (limitations):
- Reports: 70/15/15, Min-Max [−1, 1], MATLAB toolbox, five inputs, 60 monthly observations.
- Does not report: exact C/gamma/epsilon, tree depth/leaf size, random seed/assignment, monthly aggregation method, sensitivity calculation procedure.

- [ ] **Step 4: Add a short "Catatan metodologis"**

State that the R² 0.97 is sensitive to the nine test months and cannot be reproduced without the missing details. Keep it factual.

---

### Task 2: Update the report

**Files:**
- Modify: `report.md`

- [ ] **Step 1: §2.1 — add the paper's site details**

Add one sentence with coordinates, elevation, MST, 82-m tower, and measurement levels. Mention the additional parameters only if useful; keep it concise.

- [ ] **Step 2: §3.4 — add the paper column and monthly median**

Change the descriptive-statistics table to four columns: Harian, Bulanan, Paper (bulanan). Add the monthly median 4.2096. Use the paper's Table 1 values: mean 4.40, std 0.71, min 3.34, median 4.25, max 6.56. Add one sentence that the monthly mean/std match the paper, so the R² gap is not a data difference.

- [ ] **Step 3: §4.7 — correct the split description**

State that the paper reports 70% train and the remainder split equally, plus Min-Max [−1, 1], but does not report the seed/random assignment; `random_state=42` is the study's choice.

- [ ] **Step 4: §5 — correct the "paper does not detail" sentence and add the variance argument**

Replace "paper tidak merinci hyperparameter, mekanisme split, dan detail agregasi" with "paper merinci proporsi 70/15/15 dan normalisasi Min-Max, tetapi tidak merinci nilai hyperparameter, seed/penugasan acak split, dan metode agregasi bulanan." Add: the paper's Table 1 variance is 0.50; MSE 0.087352 and R² 0.97 imply a test variance of 2.91, about 99.9% of the maximum possible for nine points in the paper's range (3.34–6.56; max 2.916). This requires an almost extreme test set, not a typical random split; it is consistent with the 1,000-split maximum R² 0.9160.

- [ ] **Step 5: §7.4 — correct the same overclaim**

State what the paper reports and what it does not; add the implied-variance point in one sentence.

---

### Task 3: Update the UTS review

**Files:**
- Modify: `review_jurnal_kelompok_11.md`

- [ ] **Step 1: Correct weakness #3**

Replace "konfigurasi hiperparameter, prosedur pemilihan model, dan cara pembagian data belum dijelaskan" with: the paper explains 70/15/15 and Min-Max, but does not report hyperparameter values, the random seed/assignment, or the monthly aggregation method.

---

### Task 4: Verify and commit

- [ ] **Step 1: Check all paper numbers**

Compare every number added from the paper with `/tmp/opencode/paper.txt` (Table 1, Table 2, split, site). Fix any mismatch.

- [ ] **Step 2: Check study numbers**

Compare the monthly stats (mean 4.4004, std 0.7070, min 3.4191, median 4.2096, max 6.4758) with `data/processed/monthly.csv` or the existing report table.

- [ ] **Step 3: Run the test suite**

Run: `uv run pytest -q`
Expected: 18 passed. Documentation changes do not affect code.

- [ ] **Step 4: Check the report renders**

Confirm the table columns and figure numbering are unchanged; no broken Markdown.

- [ ] **Step 5: Commit**

```bash
git add rmc.md report.md review_jurnal_kelompok_11.md docs/superpowers/plans/2026-12-01-paper-documentation-fixes-plan.md
git commit -m "docs(thesis): complete paper details from the PDF"
```

Do not stage `scripts/download_data.py`, `assignment-requirements.md`, or the PDF.
