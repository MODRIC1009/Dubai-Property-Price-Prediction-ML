-- PostGIS warehouse foundation. Apply on a validation branch before production.
-- Version-controlled catalogue snapshots remain the application's fallback.
BEGIN;
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE IF NOT EXISTS data_sources (
  id text PRIMARY KEY,
  name text NOT NULL,
  source_url text NOT NULL,
  licence_url text,
  reuse_approved boolean NOT NULL DEFAULT false,
  reviewed_at timestamptz,
  target text CHECK (target IN ('registered_sale_price','annual_contract_rent','asking_price','geographic'))
);
CREATE TABLE IF NOT EXISTS communities (
  id text PRIMARY KEY,
  emirate text NOT NULL CHECK (emirate IN ('dubai','abu-dhabi','sharjah','ajman','ras-al-khaimah','fujairah','umm-al-quwain')),
  name_en text NOT NULL,
  name_ar text,
  centre geography(Point,4326),
  coordinate_precision text NOT NULL DEFAULT 'approximate_community_centre'
);
CREATE INDEX IF NOT EXISTS community_geo_idx ON communities USING gist(centre);
CREATE TABLE IF NOT EXISTS ingestion_runs (
  id uuid PRIMARY KEY,
  source_id text NOT NULL REFERENCES data_sources(id),
  source_sha256 text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  input_rows integer CHECK(input_rows>=0),
  retained_rows integer CHECK(retained_rows>=0),
  status text NOT NULL CHECK(status IN ('running','validated','rejected')),
  audit jsonb NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS observations (
  source_id text NOT NULL REFERENCES data_sources(id),
  record_id text NOT NULL,
  group_id text NOT NULL,
  community_id text NOT NULL REFERENCES communities(id),
  event_date date NOT NULL,
  available_at timestamptz NOT NULL,
  target text NOT NULL CHECK(target IN ('registered_sale_price','annual_contract_rent','asking_price')),
  price_aed numeric(18,2) NOT NULL CHECK(price_aed>0),
  unit_area_sqft numeric(14,4) CHECK(unit_area_sqft BETWEEN 100 AND 50000),
  bedrooms smallint CHECK(bedrooms BETWEEN 0 AND 12),
  bathrooms smallint CHECK(bathrooms BETWEEN 1 AND 15),
  property_type text NOT NULL,
  ingestion_run_id uuid NOT NULL REFERENCES ingestion_runs(id),
  PRIMARY KEY(source_id,record_id)
);
CREATE INDEX IF NOT EXISTS observations_comparables ON observations(community_id,property_type,bedrooms,event_date DESC);
CREATE TABLE IF NOT EXISTS model_versions (
  version text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  artifact_sha256 text NOT NULL,
  data_through date NOT NULL,
  model_card jsonb NOT NULL,
  approved boolean NOT NULL DEFAULT false,
  reviewed_by text,
  reviewed_at timestamptz
);
COMMIT;
