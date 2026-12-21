import fs from 'node:fs';
const names=['backend/__init__.py','backend/main.py','backend/schema.py','backend/service.py','backend/rental_service.py'];
const files=names.map(file=>({file,data:fs.readFileSync(file,'utf8'),encoding:'utf-8'}));
files.push({file:'main.py',data:'from backend.main import app\n',encoding:'utf-8'});
files.push({file:'requirements.txt',data:fs.readFileSync('backend/requirements.lock.txt','utf8'),encoding:'utf-8'});
files.push({file:'.python-version',data:'3.14\n',encoding:'utf-8'});
console.log(JSON.stringify(files));
