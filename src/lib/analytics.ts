declare global {
  interface Window {
    _paq?: unknown[][];
  }
}

export function trackEvent(category: string, action: string): void {
  window._paq?.push(['trackEvent', category, action]);
}
