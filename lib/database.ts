import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";
import { communities, emirates, type Community } from "./atlas";
import { marketSeries, type MarketSeries } from "./market";
let pool: Pool | undefined;
function database() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 3,
      idleTimeoutMillis: 5000,
      connectionTimeoutMillis: 5000,
      query_timeout: 5000,
    });
    pool.on("error", () => console.error("Database pool connection error"));
    attachDatabasePool(pool);
  }
  return pool;
}
export async function catalogue() {
  const db = database();
  if (!db)
    return { communities, storage: "versioned_catalogue", degraded: false };
  try {
    const { rows } = await db.query(
      `SELECT id,emirate,name_en AS name,name_ar AS arabic,description,tags,property_types AS types,source_url AS source,ST_Y(centre::geometry) AS lat,ST_X(centre::geometry) AS lng FROM communities ORDER BY name_en LIMIT 500`,
    );
    if (!rows.length) throw new Error("Empty catalogue");
    return {
      communities: rows as Community[],
      storage: "postgres",
      degraded: false,
    };
  } catch {
    console.error(
      "Catalogue query failed; serving versioned geographic directory",
    );
    return { communities, storage: "versioned_catalogue", degraded: true };
  }
}
export async function marketData(): Promise<{
  series: MarketSeries[];
  storage: string;
  degraded: boolean;
}> {
  const db = database();
  if (!db)
    return {
      series: marketSeries,
      storage: "versioned_report_transcription",
      degraded: false,
    };
  try {
    const { rows } = await db.query(
      `SELECT s.id,s.emirate,s.metric,s.unit,s.source_id AS "sourceId",s.source_url AS "sourceUrl",s.title,s.scope,s.frequency,to_char(s.reviewed_at,'YYYY-MM-DD') AS "reviewedAt",s.notes,json_agg(json_build_object('period',to_char(o.period,'YYYY-MM-DD'),'value',o.value::float8) ORDER BY o.period) AS observations FROM market_series s JOIN market_observations o ON o.series_id=s.id GROUP BY s.id ORDER BY s.id LIMIT 100`,
    );
    const ids = new Set(rows.map((row: MarketSeries) => row.id));
    return {
      series: [...rows, ...marketSeries.filter((s) => !ids.has(s.id))],
      storage: "postgres_and_versioned_snapshots",
      degraded: false,
    };
  } catch {
    console.error(
      "Market data query failed; serving attributed report snapshot",
    );
    return {
      series: marketSeries,
      storage: "versioned_report_transcription",
      degraded: true,
    };
  }
}
export async function dataStatus() {
  const db = database();
  if (!db)
    return {
      database: "not_configured",
      sources: emirates.map((e) => ({
        emirate: e.id,
        name: e.name,
        access_status: e.access,
      })),
      observations: 0,
      approvedModels: 0,
    };
  try {
    const sources = await db.query(
      "SELECT id,name,emirate,source_url,access_status,notes,reuse_approved FROM data_sources ORDER BY name",
    );
    const counts = await db.query(
      "SELECT (SELECT count(*)::int FROM observations) AS observations,(SELECT count(*)::int FROM model_versions WHERE approved=true) AS approved_models,(SELECT count(*)::int FROM communities) AS communities",
    );
    return {
      database: "connected",
      sources: sources.rows,
      observations: counts.rows[0].observations,
      approvedModels: counts.rows[0].approved_models,
      communities: counts.rows[0].communities,
    };
  } catch {
    console.error("Data status query unavailable");
    return {
      database: "unavailable",
      sources: [],
      observations: null,
      approvedModels: null,
    };
  }
}
