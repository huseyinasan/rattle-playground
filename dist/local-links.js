// Keep directory links crawlable online and double-clickable in the local archive.
if (location.protocol === 'file:') {
  for (const a of document.links) {
    const url = new URL(a.href)
    if (url.protocol === 'file:' && url.pathname.endsWith('/')) {
      url.pathname += 'index.html'
      a.href = url.href
    }
  }
}

// Preserve bookmarks into the original checkout after it gained its own URL.
// Only fixed section IDs can trigger this local navigation.
if (document.querySelector('.landing .hero')) {
  const moved = new Set(['#story','#lab','#fixes','#custom','#inspect','#tools','#coverage','#transfer','#receipt','#limit-check','#exact-check'])
  const restore = () => {
    if (moved.has(location.hash)) {
      const page = location.protocol==='file:' ? 'index.html' : ''
      location.replace('./experiments/checkout/'+page+location.hash)
      return
    }
    const target = document.getElementById(location.hash.slice(1))
    if (target && document.getElementById('notes')?.contains(target)) {
      for (let node = target; node; node = node.parentElement) {
        if (node.tagName === 'DETAILS') node.open = true
      }
      target.scrollIntoView()
    }
  }
  restore()
  addEventListener('hashchange',restore)
}
