"""Non-executable frozen rental model, exclusively for research monitoring."""
import hashlib
import json
from pathlib import Path
import numpy as np
import pandas as pd

from backend.rental_forward import ARTIFACT_SHA, SELECTION_SHA

MODEL_PATH = Path('data/models/rental-registry-frozen.json')


def validate(model):
    if (model.get('researchOnly') is not True or model.get('target') != 'log_annual_rent_per_sqft'
            or model.get('artifactSha256') != ARTIFACT_SHA
            or model.get('selectionReportSha256') != SELECTION_SHA):
        raise ValueError('Unreviewed portable model contract')
    numeric = model['numeric']
    if numeric['features'] != ['log_area', 'bedrooms', 'renewal']:
        raise ValueError('Numeric feature order mismatch')
    if any(len(numeric[k]) != 3 for k in ('mean', 'scale', 'weights')):
        raise ValueError('Numeric dimensions mismatch')
    values = [model['intercept'], model['radius'], model['baselineFallback'],
              *numeric['mean'], *numeric['scale'], *numeric['weights']]
    for key in ('areaWeights', 'projectWeights'):
        if not isinstance(model[key], dict) or not model[key]:
            raise ValueError('Missing categorical weights')
        values.extend(model[key].values())
    seen = set()
    for row in model['baselineMedians']:
        key = (row['area'], row['bedrooms'], row['renewal'])
        if key in seen or row['rate'] <= 0:
            raise ValueError('Invalid baseline segment')
        seen.add(key)
        values.append(row['rate'])
    if not np.isfinite(values).all() or model['radius'] < 0 or model['baselineFallback'] <= 0 or min(numeric['scale']) <= 0:
        raise ValueError('Non-finite or invalid portable coefficients')


def load_model():
    data = MODEL_PATH.read_bytes()
    expected = MODEL_PATH.with_suffix('.sha256').read_text(encoding='utf8').strip()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError('Portable model checksum mismatch')
    model = json.loads(data)
    validate(model)
    return model


def score_portable(frame, model):
    validate(model)
    if len(frame) < 200:
        raise ValueError('At least 200 observations required')
    numeric = model['numeric']
    x = frame[numeric['features']].to_numpy(dtype=float)
    rate = ((x - numeric['mean']) / numeric['scale']) @ np.array(numeric['weights']) + model['intercept']
    rate += frame.area.map(model['areaWeights']).fillna(0).to_numpy()
    rate += frame.project.map(model['projectWeights']).fillna(0).to_numpy()
    logs = rate + np.log(frame.sqft.to_numpy())
    medians = {(r['area'], r['bedrooms'], r['renewal']): r['rate'] for r in model['baselineMedians']}
    keys = ['area', 'bedrooms', 'renewal']
    out = frame[keys].copy()
    out['actual'] = frame.annual_aed.to_numpy()
    out['prediction'] = np.exp(logs)
    out['lower'] = np.exp(logs - model['radius'])
    out['upper'] = np.exp(logs + model['radius'])
    out['baseline'] = [medians.get(tuple(r), model['baselineFallback']) * sqft
        for r, sqft in zip(frame[keys].itertuples(index=False, name=None), frame.sqft)]
    if not np.isfinite(out[['actual', 'prediction', 'lower', 'upper', 'baseline']]).all().all():
        raise ValueError('Non-finite portable output')
    return out
