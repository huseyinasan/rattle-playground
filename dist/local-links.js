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
