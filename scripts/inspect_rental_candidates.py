"""Read public dataset metadata and terms without downloading unlicensed rows."""
import json
from urllib.request import urlopen

for repo in ['lemoninabag/Rentals','happyendpoint/dubai-rental-contracts-2021-2026']:
    with urlopen('https://huggingface.co/api/datasets/'+repo,timeout=30) as response:
        metadata=json.load(response)
    print(json.dumps({'repo':repo,'revision':metadata['sha'],'card':metadata.get('cardData'),'files':[f['rfilename'] for f in metadata['siblings']]},indent=2))
    if any(f['rfilename']=='README.md' for f in metadata['siblings']):
        with urlopen(f"https://huggingface.co/datasets/{repo}/resolve/{metadata['sha']}/README.md",timeout=30) as response:
            print(response.read(20000).decode())
