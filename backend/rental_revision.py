"""Compare local licensed snapshots by row content, never by inferred identity."""
import argparse
from collections import Counter
from datetime import date
import hashlib
import json
from pathlib import Path

import pandas as pd
from backend.rental_registry import COLS, decode, eligible


def compare(before, after, month, today=None):
    today = today or date.today()
    old, new = decode(before, month), decode(after, month)
    for frame in (old, new):
        if frame.empty or (frame.lease_start > pd.Timestamp(today)).any():
            raise ValueError('Empty or future-dated snapshot')
    def counts(frame):
        # Decoded strings make dictionary reindexing irrelevant. Missing numeric
        # values compare consistently; preserve multiplicity, not just a set.
        return Counter(tuple(None if pd.isna(v) else v for v in row)
            for row in frame[COLS].itertuples(index=False, name=None))
    old_rows, new_rows = counts(old), counts(new)
    added, removed = new_rows - old_rows, old_rows - new_rows
    cutoff = int(old.day.max())
    return {
        'month': month, 'checkedOn': today.isoformat(), 'releaseApproved': False,
        'beforeSha256': hashlib.sha256(before).hexdigest(),
        'afterSha256': hashlib.sha256(after).hexdigest(),
        'beforeRows': len(old), 'afterRows': len(new),
        'beforeThrough': old.lease_start.max().date().isoformat(),
        'afterThrough': new.lease_start.max().date().isoformat(),
        'unchangedRowOccurrences': sum((old_rows & new_rows).values()),
        'addedRowOccurrences': sum(added.values()),
        'removedRowOccurrences': sum(removed.values()),
        'addedAtOrBeforePreviousLatestDay': sum(n for row, n in added.items() if row[0] <= cutoff),
        'addedAfterPreviousLatestDay': sum(n for row, n in added.items() if row[0] > cutoff),
        'beforeEligibleRows': len(eligible(old, today)),
        'afterEligibleRows': len(eligible(new, today)),
        'contentChanged': bool(added or removed),
        'limitations': [
            'Content comparison preserves identical-row multiplicity; it does not establish contract identity.',
            'A changed row appears as a removal and an addition; these cannot be linked as a correction.',
            'Lease-start dates are not publication timestamps; additions may be late arrivals.',
            'No model is trained, approved or deployed by this audit.'],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before', type=Path, required=True)
    parser.add_argument('--after', type=Path, required=True)
    parser.add_argument('--month', required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if args.output.resolve() in {args.before.resolve(), args.after.resolve()}:
        raise ValueError('Output must not overwrite a source snapshot')
    report = compare(args.before.read_bytes(), args.after.read_bytes(), args.month)
    args.output.write_text(json.dumps(report, indent=2, allow_nan=False)+'\n', encoding='utf-8')
    print(json.dumps(report, indent=2, allow_nan=False))


if __name__ == '__main__':
    main()
