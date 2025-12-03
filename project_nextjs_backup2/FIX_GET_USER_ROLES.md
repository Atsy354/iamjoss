/**
 * QUICK FIX untuk Editor Role Issue
 * 
 * File: src/lib/db.ts
 * Line: 81
 * 
 * CHANGE FROM:
 *   .select('role_name')
 * 
 * CHANGE TO:
 *   .select('role_name, role_path')
 * 
 * REASON:
 * Middleware tidak bisa membaca role_path karena getUserRoles() 
 * tidak mengambil role_path dari database.
 * 
 * MANUAL STEPS:
 * 1. Buka file: src/lib/db.ts
 * 2. Cari line 81: .select('role_name')
 * 3. Ubah menjadi: .select('role_name, role_path')
 * 4. Save file
 * 5. Restart dev server
 * 6. Test login lagi
 */

// Atau copy-paste code yang sudah benar ini:

export async function getUserRoles(userId: string) {
  try {
    console.log('Fetching roles for userId:', userId)

    // Try user_account_roles first (new migration)
    const { data: accountRolesData, error: accountRolesError } = await supabaseAdmin
      .from('user_account_roles')
      .select('role_name, role_path')  // ← TAMBAHKAN role_path DI SINI
      .eq('user_id', userId)

    if (!accountRolesError && accountRolesData && accountRolesData.length > 0) {
      console.log('Found roles in user_account_roles:', accountRolesData)

      // Map to our expected format
      const roles = accountRolesData.map(role => ({
        user_group_id: role.role_name,
        user_group_name: role.role_name,
        context_id: null,
        journal_name: 'Site',
        // Use role_path from database if available
        role_path: role.role_path || getRolePath(role.role_name)  // ← GUNAKAN role_path DARI DATABASE
      }))

      console.log('Final roles from user_account_roles:', roles)
      return roles
    }

    // ... rest of the function stays the same
  } catch (error) {
    console.error('Exception in getUserRoles:', error)
    return []
  }
}
