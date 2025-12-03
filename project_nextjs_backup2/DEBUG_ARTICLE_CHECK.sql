-- Query untuk cek artikel yang published
SELECT 
  p.id as publication_id,
  j.path as journal_path,
  ps_title.setting_value as title,
  p.date_published,
  p.status
FROM publications p
JOIN submissions s ON s.id = p.submission_id
JOIN journals j ON j.id = s.context_id
LEFT JOIN publication_settings ps_title ON ps_title.publication_id = p.id 
  AND ps_title.setting_name = 'title' 
  AND ps_title.locale = 'en_US'
WHERE p.status = 3  -- PUBLISHED
LIMIT 10;

-- Check journals
SELECT id, path FROM journals LIMIT 5;

-- Jika tidak ada data, insert sample data:
-- (Uncomment jika perlu sample data)

/*
-- Insert sample journal
INSERT INTO journals (id, path, enabled) 
VALUES (gen_random_uuid(), 'demo-journal', true);

-- Insert sample submission & publication
-- (Perlu disesuaikan dengan journal_id yang ada)
*/
