"""Publish summary evidence only; never ship raw leases or the model artifact."""
import json
import math
from pathlib import Path


def summary(report):
    if report.get('releaseApproved') is not False or report.get('status') != 'research_only':
        raise ValueError('This publisher supports research evidence only')
    if report.get('source') != 'https://datadubai.ae/transactions/rent/' or report.get('licence') != 'CC BY 4.0':
        raise ValueError('Unreviewed source')
    for value in report['metrics'].values():
        if not isinstance(value, (int, float)) or not math.isfinite(value):
            raise ValueError('Invalid evaluation metric')
    return {key: report[key] for key in ['status', 'releaseApproved', 'source',
        'licence', 'attribution', 'counts', 'split', 'model', 'metrics',
        'segmentSummary', 'artifactSha256', 'limitations']}


if __name__ == '__main__':
    report = json.loads(Path('reports/rental_registry_evaluation.json').read_text(encoding='utf8'))
    Path('lib/generated/rental-registry.json').write_text(
        json.dumps(summary(report), indent=2, allow_nan=False) + '\n', encoding='utf8')
