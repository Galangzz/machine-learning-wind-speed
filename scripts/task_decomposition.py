"""Task decomposition: resolution effect vs horizon effect."""

from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import MinMaxScaler
from sklearn.svm import SVR

SANITY_FEATURES = [
    "pressure",
    "temperature_50m",
    "wind_dir_deg",
    "relative_humidity",
    "precipitation",
]

TRAIN_END = pd.Timestamp("2021-12-31")
VAL_START = pd.Timestamp("2022-01-01")
VAL_END = pd.Timestamp("2022-12-31")
TEST_START = pd.Timestamp("2023-01-01")

# Matches results/best_params.json so the decomposition's SVR row is the
# same configuration as the thesis's best model.
SVR_PARAMS = {"kernel": "rbf", "C": 1, "epsilon": 0.01, "gamma": "scale"}


def fit_evaluate(
    frame: pd.DataFrame,
    features: list[str],
    target: str,
    split_col: str,
    model: str = "lr",
) -> dict[str, float | int]:
    """Fit on train+validation and evaluate on the 2023 test split."""
    data = frame.dropna(subset=features + [target]).copy()
    if isinstance(data[split_col].dtype, pd.PeriodDtype):
        data[split_col] = data[split_col].dt.to_timestamp()
    else:
        data[split_col] = pd.to_datetime(data[split_col])
    train = data[data[split_col] <= TRAIN_END]
    val = data[
        (data[split_col] >= VAL_START) & (data[split_col] <= VAL_END)
    ]
    test = data[data[split_col] >= TEST_START]

    X_fit = pd.concat([train[features], val[features]])
    y_fit = pd.concat([train[target], val[target]])

    if model == "svr":
        estimator = make_pipeline(
            MinMaxScaler(feature_range=(-1, 1)), SVR(**SVR_PARAMS)
        )
    else:
        estimator = LinearRegression()

    estimator.fit(X_fit, y_fit)
    pred = estimator.predict(test[features])
    mse = mean_squared_error(test[target], pred)
    return {
        "n_test": int(len(test)),
        "r2": float(r2_score(test[target], pred)),
        "rmse": float(np.sqrt(mse)),
    }


def build_task_decomposition(
    monthly: pd.DataFrame,
    daily: pd.DataFrame,
    sup: pd.DataFrame,
    features_16: list[str],
    sanity_features: list[str] = SANITY_FEATURES,
) -> pd.DataFrame:
    """Compare monthly/daily same-period and daily t+1 on one split."""
    monthly = monthly.copy()
    month_index = monthly.index
    if isinstance(month_index, pd.PeriodIndex):
        month_index = month_index.to_timestamp()
    monthly["month"] = pd.to_datetime(month_index)
    daily = daily.copy()
    daily["day"] = daily.index

    daily_t1 = daily.copy()
    daily_t1["target"] = daily_t1["wind_speed_50m"].shift(-1)
    daily_t1["target_date"] = daily_t1.index + pd.Timedelta(days=1)

    rows = [
        {
            "setup": "Bulanan same-period",
            "features": len(sanity_features),
            "model": "LR",
            **fit_evaluate(
                monthly, sanity_features, "wind_speed_50m", "month"
            ),
        },
        {
            "setup": "Harian same-period",
            "features": len(sanity_features),
            "model": "LR",
            **fit_evaluate(daily, sanity_features, "wind_speed_50m", "day"),
        },
        {
            "setup": "Harian t+1",
            "features": len(sanity_features),
            "model": "LR",
            **fit_evaluate(
                daily_t1, sanity_features, "target", "target_date"
            ),
        },
        {
            "setup": "Harian t+1",
            "features": len(features_16),
            "model": "LR",
            **fit_evaluate(sup, features_16, "target", "target_date"),
        },
        {
            "setup": "Harian t+1",
            "features": len(features_16),
            "model": "SVR",
            **fit_evaluate(
                sup, features_16, "target", "target_date", model="svr"
            ),
        },
    ]
    return pd.DataFrame(rows)
