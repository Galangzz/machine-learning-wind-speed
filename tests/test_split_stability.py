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
