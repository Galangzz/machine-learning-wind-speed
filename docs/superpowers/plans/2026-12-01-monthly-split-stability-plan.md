# Monthly Split Stability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a 1,000-split robustness check to the monthly replication so the thesis can show that R² 0,48 is a normal draw and R² 0,97 is not reproducible from nine test months.

**Architecture:** A small reusable module `scripts/split_stability.py` runs the exact 42/9/9 protocol 1,000 times with Linear Regression and returns one row per split. The notebook gains a new section 4.4 that calls it, writes two CSVs, and plots a histogram. The report gains a short subsection and the figure.

**Tech Stack:** Python 3.14 via `uv`, pandas, numpy, scikit-learn, matplotlib, pytest.

**Spec:** `docs/superpowers/specs/2026-11-24-wind-speed-forecasting-design.md` and `report.md` §5.

## Global Constraints

- Work on branch `thesis-split-stability`.
- Do not modify the main t+1 experiment, its results, or the thesis design doc.
- The split protocol must match the replication exactly: 60 observations → 42 train / 9 validation / 9 test; refit on train+validation (51); evaluate on the 9 test months.
- Use Linear Regression only. It has no hyperparameters, so the variation is purely split-driven.
- Seeds: `seed + i` for `i = 0..999`, with default `seed=0`. Seed 42 is included, so the thesis's actual split is one of the draws.
- Do not stage the pre-existing `scripts/download_data.py` formatting change. The pre-existing `main.ipynb` import reformat is formatting-only and may be included in the notebook commit.
- All report numbers must come from `results/monthly_split_stability_summary.csv` or program output.
- Keep the notebook executable from top to bottom.

## Review Focus

1. **Protocol drift.** A different split ratio or a fit on train only would change the R² distribution. `test_split_42_9_9_sizes` pins 42/9/9.
2. **Determinism.** Re-running the function must give identical R² values. `test_run_split_stability_is_deterministic` pins it.
3. **Summary math.** Median, percentiles, and `share_gt_097` must match the raw CSV. `test_summarize_split_stability` pins a known series.
4. **Figure readability.** R² can be below −18; a raw histogram hides the mass near 0. Clip the histogram to [−1, 1] and annotate how many splits are outside the range.
5. **Report drift.** The report must quote the summary CSV, not the conversation. Cross-check every number before committing.

---

## File Structure

```
scripts/split_stability.py          # split helper, 1,000-split runner, summary
tests/test_split_stability.py       # protocol, determinism, summary tests
main.ipynb                          # new section 4.4
results/monthly_split_stability.csv
results/monthly_split_stability_summary.csv
results/figures/fig_monthly_split_stability.png
report.md                           # §5 paragraph + figure
```

---

### Task 1: Split stability module

**Files:**
- Create: `scripts/split_stability.py`
- Test: `tests/test_split_stability.py`

**Interfaces:**
- `split_42_9_9(X, y, seed) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame, pd.Series, pd.Series, pd.Series]` returns `X_train, X_val, X_test, y_train, y_val, y_test`.
- `run_split_stability(monthly, features, target="wind_speed_50m", n_splits=1000, seed=0) -> pd.DataFrame` returns columns `split`, `seed`, `r2`, `rmse`.
- `summarize_split_stability(frame) -> pd.Series` returns `n_splits`, `median`, `p05`, `p95`, `min`, `max`, `share_gt_090`, `share_gt_095`, `share_gt_097`.

- [ ] **Step 1: Write the failing tests**

```python
# tests/test_split_stability.py
import numpy as np
import pandas as pd
import pytest

from scripts.split_stability import (
    run_split_stability,
    split_42_9_9,
    summarize_split_stability,
)

FEATURES = ["a", "b", "c", "d", "e"]


def make_monthly(n: int = 60, seed: int = 0) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    data = {column: rng.normal(size=n) for column in FEATURES}
    data["wind_speed_50m"] = rng.normal(5.0, 1.0, size=n)
    return pd.DataFrame(data)


def test_split_42_9_9_sizes():
    monthly = make_monthly()
    X, y = monthly[FEATURES], monthly["wind_speed_50m"]
    X_train, X_val, X_test, y_train, y_val, y_test = split_42_9_9(X, y, seed=42)
    assert (len(X_train), len(X_val), len(X_test)) == (42, 9, 9)
    assert (len(y_train), len(y_val), len(y_test)) == (42, 9, 9)


def test_run_split_stability_is_deterministic():
    monthly = make_monthly()
    first = run_split_stability(monthly, FEATURES, n_splits=20)
    second = run_split_stability(monthly, FEATURES, n_splits=20)
    pd.testing.assert_frame_equal(first, second)
    assert len(first) == 20
    assert {"split", "seed", "r2", "rmse"}.issubset(first.columns)
    assert np.isfinite(first["r2"]).all()


def test_summarize_split_stability():
    frame = pd.DataFrame({"r2": [0.1, 0.2, 0.3, 0.97]})
    summary = summarize_split_stability(frame)
    assert summary["n_splits"] == 4
    assert summary["median"] == pytest.approx(0.25)
    assert summary["max"] == pytest.approx(0.97)
    assert summary["share_gt_095"] == pytest.approx(0.25)
    assert summary["share_gt_097"] == pytest.approx(0.0)
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `uv run pytest -q tests/test_split_stability.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'scripts.split_stability'`.

- [ ] **Step 3: Implement `scripts/split_stability.py`**

`split_42_9_9` uses `train_test_split(..., test_size=0.15, random_state=seed)` then splits the remaining 51 into 42/9 with `test_size=len(X_test) / len(X_trainval)`, matching the notebook. `run_split_stability` drops rows missing `features + [target]`, loops `i` in `range(n_splits)`, calls `split_42_9_9` with `seed + i`, fits `LinearRegression()` on `pd.concat([X_train, X_val])`, and records `split=i`, `seed=seed+i`, `r2`, `rmse`. `summarize_split_stability` returns the named summary series.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `uv run pytest -q tests/test_split_stability.py -v`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add scripts/split_stability.py tests/test_split_stability.py
git commit -m "feat(thesis): add monthly split stability module"
```

