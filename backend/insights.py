"""Reproduce fixed historical comparisons. Never writes a serving artifact."""
import hashlib
import json
from pathlib import Path

from sklearn.ensemble import ExtraTreesRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import Ridge
from threadpoolctl import threadpool_limits

from backend.train_transactions import SOURCE, features, np, pd

ROOT = Path("lib/generated")
DIGEST = "429460d17df7d29f07a88b8cf96f91ed84377fd8accb2cfa26918c6d6258f729"


def compare(train, test):
    assert train.instance_date.max() < test.instance_date.min()
    x = features(train, train, True)
    xt = features(test, train)
    y = np.log(train.price_aed)
    keys = ["area_name_en", "reg_type_label", "rooms_bucket"]
    med = train.groupby(keys).log_psf.median()
    ref = med.reindex(pd.MultiIndex.from_frame(test[keys])).fillna(train.log_psf.median())
    predictions = {"Median": np.exp(ref.to_numpy() + xt[:, 0])}
    for name, model in [
        ("Ridge", Ridge(alpha=10)),
        ("Extra trees", ExtraTreesRegressor(n_estimators=32, min_samples_leaf=25, random_state=42)),
        ("Gradient boosting", HistGradientBoostingRegressor(max_iter=130, early_stopping=False, random_state=42)),
    ]:
        predictions[name] = np.exp(model.fit(x, y).predict(xt))
    scores = []
    for name, pred in predictions.items():
        error = abs(test.price_aed - pred)
        scores.append(dict(name=name, mae=round(error.mean()), medianPct=round(100 * (error / test.price_aed).median(), 2)))
    return dict(train=len(train), test=len(test), scores=scores)


def heatmap(d):
    years = ["2023", "2024", "2025", "2026"]
    groups = d.assign(year=d.instance_date.str[:4], psf=np.exp(d.log_psf)).groupby(
        ["area_name_en", "year"]).psf.agg(["size", "median"])
    rows = []
    for area, part in groups.groupby(level=0):
        cells = []
        for year in years:
            key = (area, year)
            if key in groups.index and groups.at[key, "size"] >= 30:
                cells.append(dict(n=int(groups.at[key, "size"]), price=round(groups.at[key, "median"])))
            else:
                cells.append(None)
        if any(cells):
            rows.append(dict(area=area, cells=cells))
    return rows


def main():
    with SOURCE.open("rb") as stream:
        assert hashlib.file_digest(stream, "sha256").hexdigest() == DIGEST
    raw = pd.read_csv(SOURCE, low_memory=False)
    d = raw[(raw.usage_label == "Residential") & (raw.property_type_label == "Unit") &
            (raw.property_sub_type == "Flat") & raw.instance_date.between("2023-01-01", "2026-12-14") &
            raw.rooms_bucket.between(0, 4) & raw.area_sqm.between(20, 1000) &
            raw.price_aed.between(10000, 100000000)].drop_duplicates("transaction_id").sort_values(["instance_date", "transaction_id"])
    d["project_key"] = d.area_name_en + " | " + d.project_name.fillna(d.building_name).fillna("[undisclosed]")
    d["log_psf"] = np.log(d.price_aed / (d.area_sqm * 10.7639))
    train = d[d.instance_date < "2026-01-01"]
    test = d[d.instance_date >= "2026-07-01"]
    held = sorted(train.area_name_en.unique())[::5]
    spatial = train[~train.area_name_en.isin(held)]
    unseen = test[test.area_name_en.isin(held)]
    assert set(spatial.area_name_en).isdisjoint(unseen.area_name_en)
    with threadpool_limits(limits=2):
        result = dict(source=DIGEST, held=held, temporal=compare(train, test),
                      spatial=compare(spatial, unseen), releaseApproved=False)
    print(result["temporal"], result["spatial"])
    result["means"] = features(train, train, True).mean(axis=0).tolist()
    old = json.loads(Path("reports/rental_monitor.json").read_text())["months"][0]
    new = json.loads(Path("reports/rental_monitor_2026-12-30.json").read_text())
    result["monitor"] = [{k: row[k] for k in ("dataThrough", "eligibleRows", "unknownCategoryRows",
                           "segmentsWith200Rows", "metrics")} for row in (old, new)]
    (ROOT / "experiments.json").write_text(json.dumps(result, allow_nan=False, indent=2))
    (ROOT / "price-grid.json").write_text(json.dumps(heatmap(d), allow_nan=False, indent=2))


if __name__ == "__main__":
    main()
