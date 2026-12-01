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
    same_period = result[
        result["setup"].isin(["Bulanan same-period", "Harian same-period"])
    ]
    assert (same_period["features"] == 5).all()


def test_build_task_decomposition_accepts_period_monthly_index():
    monthly = make_monthly().copy()
    monthly.index = pd.period_range("2019-01", periods=len(monthly), freq="M")
    result = build_task_decomposition(
        monthly, make_daily(), make_sup(), FEATURES_16
    )
    assert len(result) == 5
