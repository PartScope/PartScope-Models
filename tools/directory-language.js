// Select a static document before paint. Both versions work without JavaScript.
;(() => {
  const key = 'partscope.locale'
  const current = document.documentElement.lang
  const url = new URL(location.href)
  const requested = url.searchParams.get('lang')
  const supported = (language) => language === 'en' || language === 'zh-CN'
  let stored
  try {
    stored = localStorage.getItem(key)
    if (supported(requested)) localStorage.setItem(key, requested)
  } catch {
    // A direct language link also works with storage disabled.
  }
  const fallback = /^zh\b/i.test(navigator.language) ? 'zh-CN' : 'en'
  const explicit = supported(requested) ? requested : supported(stored) ? stored : ''
  const locale = explicit || (current === 'zh-CN' ? current : fallback)
  if (locale !== current) {
    const next = new URL(locale === 'en' ? './' : './zh.html', url)
    next.searchParams.set('lang', locale)
    next.hash = url.hash
    location.replace(next)
    return
  }
  document.addEventListener('DOMContentLoaded', () => {
    const other = document.querySelector('[hreflang].language')
    function syncAnchor() {
      other.hash = location.hash
    }
    syncAnchor()
    addEventListener('hashchange', syncAnchor)
  })
})()