---

### Task 2: Notebook section 4.4

**Files:**
- Modify: `main.ipynb` (insert after cell 21, before the `## 5.` markdown cell)

**Interfaces:**
- Consumes: `monthly`, `sanity_features`, `sanity_target`, `RESULTS_DIR`, `FIG_DIR`, `sanity_results`, `plt`.
- Produces: `results/monthly_split_stability.csv`, `results/monthly_split_stability_summary.csv`, `results/figures/fig_monthly_split_stability.png`.

- [ ] **Step 1: Add a markdown cell**

Title: `### 4.4 Stabilitas split (1.000 split)`. Text: the replication uses nine test months; to test whether R² 0,48 is a normal draw, repeat the exact 42/9/9 split 1,000 times with Linear Regression and summarize the distribution.

- [ ] **Step 2: Add a code cell**

```python
from scripts.split_stability import run_split_stability, summarize_split_stability

stability = run_split_stability(
    monthly, sanity_features, sanity_target, n_splits=1000
)
stability.to_csv(RESULTS_DIR / "monthly_split_stability.csv", index=False)

summary = summarize_split_stability(stability)
summary.to_frame("value").to_csv(
    RESULTS_DIR / "monthly_split_stability_summary.csv"
)
display(summary.to_frame("value").round(4))

fig, ax = plt.subplots(figsize=(9, 4))
clipped = stability["r2"].clip(lower=-1, upper=1)
ax.hist(clipped, bins=50, color="#4C78A8", edgecolor="white")
thesis_r2 = sanity_results.loc[
    sanity_results["model"] == "Linear Regression", "R2"
].iloc[0]
ax.axvline(thesis_r2, color="#F58518", label=f"Replikasi tesis ({thesis_r2:.4f})")
ax.axvline(0.97, color="#E45756", label="Paper (0,97)")
ax.set_xlabel("R² pada 9 bulan uji")
ax.set_ylabel("Jumlah split")
ax.set_title("Stabilitas R² replikasi bulanan (1.000 split)")
ax.legend()
n_clipped = int((stability["r2"] < -1).sum())
ax.text(
    0.02, 0.95, f"{n_clipped} split < -1 tidak ditampilkan",
    transform=ax.transAxes, va="top", fontsize=8,
)
fig.tight_layout()
fig.savefig(FIG_DIR / "fig_monthly_split_stability.png", dpi=150)
plt.show()
```

- [ ] **Step 3: Run the notebook headless**

Run: `uv run jupyter nbconvert --to notebook --execute main.ipynb --output /tmp/opencode/main_executed.ipynb`
Expected: exit 0; the two CSVs and the PNG exist.

- [ ] **Step 4: Commit**

```bash
git add main.ipynb results/monthly_split_stability.csv results/monthly_split_stability_summary.csv results/figures/fig_monthly_split_stability.png
git commit -m "feat(thesis): add monthly split stability to notebook"
```

---

### Task 3: Report subsection

**Files:**
- Modify: `report.md` §5 (after the sanity-check table and before §5.1 or the three differences)

**Interfaces:**
- Consumes: `results/monthly_split_stability_summary.csv` and the figure.

- [ ] **Step 1: Read the summary CSV**

Run: `cat results/monthly_split_stability_summary.csv`

- [ ] **Step 2: Add a paragraph and figure**

Use the exact summary values. Suggested text: the replication is repeated 1,000 times with different random splits; the median R² is X, the 5–95% range is Y–Z, the maximum is W, and no split reaches 0.97. This shows that R² 0,48 is a normal draw and the paper's 0.97 is not reproducible from nine test months. Add:

```markdown
![Stabilitas R² replikasi bulanan](results/figures/fig_monthly_split_stability.png)
*Gambar X. Distribusi R² dari 1.000 split acak pada replikasi bulanan.*
```

- [ ] **Step 3: Cross-check every number**

Compare each number in the paragraph with the summary CSV. Fix any mismatch.

- [ ] **Step 4: Commit**

```bash
git add report.md
git commit -m "docs(thesis): report monthly split stability"
```

---

### Task 4: Final verification

- [ ] **Step 1: Run the full test suite**

Run: `uv run pytest -q`
Expected: all tests pass.

- [ ] **Step 2: Run the notebook headless one more time**

Run: `uv run jupyter nbconvert --to notebook --execute main.ipynb --output /tmp/opencode/main_executed.ipynb`
Expected: exit 0.

- [ ] **Step 3: Check the outputs**

Run: `ls results/monthly_split_stability.csv results/monthly_split_stability_summary.csv results/figures/fig_monthly_split_stability.png`
Expected: all three exist.

- [ ] **Step 4: Commit any remaining changes**

```bash
git status --short
```

Do not stage `scripts/download_data.py`.
