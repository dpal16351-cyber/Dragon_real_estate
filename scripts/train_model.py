"""Export the fitted Boston Housing pipeline for Python and browser inference."""

import json
import pickle
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import StratifiedShuffleSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


ROOT = Path(__file__).resolve().parents[1]
FEATURES = ["rm", "age", "dis", "tax", "nox", "ptratio", "chas"]
# Choose controls and decimal precision that people can operate on a phone.
PRECISION = {"rm": 2, "age": 1, "dis": 2, "tax": 0, "nox": 3, "ptratio": 1, "chas": 0}
SEED = 42


def export_node(tree, index=0):
    left = int(tree.children_left[index])
    if left == -1:
        return round(float(tree.value[index, 0, 0]), 12)
    return [
        int(tree.feature[index]),
        float(tree.threshold[index]),
        export_node(tree, left),
        export_node(tree, int(tree.children_right[index])),
    ]


def example_profiles(train):
    # Select a real, central example of each group using feature values only.
    groups = {
        "typical": train,
        "riverside": train[train["chas"] == 1],
        "outlying": train[train["dis"] >= train["dis"].quantile(0.85)],
    }
    spread = (train.quantile(0.75) - train.quantile(0.25)).replace(0, 1)
    profiles = {}
    for name, group in groups.items():
        distance = ((group - group.median()) / spread).abs().sum(axis=1)
        example = group.loc[distance.idxmin()]
        profiles[name] = {key: round(float(example[key]), PRECISION[key]) for key in FEATURES}
    return profiles


def fit_model(data):
    split = StratifiedShuffleSplit(n_splits=1, test_size=0.2, random_state=SEED)
    train_rows, test_rows = next(split.split(data, data["chas"]))
    train = data.iloc[train_rows]
    test = data.iloc[test_rows]
    model = make_pipeline(
        SimpleImputer(strategy="median"),
        StandardScaler(),
        RandomForestRegressor(n_estimators=100, min_samples_leaf=2, random_state=SEED),
    )
    model.fit(train[FEATURES], train["medv"])
    return model, train, test


def build_artifact(model, data, train, test):
    scaler = model.named_steps["standardscaler"]
    forest = model.named_steps["randomforestregressor"]
    actual = test["medv"] * 1000
    predicted = model.predict(test[FEATURES]) * 1000
    values = data["medv"] * 1000
    counts, edges = np.histogram(values, bins=np.linspace(values.min(), values.max(), 25))
    return {
        "features": FEATURES,
        "bounds": {
            key: [round(float(data[key].min()), PRECISION[key]),
                  round(float(data[key].max()), PRECISION[key])]
            for key in FEATURES
        },
        "means": scaler.mean_.tolist(),
        "scales": scaler.scale_.tolist(),
        "trees": [export_node(estimator.tree_) for estimator in forest.estimators_],
        "presets": example_profiles(train[FEATURES]),
        "distribution": {
            "counts": counts.tolist(), "edges": edges.tolist(), "median": float(values.median())
        },
        "metrics": {
            "train": len(train), "test": len(test), "total": len(data),
            "mae": float(mean_absolute_error(actual, predicted)),
            "rmse": float(root_mean_squared_error(actual, predicted)),
            "r2": float(r2_score(actual, predicted)),
        },
    }


def main():
    data = pd.read_csv(ROOT / "BostonHousing.csv")
    model, train, test = fit_model(data)
    artifact = build_artifact(model, data, train, test)
    assets = ROOT / "docs" / "assets"
    browser_data = json.dumps(artifact, separators=(",", ":"), allow_nan=False) + "\n"
    pipeline_data = pickle.dumps(model, protocol=5)
    (assets / "model.json").write_text(browser_data, encoding="utf-8")
    (assets / "Dragon.pkl").write_bytes(pipeline_data)
    print(json.dumps(artifact["metrics"], indent=2))


if __name__ == "__main__":
    main()
