import type { User } from '@/lib/auth'

/**
 * Get redirect path based on user roles
 * Priority: admin > manager > editor > author > reviewer
 */
export function getRedirectPathByRole(user: User | null): string {
  if (!user || !user.roles || user.roles.length === 0) {
    console.log('[Auth Redirect] No user or roles, redirecting to home');
    return "/";
  }

  const rolePaths = user.roles.map(r => r.role_path?.toLowerCase() || '');
  console.log('[Auth Redirect] User roles:', rolePaths);

  // Priority: admin > manager > editor > assistant > copyeditor > proofreader > layout-editor > author > reviewer > reader
  if (rolePaths.includes("admin")) {
    console.log('[Auth Redirect] Redirecting to /admin');
    return "/admin";
  } else if (rolePaths.includes("manager")) {
    console.log('[Auth Redirect] Redirecting to /manager');
    return "/manager";
  } else if (rolePaths.includes("editor") || rolePaths.includes("section_editor")) {
    console.log('[Auth Redirect] Redirecting to /editor');
    return "/editor";
  } else if (rolePaths.includes("assistant")) {
    console.log('[Auth Redirect] Redirecting to /assistant');
    return "/assistant";
  } else if (rolePaths.includes("copyeditor")) {
    console.log('[Auth Redirect] Redirecting to /copyeditor');
    return "/copyeditor";
  } else if (rolePaths.includes("proofreader")) {
    console.log('[Auth Redirect] Redirecting to /proofreader');
    return "/proofreader";
  } else if (rolePaths.includes("layout-editor")) {
    console.log('[Auth Redirect] Redirecting to /layout-editor');
    return "/layout-editor";
  } else if (rolePaths.includes("author")) {
    console.log('[Auth Redirect] Redirecting to /author');
    return "/author";
  } else if (rolePaths.includes("reviewer")) {
    console.log('[Auth Redirect] Redirecting to /reviewer');
    return "/reviewer";
  } else if (rolePaths.includes("subscription-manager")) {
    console.log('[Auth Redirect] Redirecting to /subscription-manager');
    return "/subscription-manager";
  } else if (rolePaths.includes("reader")) {
    console.log('[Auth Redirect] Redirecting to /reader');
    return "/reader";
  }

  // If no matching role found, log warning and redirect to home instead of reader
  console.warn('[Auth Redirect] No matching role found for:', rolePaths, '- redirecting to home');
  return "/";
}
