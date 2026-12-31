/**
 * Opens a page after the signed-in user changed (login, registration, logout,
 * account deletion).
 *
 * It loads the page from scratch on purpose. `queryClient.clear()` with a
 * client-side navigation does not notify the components that stay mounted, such
 * as `AuthProvider`: they keep showing the previous user, and the trainer keeps
 * saving sessions as if for that user. A full load also drops everything else
 * the previous account left in memory. Sign-in with Google and GitHub is a full
 * load too.
 */
export function openAsNewUser(path: string): void {
  window.location.replace(path);
}
