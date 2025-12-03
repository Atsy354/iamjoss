-- Fix Editor Role Path
-- Script untuk memastikan role_path Editor sudah benar di database

-- 1. Periksa data role Editor saat ini
SELECT 
    ua.username,
    ua.email,
    uar.role_name,
    uar.role_path
FROM user_accounts ua
LEFT JOIN user_account_roles uar ON ua.id = uar.user_id
WHERE ua.email = 'editor@ojs.test';

-- 2. Update role_path untuk semua role Editor yang belum memiliki role_path
UPDATE user_account_roles
SET role_path = 'editor'
WHERE role_name = 'Editor' 
  AND (role_path IS NULL OR role_path = '');

-- 3. Verifikasi hasil update
SELECT 
    ua.username,
    ua.email,
    uar.role_name,
    uar.role_path
FROM user_accounts ua
LEFT JOIN user_account_roles uar ON ua.id = uar.user_id
WHERE ua.email = 'editor@ojs.test';

-- 4. Periksa semua role di database untuk memastikan role_path sudah benar
SELECT DISTINCT 
    role_name,
    role_path,
    COUNT(*) as total_users
FROM user_account_roles
GROUP BY role_name, role_path
ORDER BY role_name;
