// Local preview only. Serve the public folder, even when launched from elsewhere.
const http = require('node:http')
const fs = require('node:fs/promises')
const path = require('node:path')
const root = path.resolve(__dirname, 'dist')
const types = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.txt':'text/plain', '.xml':'application/xml', '.md':'text/markdown', '.json':'application/json'}
const port = Number(process.env.PORT || 4173)
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1')
    const name = decodeURIComponent(url.pathname)
    const file = await fs.realpath(path.join(root, name, name.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root + path.sep)) throw new Error()
    const download = name === '/downloads/tryrattle-check.cjs'
    if (download) res.setHeader('Content-Disposition','attachment; filename="tryrattle-check.cjs"')
    const type = download ? 'text/plain' : name === '/.well-known/api-catalog' ? 'application/linkset+json' : types[path.extname(file)]
    if (!type || !['GET', 'HEAD'].includes(req.method)) throw new Error()
    const body = await fs.readFile(file)
    if (['.md','.json'].includes(path.extname(file)) || name === '/llms.txt' || name === '/.well-known/api-catalog') {
      res.setHeader('Access-Control-Allow-Origin','*')
    }
    if (type==='text/markdown') res.setHeader('Link','<https://tryrattle.org'+name.slice(0,-8)+'>; rel="canonical"')
    res.writeHead(200, {'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store'})
    res.end(body)
  } catch {
    const page = await fs.readFile(path.join(root,'404.html')).catch(()=>null)
    res.writeHead(404, {'Content-Type':(page ? 'text/html' : 'text/plain')+'; charset=utf-8', 'Cache-Control':'no-store'})
    res.end(page || 'Page not found')
  }
})
module.exports = server
if (require.main === module) server.listen(port,'127.0.0.1',()=>console.log('Try Rattle at http://127.0.0.1:'+server.address().port+'/'))
