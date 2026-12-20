"""Acquire only the explicitly free, licensed sample; never the paid full feed."""
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

REPO='https://huggingface.co/datasets/happyendpoint/dubai-rental-contracts-2021-2026'
REVISION='2fb61a0f5559c5d85061f0494e56bad9c4813d45'

def main():
    output=Path('data/imports/rental-sample');output.mkdir(parents=True,exist_ok=True)
    manifest={'source':REPO,'revision':REVISION,'licence':'CC BY 4.0','licenceUrl':'https://creativecommons.org/licenses/by/4.0/','attribution':'Happy Endpoint — Free Dubai Rental Contracts Dataset (500 Contracts, 2021-2026)','files':{}}
    for name in ['README.md','dubai_rental_contracts_2021_2026.csv']:
        with urlopen(f'{REPO}/resolve/{REVISION}/{name}',timeout=30) as response:
            data=response.read(2000001)
        if len(data)>2000000:raise ValueError('Free sample exceeds download limit')
        if name=='README.md' and 'license: cc-by-4.0' not in data.decode():
            raise ValueError('Expected free reuse licence not found')
        (output/name).write_bytes(data)
        manifest['files'][name]={'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
    (output/'acquisition.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
    print(json.dumps(manifest,indent=2))

if __name__=='__main__':main()
