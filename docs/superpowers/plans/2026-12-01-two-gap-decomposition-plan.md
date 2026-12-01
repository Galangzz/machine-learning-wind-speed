# Two-Gap Framing and Task Decomposition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix P0–P2: separate the replication gap (0.97 → 0.48) from the task gap (0.48 → 0.08), add a measured decomposition of the task gap, caveat the sensitivity comparison, correct the Fine Tree note, and add the NREL data catalog DOI.

**Architecture:** A small `scripts/task_decomposition.py` runs four regression setups on the same chronological split and one SVR check, returning one row per setup. The notebook gains a section 8 that writes `results/task_decomposition.csv`. `report.md` §7.1, the abstract, and the conclusion use that CSV to separate the two gaps. The RMC and references get the remaining P1/P2 corrections.

**Tech Stack:** Python 3.14 via `uv`, pandas, numpy, scikit-learn, pytest.

**Spec:** `docs/superpowers/specs/2026-11-24-wind-speed-forecasting-design.md`; paper PDF in the repo root; current `report.md` and `rmc.md`.

## Global Constraints

- Work on branch `thesis-split-stability`.
- Do not modify the main t+1 model results or the split-stability outputs.
- All decomposition setups use the same chronological split: train 2019-2021, validation 2022, test 2023; fit on train+validation, evaluate on test.
- The daily same-period setup uses only the five meteorological features and targets the same day; no wind lags, no `lag0`.
- The daily t+1 five-feature setup uses day-t meteorology to predict day t+1; no day t+1 meteorology.
- Report numbers must come from `results/task_decomposition.csv` or existing `results/*.csv`.
- Keep the report's figure numbering unchanged; the decomposition is a table, not a figure.
- Do not stage `scripts/download_data.py`, the PDF, or `assignment-requirements.md`.

## Review Focus

1. **Same-period leakage.** The daily same-period row must use only the five meteo features, never `wind_speed_lag0`. `test_build_task_decomposition_uses_five_features_for_same_period` pins it.
2. **Horizon leakage.** The daily t+1 five-feature row must use day-t features and day-t+1 target; no day-t+1 meteo.
3. **Split consistency.** All rows use the same chronological boundaries, so the R² differences measure the task, not a different split.
4. **Report drift.** Every number in §7.1/abstract/conclusion matches `results/task_decomposition.csv`.
5. **Two-gap logic.** 0.97→0.48 is replication gap; 0.48→0.27 is resolution; 0.27→0.09 is horizon. No sentence may attribute the whole 0.97→0.08 drop to the daily task.

---

## File Structure

```
scripts/task_decomposition.py          # fit/evaluate, build the five-row table
tests/test_task_decomposition.py       # shape, split, same-period feature-set tests
main.ipynb                             # section 8: run and save the table
results/task_decomposition.csv
report.md                              # §6.3 caveat, §7.1 rewrite, abstract, conclusion, references
rmc.md                                 # Fine Tree Gini/entropy note, data DOI
docs/superpowers/plans/2026-12-01-two-gap-decomposition-plan.md
```

---

### Task 1: Task decomposition module

**Files:**
- Create: `scripts/task_decomposition.py`
- Test: `tests/test_task_decomposition.py`

**Interfaces:**
- `SANITY_FEATURES: list[str]` — the five paper inputs.
- `fit_evaluate(frame, features, target, split_col, model="lr") -> dict` — returns `{"n_test": int, "r2": float, "rmse": float}`; `model` is `"lr"` or `"svr"`; split is chronological by `split_col`.
- `build_task_decomposition(monthly, daily, sup, features_16, sanity_features=SANITY_FEATURES) -> pd.DataFrame` — returns five rows with columns `setup`, `features`, `model`, `n_test`, `r2`, `rmse`.

The five rows are:
1. `Bulanan same-period`, 5, LR.
2. `Harian same-period`, 5, LR.
3. `Harian t+1`, 5, LR.
4. `Harian t+1`, 16, LR.
5. `Harian t+1`, 16, SVR.

- [ ] **Step 1: Write the failing tests**

