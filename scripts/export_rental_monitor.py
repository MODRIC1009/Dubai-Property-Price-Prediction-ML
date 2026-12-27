"""Export trusted local weights and verify parity on the archived fresh cohort."""
import hashlib
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import joblib
import numpy as np
from backend.rental_forward import ARTIFACT_SHA, SELECTION_SHA, ROOT, cohort, frozen_inputs
from backend.rental_holdout import score
from backend.rental_portable import MODEL_PATH, score_portable


def main():
    artifact = Path('artifacts/rental-registry/model.joblib')
    frozen_inputs(artifact.read_bytes(), Path('reports/rental_registry_evaluation.json').read_bytes())
    bundle = joblib.load(artifact)  # Trusted local artifact after checksum verification.
    transform = bundle['pipeline'].named_steps['features']
    scaler = transform.named_transformers_['numeric']
    categories = transform.named_transformers_['categories'].categories_
    regressor = bundle['pipeline'].named_steps['regressor']
    weights = regressor.coef_.tolist()
    assert len(weights) == 3 + sum(map(len, categories))
    split = 3 + len(categories[0])
    model = {'researchOnly': True, 'target': 'log_annual_rent_per_sqft',
        'artifactSha256': ARTIFACT_SHA, 'selectionReportSha256': SELECTION_SHA,
        'licence': 'CC BY 4.0',
        'attribution': 'Derived research model: Data Dubai (datadubai.ae), from Dubai Land Department open data',
        'intercept': float(regressor.intercept_), 'radius': float(bundle['conformal_radius']),
        'numeric': {'features': ['log_area', 'bedrooms', 'renewal'],
            'mean': scaler.mean_.tolist(), 'scale': scaler.scale_.tolist(), 'weights': weights[:3]},
        'areaWeights': dict(zip(categories[0], weights[3:split])),
        'projectWeights': dict(zip(categories[1], weights[split:])),
        'baselineFallback': float(bundle['baseline_fallback']),
        'baselineMedians': [{'area': k[0], 'bedrooms': int(k[1]), 'renewal': int(k[2]), 'rate': float(v)}
            for k, v in bundle['baseline_medians'].items()]}
    manifest = json.loads((ROOT / 'acquisition.json').read_text(encoding='utf8'))
    frame = cohort((ROOT / (manifest['sha256'] + '.json.gz')).read_bytes(), manifest)
    original, portable = score(frame, bundle), score_portable(frame, model)
    columns = ['prediction', 'lower', 'upper', 'baseline']
    np.testing.assert_allclose(portable[columns], original[columns], rtol=1e-12, atol=1e-7)
    payload = (json.dumps(model, sort_keys=True, separators=(',', ':'), allow_nan=False)+'\n').encode()
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    MODEL_PATH.write_bytes(payload)
    sha = hashlib.sha256(payload).hexdigest()
    MODEL_PATH.with_suffix('.sha256').write_text(sha+'\n', encoding='utf8')
    evidence = {'rows': len(frame), 'sourceSha256': manifest['sha256'],
        'artifactSha256': ARTIFACT_SHA, 'portableSha256': sha,
        'maxAbsoluteDifferenceAED': float(np.max(np.abs(portable[columns].to_numpy()-original[columns].to_numpy()))),
        'releaseApproved': False, 'format': 'JSON coefficients; no executable artifact'}
    Path('reports/rental_portable_parity.json').write_text(json.dumps(evidence, indent=2)+'\n', encoding='utf8')
    print(json.dumps(evidence, indent=2))


if __name__ == '__main__':
    main()
