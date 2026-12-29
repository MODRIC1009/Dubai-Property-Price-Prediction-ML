"""Bounded weekly research monitoring with frozen JSON weights; never promotes."""
from datetime import datetime, timezone
import hashlib
import json
import math
from numbers import Real
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

import pandas as pd

from backend.rental_forward import BOUNDARY, SELECTION_LF_SHA, selection_matches, segment_diagnostics
from backend.rental_holdout import measured
from backend.rental_portable import load_model, score_portable
from backend.rental_registry import BASE, MAX_COMPRESSED, decode, eligible


def months_to_check(today):
    current = today.replace(day=1)
    previous = (pd.Timestamp(current) - pd.Timedelta(days=1)).date().replace(day=1)
    return [d.strftime('%Y-%m') for d in (previous, current) if d.strftime('%Y-%m') >= BOUNDARY[:7]]


def threshold_failures(metrics):
    required = ('mae', 'baseline_mae', 'median_ape', 'interval_coverage',
        'median_relative_interval_width')
    # Raise inside main's validation boundary so a fresh, JSON-safe failure
    # report replaces any previous success. NaN comparisons alone fail open.
    for key in required:
        value = metrics.get(key)
        if isinstance(value, bool) or not isinstance(value, Real) or not math.isfinite(value):
            raise ValueError('Invalid rental metric: ' + key)
        if value < 0 or (key == 'interval_coverage' and value > 1):
            raise ValueError('Invalid rental metric range: ' + key)
    failed = []
    if metrics['mae'] >= metrics['baseline_mae']:
        failed.append('baseline_comparison')
    if metrics['median_ape'] > .20:
        failed.append('median_percentage_error')
    if not .85 <= metrics['interval_coverage'] <= .97:
        failed.append('interval_coverage')
    if metrics['median_relative_interval_width'] > 1:
        failed.append('interval_width')
    return failed


def evaluate(payload, month, model, selected, today):
    raw = decode(payload, month)
    if raw.empty or (raw.lease_start > pd.Timestamp(today)).any():
        raise ValueError('Empty or future-dated source')
    frame = eligible(raw[raw.lease_start > pd.Timestamp(BOUNDARY)], today)
    report = {'month': month, 'source': BASE+month+'.json.gz',
        'sourceSha256': hashlib.sha256(payload).hexdigest(),
        'sourceRows': len(raw), 'eligibleRows': len(frame),
        'dataThrough': raw.lease_start.max().date().isoformat(), 'releaseApproved': False}
    if len(frame) < 200:
        return {**report, 'status': 'insufficient_observations', 'metrics': None}
    scored = score_portable(frame, model)
    segments = segment_diagnostics(scored, selected)
    failures = threshold_failures(measured(scored))
    for segment in segments:
        segment['thresholdFailures'] = threshold_failures(segment['metrics']) if segment['metrics'] else []
    sufficiently_sampled = sum(s['rows'] >= 200 for s in segments)
    alert = bool(failures or any(s['thresholdFailures'] for s in segments))
    return {**report,
        'status': 'performance_alert' if alert else ('research_thresholds_met' if sufficiently_sampled else 'insufficient_segment_evidence'),
        'metrics': measured(scored), 'thresholdFailures': failures,
        'unknownCategoryRows': int((~frame.area.isin(model['areaWeights']) | ~frame.project.isin(model['projectWeights'])).sum()),
        'preselectedSegments': len(selected), 'segmentsWith200Rows': sufficiently_sampled, 'segments': segments}


def main():
    now = datetime.now(timezone.utc)
    report = {'checkedAt': now.isoformat(), 'releaseApproved': False,
        'boundaryExclusive': BOUNDARY, 'licence': 'CC BY 4.0',
        'attribution': 'Data Dubai (datadubai.ae), from Dubai Land Department open data',
        'terms': 'https://datadubai.ae/terms/', 'months': [],
        'limitations': ['Research monitoring only; no artifact or approval is deployed.',
            'Lease starts are not registration/publication timestamps; source availability remains unverified.',
            'Stable property and contract IDs are absent; performance is not property-disjoint.',
            'Small or absent segments remain unapproved; pooled metrics cannot replace their evidence.']}
    failed = False
    try:
        model = load_model()
        prior_bytes = Path('reports/rental_registry_evaluation.json').read_bytes()
        if not selection_matches(prior_bytes):
            raise ValueError('Frozen segment selection changed')
        selected = {(s['area'], s['bedrooms'], int(s['renewal'])) for s in json.loads(prior_bytes)['segments'] if s['candidatePass']}
        report['artifactSha256'] = model['artifactSha256']
        report['selectionReportSha256'] = hashlib.sha256(prior_bytes).hexdigest()
        report['selectionCanonicalSha256'] = SELECTION_LF_SHA
        for month in months_to_check(now.date()):
            try:
                with urlopen(BASE+month+'.json.gz', timeout=30) as response:
                    payload = response.read(MAX_COMPRESSED + 1)
                result = evaluate(payload, month, model, selected, now.date())
                failed |= result['status'] == 'performance_alert'
                report['months'].append(result)
            except HTTPError as error:
                if error.code != 404:
                    raise
                report['months'].append({'month': month, 'status': 'awaiting_source', 'releaseApproved': False})
        report['status'] = 'performance_alert' if failed else 'research_monitor_complete'
    except Exception as error:
        failed = True
        report.update(status='source_or_validation_failure', error=type(error).__name__)
        if isinstance(error, ValueError):
            report['validationDetail'] = str(error)[:240]
    Path('reports/rental_monitor.json').write_text(json.dumps(report, indent=2, allow_nan=False)+'\n', encoding='utf8')
    print(json.dumps({**report, 'months': [{k:v for k,v in m.items() if k != 'segments'} for m in report['months']]}, indent=2))
    if failed:
        raise SystemExit('Rental monitoring requires review; no model promoted. See the retained report.')


if __name__ == '__main__':
    main()
