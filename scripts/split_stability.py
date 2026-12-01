"""Monthly split-stability check for the Altork (2025) replication."""

from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.model_selection import train_test_split


def split_42_9_9(
    X: pd.DataFrame, y: pd.Series, seed: int
) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame, pd.Series, pd.Series, pd.Series]:
    """Reproduce the paper's 70/15/15 split on 60 observations: 42/9/9."""
    X_trainval, X_test, y_trainval, y_test = train_test_split(
        X, y, test_size=0.15, random_state=seed
    )
    X_train, X_val, y_train, y_val = train_test_split(
        X_trainval,
        y_trainval,
        test_size=len(X_test) / len(X_trainval),
        random_state=seed,
    )
    return X_train, X_val, X_test, y_train, y_val, y_test


def run_split_stability(
    monthly: pd.DataFrame,
    features: list[str],
    target: str = "wind_speed_50m",
    n_splits: int = 1000,
    seed: int = 0,
) -> pd.DataFrame:
    """Repeat the exact monthly split and return one R²/RMSE row per split.

    Linear Regression is intentional: it has no hyperparameters, so all
    variation comes from which nine months land in the test set.
    """
    data = monthly.dropna(subset=features + [target])
    X = data[features]
    y = data[target]

    rows = []
    for index in range(n_splits):
        split_seed = seed + index
        X_train, X_val, X_test, y_train, y_val, y_test = split_42_9_9(
            X, y, split_seed
        )
        model = LinearRegression().fit(
            pd.concat([X_train, X_val]), pd.concat([y_train, y_val])
        )
        pred = model.predict(X_test)
        mse = mean_squared_error(y_test, pred)
        rows.append(
            {
                "split": index,
                "seed": split_seed,
                "r2": float(r2_score(y_test, pred)),
                "rmse": float(np.sqrt(mse)),
            }
        )

    return pd.DataFrame(rows)


def summarize_split_stability(frame: pd.DataFrame) -> pd.Series:
    """Summarize the R² distribution from :func:`run_split_stability`."""
    r2 = frame["r2"]
    return pd.Series(
        {
            "n_splits": int(len(frame)),
            "median": float(r2.median()),
            "p05": float(r2.quantile(0.05)),
            "p95": float(r2.quantile(0.95)),
            "min": float(r2.min()),
            "max": float(r2.max()),
            "share_gt_090": float((r2 > 0.90).mean()),
            "share_gt_095": float((r2 > 0.95).mean()),
            "share_gt_097": float((r2 > 0.97).mean()),
        },
        name="value",
    )
