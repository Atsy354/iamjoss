-- Update All Role Paths
-- Script untuk memastikan SEMUA role_path sudah benar di database

-- Update role_path untuk semua role yang belum punya role_path
UPDATE user_account_roles
SET role_path = CASE 
    WHEN LOWER(TRIM(role_name)) = 'site admin' THEN 'admin'
    WHEN LOWER(TRIM(role_name)) = 'admin' THEN 'admin'
    WHEN LOWER(TRIM(role_name)) = 'manager' THEN 'manager'
    WHEN LOWER(TRIM(role_name)) = 'editor' THEN 'editor'
    WHEN LOWER(TRIM(role_name)) = 'section editor' THEN 'section_editor'
    WHEN LOWER(TRIM(role_name)) = 'copyeditor' THEN 'copyeditor'
    WHEN LOWER(TRIM(role_name)) = 'proofreader' THEN 'proofreader'
    WHEN LOWER(TRIM(role_name)) = 'layout editor' THEN 'layout-editor'
    WHEN LOWER(TRIM(role_name)) = 'author' THEN 'author'
    WHEN LOWER(TRIM(role_name)) = 'reviewer' THEN 'reviewer'
    WHEN LOWER(TRIM(role_name)) = 'reader' THEN 'reader'
    WHEN LOWER(TRIM(role_name)) = 'subscription manager' THEN 'subscription-manager'
    ELSE 'reader'
END
WHERE role_path IS NULL OR role_path = '';

-- Verifikasi hasil update - tampilkan semua role dengan jumlah user
SELECT 
    role_name,
    role_path,
    COUNT(*) as total_users
FROM user_account_roles
GROUP BY role_name, role_path
ORDER BY role_name;

-- Tampilkan detail user beserta role mereka
SELECT 
    ua.username,
    ua.email,
    uar.role_name,
    uar.role_path
FROM user_accounts ua
LEFT JOIN user_account_roles uar ON ua.id = uar.user_id
ORDER BY ua.username, uar.role_name;
