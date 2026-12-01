declare global {
  interface Window {
    gtag?: (...a: any[]) => void
    fbq?: (...a: any[]) => void
    dataLayer?: any[]
  }
}

export function trackEvent(name: string, params: Record<string, any> = {}) {
  if (typeof window === 'undefined') return
  window.gtag?.('event', name, params)
}

export function trackPixel(name: string, params: Record<string, any> = {}) {
  if (typeof window === 'undefined') return
  window.fbq?.('track', name, params)
}