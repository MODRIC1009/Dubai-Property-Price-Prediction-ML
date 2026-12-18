import { communities, emirates } from '../lib/atlas.ts';
import { marketSeries } from '../lib/market.ts';
const q = value => "'" + String(value).replaceAll("'", "''") + "'";
const arr = values => `ARRAY[${values.map(q).join(',')}]::text[]`;
const sql = [];
for (const e of emirates) sql.push(`INSERT INTO data_sources(id,name,source_url,emirate,access_status,notes) VALUES(${q('official-'+e.id)},${q(e.name+' official source')},${q(e.source)},${q(e.id)},${q(e.access)},'Property-level data not connected; no model training rights asserted') ON CONFLICT(id) DO UPDATE SET access_status=excluded.access_status`);
for (const c of communities) sql.push(`INSERT INTO communities(id,emirate,name_en,name_ar,centre,description,tags,property_types,source_url) VALUES(${q(c.id)},${q(c.emirate)},${q(c.name)},${q(c.arabic)},ST_SetSRID(ST_MakePoint(${c.lng},${c.lat}),4326)::geography,${q(c.description)},${arr(c.tags)},${arr(c.types)},${q(c.source)}) ON CONFLICT(id) DO UPDATE SET description=excluded.description,tags=excluded.tags,property_types=excluded.property_types,source_url=excluded.source_url`);
for (const s of marketSeries) {
 sql.push(`INSERT INTO market_series(id,emirate,metric,unit,source_id,source_url,title,scope,frequency,reviewed_at,notes) VALUES(${[s.id,s.emirate,s.metric,s.unit,s.sourceId,s.sourceUrl,s.title,s.scope,s.frequency,s.reviewedAt,s.notes].map(q).join(',')}) ON CONFLICT(id) DO NOTHING`);
 for(const o of s.observations) sql.push(`INSERT INTO market_observations(series_id,period,value) VALUES(${q(s.id)},${q(o.period)},${o.value}) ON CONFLICT(series_id,period) DO UPDATE SET value=excluded.value`);
}
for(const name of ['001_foundation','002_catalogue_and_market'])sql.push(`INSERT INTO schema_migrations(name) VALUES(${q(name)}) ON CONFLICT DO NOTHING`);
process.stdout.write(JSON.stringify(sql));
