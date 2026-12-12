export type MobileNavItem = 'map' | 'drive' | 'reports' | 'account';

export type NavMode =
  | 'map'
  | 'navigation'
  | 'reports'
  | 'saved'
  | 'recent'
  | 'profile'
  | 'settings';

/**
 * Which bottom-nav item is highlighted for the current page.
 * Reports and Account are real pages; Map and Drive are the two states of the
 * map screen's side panel, so the open/closed panel decides between them.
 */
export function mobileNavItem(mode: NavMode, sidebarOpen: boolean): MobileNavItem {
  if (mode === 'reports') return 'reports';
  if (mode === 'profile' || mode === 'settings') return 'account';
  return sidebarOpen ? 'drive' : 'map';
}
