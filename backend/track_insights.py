"""Log aggregate comparisons to an isolated, local MLflow store."""
import json
from pathlib import Path
import mlflow


def main():
    root = Path("artifacts/tracking").resolve()
    root.mkdir(parents=True, exist_ok=True)
    mlflow.set_tracking_uri("sqlite:///" + (root / "atlas.db").as_posix())
    name = "Atlas historical comparisons"
    if not mlflow.get_experiment_by_name(name):
        mlflow.create_experiment(name, artifact_location=root.as_uri())
    mlflow.set_experiment(name)
    report = Path("lib/generated/experiments.json")
    data = json.loads(report.read_text())
    for split in ["temporal", "spatial"]:
        study = data[split]
        for model in study["scores"]:
            with mlflow.start_run(run_name=split + " / " + model["name"]):
                mlflow.log_params({"split": split, "model": model["name"], "train": study["train"],
                                   "test": study["test"], "sha256": data["source"]})
                mlflow.log_metrics({"mae_aed": model["mae"], "median_ape_pct": model["medianPct"]})
                mlflow.log_artifact(str(report))
                mlflow.log_artifact("backend/insights.py")
    print("Saved eight runs to", root)


if __name__ == "__main__":
    main()
