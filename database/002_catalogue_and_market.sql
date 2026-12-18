ALTER TABLE communities ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '';
ALTER TABLE communities ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';
ALTER TABLE communities ADD COLUMN IF NOT EXISTS property_types text[] NOT NULL DEFAULT '{}';
ALTER TABLE communities ADD COLUMN IF NOT EXISTS source_url text;
ALTER TABLE communities ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE data_sources ADD COLUMN IF NOT EXISTS emirate text;
ALTER TABLE data_sources ADD COLUMN IF NOT EXISTS access_status text NOT NULL DEFAULT 'unconnected';
ALTER TABLE data_sources ADD COLUMN IF NOT EXISTS notes text;
CREATE TABLE IF NOT EXISTS market_series (
  id text PRIMARY KEY,
  emirate text NOT NULL,
  metric text NOT NULL,
  unit text NOT NULL CHECK (unit IN ('AED_million','count','index')),
  source_id text NOT NULL REFERENCES data_sources(id),
  source_url text NOT NULL,
  title text NOT NULL,
  scope text NOT NULL,
  frequency text NOT NULL CHECK(frequency IN ('monthly','quarterly','annual')),
  reviewed_at date NOT NULL,
  notes text
);
CREATE TABLE IF NOT EXISTS market_observations (
  series_id text NOT NULL REFERENCES market_series(id),
  period date NOT NULL,
  value numeric(20,4) NOT NULL CHECK(value>=0),
  PRIMARY KEY(series_id,period)
);
CREATE TABLE IF NOT EXISTS schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
