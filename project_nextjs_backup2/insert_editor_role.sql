-- FIX: Insert Role untuk User Editor
-- Masalah: User editor@ojs.test tidak punya role di table user_account_roles

-- 1. Cari user_id untuk editor@ojs.test
DO $$
DECLARE
    editor_user_id UUID;
BEGIN
    -- Get user ID
    SELECT id INTO editor_user_id 
    FROM user_accounts 
    WHERE email = 'editor@ojs.test' 
    LIMIT 1;
    
    IF editor_user_id IS NULL THEN
        RAISE NOTICE 'ERROR: User editor@ojs.test tidak ditemukan!';
        RAISE NOTICE 'Jalankan supabase-seed.sql terlebih dahulu';
    ELSE
        RAISE NOTICE 'User ID for editor@ojs.test: %', editor_user_id;
        
        -- Delete existing roles (clean up)
        DELETE FROM user_account_roles WHERE user_id = editor_user_id;
        RAISE NOTICE 'Deleted old roles (if any)';
        
        -- Insert Editor role
        INSERT INTO user_account_roles (user_id, role_name, role_path, context_id)
        VALUES (editor_user_id, 'Editor', 'editor', NULL);
        
        RAISE NOTICE 'Inserted Editor role successfully!';
        
        -- Verify
        RAISE NOTICE '--- Verification ---';
    END IF;
END $$;

-- 2. Verifikasi hasil
SELECT 
    ua.id,
    ua.username,
    ua.email,
    uar.role_name,
    uar.role_path
FROM user_accounts ua
LEFT JOIN user_account_roles uar ON ua.id = uar.user_id
WHERE ua.email = 'editor@ojs.test';

-- 3. Cek semua user dan roles mereka (debugging)
SELECT 
    ua.username,
    ua.email,
    COUNT(uar.id) as role_count,
    STRING_AGG(uar.role_name || ' (' || COALESCE(uar.role_path, 'NULL') || ')', ', ') as roles
FROM user_accounts ua
LEFT JOIN user_account_roles uar ON ua.id = uar.user_id
GROUP BY ua.username, ua.email
ORDER BY ua.username;
