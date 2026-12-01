export type ColorSchemePreference = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'cs2smoke_color_scheme';

export function getStoredColorScheme(): ColorSchemePreference {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

export function getResolvedColorScheme(): 'light' | 'dark' {
  const stored = getStoredColorScheme();
  if (stored === 'light' || stored === 'dark') return stored;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

export function syncColorSchemeMeta(pref: ColorSchemePreference): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
  }
}

export function toggleColorScheme(): 'light' | 'dark' {
  const currentRendered = getResolvedColorScheme();
  const target: 'light' | 'dark' = currentRendered === 'dark' ? 'light' : 'dark';
  const systemScheme: 'light' | 'dark' =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';

  try {
    if (target === systemScheme) {
      localStorage.removeItem(THEME_STORAGE_KEY);
      syncColorSchemeMeta('system');
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, target);
      syncColorSchemeMeta(target);
    }
  } catch {
    syncColorSchemeMeta(target);
  }

  return target;
}