```python
# tests/test_task_decomposition.py
import numpy as np
import pandas as pd
import pytest

from scripts.task_decomposition import (
    SANITY_FEATURES,
    build_task_decomposition,
    fit_evaluate,
)

FEATURES_16 = [f"f{i}" for i in range(16)]


def make_daily(n: int = 1500, seed: int = 0) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    idx = pd.date_range("2019-01-01", periods=n, freq="D")
    data = {column: rng.normal(size=n) for column in SANITY_FEATURES}
    data["wind_speed_50m"] = rng.normal(5.0, 2.0, size=n)
    return pd.DataFrame(data, index=idx)


def make_monthly(n: int = 60, seed: int = 0) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    idx = pd.date_range("2019-01-01", periods=n, freq="MS")
    data = {column: rng.normal(size=n) for column in SANITY_FEATURES}
    data["wind_speed_50m"] = rng.normal(5.0, 1.0, size=n)
    return pd.DataFrame(data, index=idx)


def make_sup(n: int = 1500, seed: int = 0) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    idx = pd.date_range("2019-01-01", periods=n, freq="D")
    data = {column: rng.normal(size=n) for column in FEATURES_16}
    data["target"] = rng.normal(5.0, 2.0, size=n)
    data["target_date"] = idx + pd.Timedelta(days=1)
    return pd.DataFrame(data, index=idx)


def test_fit_evaluate_returns_metrics():
    daily = make_daily()
    frame = daily.copy()
    frame["day"] = frame.index
    result = fit_evaluate(frame, SANITY_FEATURES, "wind_speed_50m", "day")
    assert {"n_test", "r2", "rmse"}.issubset(result)
    assert result["n_test"] > 0
    assert np.isfinite(result["r2"])
    assert np.isfinite(result["rmse"])


def test_build_task_decomposition_returns_five_rows():
    result = build_task_decomposition(
        make_monthly(), make_daily(), make_sup(), FEATURES_16
    )
    assert len(result) == 5
    assert list(result["model"]).count("LR") == 4
    assert list(result["model"]).count("SVR") == 1
    assert (result["n_test"] > 0).all()


def test_build_task_decomposition_uses_five_features_for_same_period():
    result = build_task_decomposition(
        make_monthly(), make_daily(), make_sup(), FEATURES_16
    )
    same_period = result[result["setup"].isin(["Bulanan same-period", "Harian same-period"])]
    assert (same_period["features"] == 5).all()
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `uv run pytest -q tests/test_task_decomposition.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'scripts.task_decomposition'`.

- [ ] **Step 3: Implement `scripts/task_decomposition.py`**

`fit_evaluate` drops rows missing `features + [target]`, filters by `split_col`, fits on train+validation, and evaluates on test. Use `LinearRegression()` for `"lr"` and `make_pipeline(MinMaxScaler(feature_range=(-1, 1)), SVR(kernel="rbf"))` for `"svr"`.

`build_task_decomposition` adds a `month` column to `monthly`, a `day` column to `daily`, and a `daily_t1` frame with `target = wind_speed_50m.shift(-1)` and `target_date = index + 1 day`. It then appends the five rows using the same `sanity_features` for rows 1–3 and `features_16` for rows 4–5.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `uv run pytest -q tests/test_task_decomposition.py -v`
Expected: 3 passed.

- [ ] **Step 5: Commit**

```bash
git add scripts/task_decomposition.py tests/test_task_decomposition.py
git commit -m "feat(thesis): add task decomposition module"
```

---

### Task 2: Notebook section 8

**Files:**
- Modify: `main.ipynb` (append after section 7)

- [ ] **Step 1: Append a markdown cell**

`## 8. Task Decomposition`. Explain that four setups use the same chronological split: monthly same-period, daily same-period, daily t+1 with 5 features, and daily t+1 with 16 features; the SVR row connects to the thesis's best model.

- [ ] **Step 2: Append a code cell**

```python
from scripts.task_decomposition import build_task_decomposition

decomposition = build_task_decomposition(
    monthly, daily, sup, FEATURES, sanity_features
)
decomposition.to_csv(RESULTS_DIR / "task_decomposition.csv", index=False)
display(decomposition.round(4))
```

- [ ] **Step 3: Run the notebook headless**

Run: `uv run jupyter nbconvert --to notebook --execute main.ipynb --output /tmp/opencode/main_executed.ipynb`
Expected: exit 0; `results/task_decomposition.csv` exists.

