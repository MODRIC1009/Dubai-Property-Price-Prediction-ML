"""Download a pinned, attributed public snapshot; never require an API key."""
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

REPO = 'https://huggingface.co/datasets/dubairealestatedata/dubai-real-estate-sales-transactions'
REVISION = '1d8e648348368bb4deef29c239db151243445a5c'

def main():
    output = Path('data/imports/dld-free')
    output.mkdir(parents=True, exist_ok=True)
    files = ['LICENSE.md', 'DATA_DICTIONARY.md', 'export-manifest.json', 'dld_sales_transactions.csv']
    manifest = {'source': REPO, 'revision': REVISION, 'attribution': 'Dubai Real Estate Data (dubairealestatedata.com), based on Dubai Land Department open data.', 'files': {}}
    for filename in files:
        url = f'{REPO}/resolve/{REVISION}/{filename}'
        target = output / filename
        digest = hashlib.sha256()
        with urlopen(url, timeout=120) as response, target.open('wb') as file:
            while block := response.read(1024 * 1024):
                file.write(block)
                digest.update(block)
        manifest['files'][filename] = {'sha256': digest.hexdigest(), 'bytes': target.stat().st_size}
        print(f'Downloaded {filename}: {target.stat().st_size} bytes', flush=True)
    (output / 'acquisition.json').write_text(json.dumps(manifest, indent=2), encoding='utf8')
    publisher=json.loads((output/'export-manifest.json').read_text(encoding='utf8'))
    expected=publisher['outputs']['dld_sales_transactions.csv']['sha256']
    if manifest['files']['dld_sales_transactions.csv']['sha256'] != expected:
        raise ValueError('Downloaded CSV failed publisher checksum verification')
    print('Publisher checksum verified',flush=True)

if __name__ == '__main__':
    main()
