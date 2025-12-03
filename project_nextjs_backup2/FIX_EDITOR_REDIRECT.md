# Perbaikan Redirect untuk Role Editor

## ✅ MASALAH DITEMUKAN!

**Root Cause:** User `editor@ojs.test` **TIDAK MEMILIKI ROLE** di tabel `user_account_roles`!

```
Login: ✓ SUCCESS
User: editor
Email: editor@ojs.test  
Roles: []  ← KOSONG!
```

## Diagnosis

Test script menunjukkan:
- ✅ User `editor@ojs.test` ada di database
- ✅ Password benar (`password123`)
- ✅ Login API berhasil
- ✗ **`roles: []`** - User tidak punya role!
- ✗ Redirect gagal karena tidak ada role untuk dicheck

## Solusi CEPAT

### Langkah 1: Insert Role untuk Editor

Buka **Supabase SQL Editor** dan jalankan file:
```bash
insert_editor_role.sql
```

Script ini akan:
1. Mencari user_id untuk `editor@ojs.test`
2. Menghapus role lama (jika ada)
3. Insert role `Editor` dengan `role_path: 'editor'`
4. Verifikasi hasilnya

### Langkah 2: Test Login Lagi

Jalankan test script:
```bash
node test-editor-login.mjs
```

Harusnya sekarang menampilkan:
```
✓✓✓ TEST PASSED ✓✓✓
Editor should be redirected to /editor dashboard
```

### Langkah 3: Login di Browser

Login dengan:
- Email: `editor@ojs.test`
- Password: `password123`

Seharusnya redirect ke `/editor` dashboard.

## Alternative: Re-seed Semua User

Jika masih bermasalah, jalankan full seed:

```sql
-- File: supabase-seed.sql
-- Seed semua user dengan roles yang lengkap
```

Ini akan membuat ulang semua user (admin, manager, editor, dll) dengan roles yang benar.

## Perubahan Code yang Sudah Dilakukan

### 1. Update `login/route.ts`
File: `src/app/api/auth/login/route.ts`

Fungsi `getRolesFromAccountRoles` sekarang:
- ✅ Mengambil `role_path` langsung dari database
- ✅ Fallback ke computed role_path jika database belum punya

```typescript
const { data, error } = await supabaseAdmin
  .from('user_account_roles')
  .select('role_name, role_path')  // ← Sekarang ambil role_path juga
  .eq('user_id', userId)
```

### 2. Middleware Sudah Benar
File: `src/middleware.ts`

- ✅ Route `/editor` memerlukan role_path: `'editor'`, `'section_editor'`, atau `'admin'`
- ✅ Middleware sudah mengambil role dari database dengan benar

### 3. Auth Redirect Sudah Benar
File: `src/lib/auth-redirect.ts`

- ✅ Editor akan redirect ke `/editor`
- ✅ Priority hierarchy sudah benar

## Debugging

Jika masih tidak bisa login/redirect, cek console log:

### Browser Console
```javascript
// Check apa error saat login
console.log('[Login] Redirecting to:', redirectPath)
```

### Server Logs (Terminal)
```
[getRolePath] Mapping 'Editor' (normalized: 'editor') -> 'editor'
[Middleware] User roles from database: [editor]
[Middleware] Access granted for /editor
[Auth Redirect] Redirecting to /editor
```

## Testing

### 1. Test Login API
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"editor@oj
s.test","password":"password123"}'
```

### 2. Test Role dari Database
```sql
-- Cek semua user dan role mereka
SELECT 
    ua.username,
    ua.email,
    uar.role_name,
    uar.role_path
FROM user_accounts ua
LEFT JOIN user_account_roles uar ON ua.id = uar.user_id
ORDER BY ua.username;
```

## User Testing Credentials

| Role | Email | Password | Redirect Path |
|------|-------|----------|---------------|
| Admin | admin@ojs.test | password123 | /admin |
| Manager | manager@ojs.test | password123 | /manager |
| **Editor** | **editor@ojs.test** | **password123** | **/editor** |
| Author | author@ojs.test | password123 | /author |
| Reviewer | reviewer@ojs.test | password123 | /reviewer |
| Reader | reader@ojs.test | password123 | /reader |

## Checklist

- [ ] Jalankan `update_all_role_paths.sql` di Supabase
- [ ] Verifikasi role_path untuk Editor sudah `'editor'`
- [ ] Login dengan `editor@ojs.test` / `password123`
- [ ] Pastikan redirect ke `/editor` dashboard
- [ ] Cek console log tidak ada error
