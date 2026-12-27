import fs from 'node:fs';
const base=process.env.ATLAS_SMOKE_URL || 'http://127.0.0.1:3000';
const paths=['/','/explore','/research','/guide','/rentals','/market','/market/abu-dhabi','/market/ajman','/market/housing-support','/valuation','/calculator','/match','/saved','/compare?ids=dubai-marina,yas-island','/methodology','/communities/al-ain'];
const results=[];
for(const path of paths){const r=await fetch(base+path);const text=await r.text();if(r.status!==200||!text.includes('Property'))throw new Error(path+' failed '+r.status);results.push({path,status:r.status});}
const invalid=await fetch(base+'/api/valuation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({areaSqft:-1})});if(invalid.status!==400)throw new Error('Invalid request accepted');
const response=await fetch(base+'/api/valuation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({emirate:'dubai',community:'dubai-marina',propertyType:'Apartment',bedrooms:2,bathrooms:2,areaSqft:1200,purpose:'sale'})});const data=await response.json();if(data.status!=='unavailable'||'estimate' in data)throw new Error('Unsupported price leaked');
const directory=await fetch(base+'/api/communities?emirate=abu-dhabi').then(r=>r.json());if(!directory.communities.find(c=>c.id==='al-ain'))throw new Error('Al Ain geography incorrect');
const missing=await fetch(base+'/communities/does-not-exist');if(missing.status!==404)throw new Error('Missing community should be 404');
const market=await fetch(base+'/api/market?emirate=ras-al-khaimah').then(r=>r.json());if(market.series.length!==1||market.series[0].observations.reduce((s,o)=>s+o.value,0)!==2124||market.metadata.priceIndex!==false)throw new Error('Market report mismatch');
const absent=await fetch(base+'/api/market?emirate=fujairah').then(r=>r.json());if(absent.series.length!==0)throw new Error('Unsupported market series exposed');
const dubai=await fetch(base+'/api/market?emirate=dubai').then(r=>r.json());if(dubai.series[0]?.observations.length<47)throw new Error('Dubai monthly series incomplete');
const rentals=await fetch(base+'/api/rentals').then(r=>r.json());if(!rentals.rows?.length||rentals.rows.some(r=>r.contracts<30||r.annualRent<=0))throw new Error('Invalid rental evidence');
const abuDhabi=await fetch(base+'/api/market/abu-dhabi').then(r=>r.json());if(abuDhabi.sales?.length!==17||abuDhabi.rentals?.length!==22||abuDhabi.propertyPredictions!==false||abuDhabi.license!=='CC BY 4.0')throw new Error('Abu Dhabi evidence contract mismatch');
const ajman=await fetch(base+'/api/market/ajman').then(r=>r.json());if(ajman.propertyPredictions!==false||ajman.license!=='CC BY 4.0'||ajman.periods?.length!==29||ajman.rows?.filter(r=>r.period==='2026-Q2').reduce((s,r)=>s+r.sales,0)!==589||!ajman.missingPeriods.includes('2021-Q2'))throw new Error('Ajman evidence contract mismatch');
const housing=await fetch(base+'/api/housing-support').then(r=>r.json());if(housing.propertyPredictions!==false||housing.priceData!==false||housing.license!=='CC BY 4.0'||housing.sourceRows!==21||new Set(housing.rows?.map(r=>r.emirate)).size!==7||housing.rows.reduce((sum,r)=>sum+r.observations.reduce((n,o)=>n+o.decisions,0),0)!==6537)throw new Error('Housing policy data contract mismatch');
const status=await fetch(base+'/api/data-status').then(r=>r.json());if(process.env.ATLAS_REQUIRE_DATABASE==='true'&&(status.database!=='connected'||status.communities!==26||!market.storage.startsWith('postgres')))throw new Error('Production database not connected');
console.log(JSON.stringify({base,pages:results,invalid_request:invalid.status,unsupported_valuation:data.status,directory_filter:'pass',missing_page:missing.status},null,2));

