'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Script from 'next/script'
import '@/lib/track'

const GA_ID = process.env.NEXT_PUBLIC_GA_ID
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID
const KEY = 'imidi_consent'

type Consent = 'granted' | 'denied' | null

export default function Analytics() {
  const pathname = usePathname()
  const [consent, setConsent] = useState<Consent>(null)
  const [asking, setAsking] = useState(false)
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    let c: Consent = null
    try { c = localStorage.getItem(KEY) as Consent } catch {}
    setConsent(c)
    setAsking(!c)
    const open = () => setAsking(true)
    window.addEventListener('open-cookie-settings', open)
    return () => window.removeEventListener('open-cookie-settings', open)
  }, [])

  const tracking = consent === 'granted' && !pathname?.startsWith('/dashboard')

  // vizitele la schimbarea paginii (prima pagină o trimit scripturile singure)
  useEffect(() => {
    if (!tracking) { lastPath.current = null; return }
    if (lastPath.current === null) { lastPath.current = pathname; return }
    if (lastPath.current !== pathname) {
      lastPath.current = pathname
      window.gtag?.('event', 'page_view', { page_path: pathname })
      window.fbq?.('track', 'PageView')
    }
  }, [pathname, tracking])

  const choose = (v: 'granted' | 'denied') => {
    const was = consent
    try { localStorage.setItem(KEY, v) } catch {}
    setConsent(v)
    setAsking(false)
    if (was === 'granted' && v === 'denied') window.location.reload()
  }

  return (
    <>
      {tracking && GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GA_ID}');
          `}</Script>
        </>
      )}

      {tracking && PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">{`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
          n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
          document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${PIXEL_ID}');
          fbq('track', 'PageView');
        `}</Script>
      )}

      {asking && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:max-w-md z-[300] bg-[#18181C] text-white border border-white/15 rounded-xl p-4 shadow-2xl"
        >
          <p className="text-sm leading-relaxed mb-3">
            We use analytics and marketing cookies to understand how iMIDI is used and to measure our ads. You can accept or decline.
          </p>
          <div className="flex gap-2 justify-end">
            <button onClick={() => choose('denied')} className="px-4 py-2 text-sm rounded-lg border border-white/25 hover:bg-white/10">
              Decline
            </button>
            <button onClick={() => choose('granted')} className="px-4 py-2 text-sm rounded-lg bg-white text-black font-medium hover:bg-zinc-200">
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  )
}