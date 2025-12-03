-- AUTO INSERT SAMPLE ARTICLE (FIXED VERSION)
-- Copy & paste ini ke Supabase SQL Editor

DO $$
DECLARE
  v_journal_id uuid;
  v_submission_id uuid;
  v_publication_id uuid;
  v_author_id uuid;
BEGIN
  -- Ambil journal pertama
  SELECT id INTO v_journal_id FROM journals LIMIT 1;
  
  IF v_journal_id IS NULL THEN
    RAISE EXCEPTION 'No journal found!';
  END IF;

  -- Create submission
  v_submission_id := gen_random_uuid();
  INSERT INTO submissions (id, context_id, status, stage_id, date_submitted, date_last_activity)
  VALUES (v_submission_id, v_journal_id, 3, 5, NOW(), NOW());

  -- Create publication
  v_publication_id := gen_random_uuid();
  INSERT INTO publications (id, submission_id, status, version, date_published)
  VALUES (v_publication_id, v_submission_id, 3, 1, NOW());

  -- Add metadata
  INSERT INTO publication_settings (publication_id, locale, setting_name, setting_value) VALUES
  (v_publication_id, 'en_US', 'title', 'Machine Learning in Healthcare: A Comprehensive Review'),
  (v_publication_id, 'en_US', 'abstract', 'This article explores the application of machine learning techniques in modern healthcare systems. We examine various algorithms, their implementations, and real-world case studies demonstrating significant improvements in patient outcomes and operational efficiency.'),
  (v_publication_id, 'en_US', 'keywords', 'machine learning; healthcare; artificial intelligence; medical diagnosis'),
  (v_publication_id, 'en_US', 'pub-id::doi', '10.5555/sample.2025.001');

  -- Add authors (FIXED - sesuai schema OJS)
  v_author_id := gen_random_uuid();
  INSERT INTO authors (id, publication_id, email, seq, user_group_id)
  VALUES (v_author_id, v_publication_id, 'sarah.j@university.edu', 1, NULL);
  
  INSERT INTO author_settings (author_id, locale, setting_name, setting_value) VALUES
  (v_author_id, 'en_US', 'givenName', 'Sarah'),
  (v_author_id, 'en_US', 'familyName', 'Johnson'),
  (v_author_id, 'en_US', 'affiliation', 'Department of Computer Science, Medical University'),
  (v_author_id, 'en_US', 'country', 'USA');

  v_author_id := gen_random_uuid();
  INSERT INTO authors (id, publication_id, email, seq, user_group_id)
  VALUES (v_author_id, v_publication_id, 'michael.c@tech.edu', 2, NULL);
  
  INSERT INTO author_settings (author_id, locale, setting_name, setting_value) VALUES
  (v_author_id, 'en_US', 'givenName', 'Michael'),
  (v_author_id, 'en_US', 'familyName', 'Chen'),
  (v_author_id, 'en_US', 'affiliation', 'AI Research Center, Tech Institute'),
  (v_author_id, 'en_US', 'country', 'Singapore');

  -- Add PDF galley
  INSERT INTO publication_galleys (id, publication_id, label, locale, seq)
  VALUES (gen_random_uuid(), v_publication_id, 'PDF', 'en_US', 1);

  RAISE NOTICE 'SUCCESS! Article created with ID: %', v_publication_id;
END $$;

-- Verify
SELECT 
  p.id,
  j.path as journal,
  ps.setting_value as title
FROM publications p
JOIN submissions s ON p.submission_id = s.id
JOIN journals j ON s.context_id = j.id
LEFT JOIN publication_settings ps ON ps.publication_id = p.id AND ps.setting_name = 'title'
WHERE p.status = 3
ORDER BY p.date_published DESC;