- [ ] **Step 4: Commit**

```bash
git add main.ipynb results/task_decomposition.csv
git commit -m "feat(thesis): add task decomposition to notebook"
```

---

### Task 3: Two-gap framing in the report

**Files:**
- Modify: `report.md`

- [ ] **Step 1: Read the decomposition CSV**

Run: `cat results/task_decomposition.csv`

Use these exact values in the report.

- [ ] **Step 2: Rewrite §7.1**

Replace the current three-reason paragraph with two subsections:
- **Replication gap (0,97 → 0,4819).** Not caused by the daily task; both are monthly same-period. Causes: nine-point split, missing hyperparameter/seed/aggregation details, and the near-maximal implied test variance (2,91 vs max 2,916).
- **Task gap (0,4819 → 0,0827).** Table from `task_decomposition.csv`. Text: 0,4885 → 0,2702 is the resolution effect; 0,2702 → 0,0922 is the horizon effect; 16 features do not improve LR and only slightly help SVR. Do not use the old "hilangnya lag" explanation.

- [ ] **Step 3: Update the abstract and conclusion**

Abstract: replace the sentence that attributes the whole 0.97→0.08 gap to the protocol change with a two-gap sentence. Mention that the decomposition separates resolution and horizon effects. Conclusion item 4: add the replication gap (0,97→0,48) and the decomposition (0,48→0,27→0,09).

- [ ] **Step 4: Add the P2 variance sentence**

In §7.1 (and optionally the conclusion), state: Table 1 paper's monthly variance is 0,50; MSE 0,087352 and R² 0,97 imply a test variance of 2,91, about 99,9% of the maximum possible for nine points (2,916), so the paper's split is likely extreme.

- [ ] **Step 5: Cross-check every number**

For each metric in §7.1/abstract/conclusion, locate the same value in `results/task_decomposition.csv` or the existing results. Fix any mismatch.

- [ ] **Step 6: Commit**

```bash
git add report.md
git commit -m "docs(thesis): separate replication and task gaps"
```

---

### Task 4: P1 and P2 documentation fixes

**Files:**
- Modify: `report.md` (§6.3 caveat, references)
- Modify: `rmc.md` (Fine Tree note, data DOI)

- [ ] **Step 1: Add the sensitivity caveat to §6.3**

Add: the paper does not describe how its sensitivity values were computed; the reported values are normalized importance only. The comparison with the thesis's permutation importance is qualitative, not a like-for-like method comparison, and the tasks differ (monthly same-period vs daily t+1).

- [ ] **Step 2: Correct the Fine Tree note in `rmc.md`**

In §8, state: the paper mentions Gini/entropy, which are classification criteria; for a continuous regression target the appropriate criterion is MSE. The thesis uses `DecisionTreeRegressor` (MSE). Exact depth/leaf values are not reported.

- [ ] **Step 3: Add the NREL data catalog DOI**

Add the paper's data reference: Jager, D., & Andreas, A. (2014). *NREL National Wind Technology Center (NWTC): M2 Tower; Boulder, Colorado (Data).* NREL Data Catalog. https://doi.org/10.7799/1052222. Cite it alongside the 1996 report `DA-5500-56489` in `report.md` and the RMC data source row.

- [ ] **Step 4: Commit**

```bash
git add report.md rmc.md
git commit -m "docs(thesis): caveat sensitivity and complete data citation"
```

---

### Task 5: Final verification

- [ ] **Step 1: Run the full test suite**

Run: `uv run pytest -q`
Expected: all tests pass (18 existing + 3 new = 21).

- [ ] **Step 2: Run the notebook headless one more time**

Run: `uv run jupyter nbconvert --to notebook --execute main.ipynb --output /tmp/opencode/main_executed.ipynb`
Expected: exit 0; `results/task_decomposition.csv` exists.

- [ ] **Step 3: Check the report's two-gap logic**

Confirm no sentence attributes the whole 0.97→0.08 drop to the daily task. The replication gap and task gap must be named separately.

- [ ] **Step 4: Check the working tree**

Run: `git status --short`
Do not stage `scripts/download_data.py`, the PDF, or `assignment-requirements.md`.
