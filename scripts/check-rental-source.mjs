import {rentalSnapshot} from '../lib/rental-validation.ts';
const root='https://huggingface.co/datasets/datadubai/dubai-real-estate-dld';
const meta=await fetch('https://huggingface.co/api/datasets/datadubai/dubai-real-estate-dld',{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('metadata '+r.status);return r.json();});
const [csv,readme]=await Promise.all(['data/community_bedrooms.csv','README.md'].map(async file=>{const r=await fetch(`${root}/resolve/${meta.sha}/${file}`,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(file+' '+r.status);return r.text();}));
const data=rentalSnapshot(csv,readme,meta.sha);
console.log(JSON.stringify({revision:data.revision,dataThrough:data.dataThrough,segments:data.rows.length}));
