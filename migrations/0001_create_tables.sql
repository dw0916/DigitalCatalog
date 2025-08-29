-- Create catalogs table
CREATE TABLE IF NOT EXISTS catalogs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  language TEXT NOT NULL,
  version TEXT NOT NULL,
  total_pages INTEGER NOT NULL,
  upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  status TEXT DEFAULT 'active',
  pdf_url TEXT,
  metadata TEXT
);

-- Create catalog pages table
CREATE TABLE IF NOT EXISTS catalog_pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  catalog_id INTEGER NOT NULL,
  page_number INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (catalog_id) REFERENCES catalogs(id) ON DELETE CASCADE,
  UNIQUE(catalog_id, page_number)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_catalogs_language ON catalogs(language);
CREATE INDEX IF NOT EXISTS idx_catalogs_status ON catalogs(status);
CREATE INDEX IF NOT EXISTS idx_pages_catalog_id ON catalog_pages(catalog_id);

-- Insert initial Korean catalog
INSERT OR IGNORE INTO catalogs (language, version, total_pages, status, metadata)
VALUES ('ko', 'v1.0', 18, 'active', '{"name": "액티부키 회사소개서", "description": "디지털 상생 커머스 플랫폼"}');

-- Get the catalog ID
-- Note: In actual migration, we'll need to handle this properly
-- For now, we'll assume ID is 1 for the first catalog