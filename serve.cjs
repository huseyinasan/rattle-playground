// Local preview only. Serve the public folder, even when launched from elsewhere.
const http = require('node:http')
const fs = require('node:fs/promises')
const path = require('node:path')
const securityHeaders = require('./scripts/headers.cjs')
const root = path.resolve(__dirname, 'dist')
const types = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.txt':'text/plain', '.xml':'application/xml', '.md':'text/markdown', '.json':'application/json', '.woff2':'font/woff2', '.woff':'font/woff', '.ttf':'font/ttf'}
const server = http.createServer(async (req, res) => {
  for (const [name,value] of Object.entries(securityHeaders)) res.setHeader(name,value)
  try {
    if (!['GET','HEAD'].includes(req.method)) throw new Error()
    const url = new URL(req.url, 'http://127.0.0.1')
    const name = decodeURIComponent(url.pathname)
    const file = await fs.realpath(path.join(root, name, name.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root + path.sep)) throw new Error()
    const download = name === '/downloads/tryrattle-check.cjs'
    if (download) res.setHeader('Content-Disposition','attachment; filename="tryrattle-check.cjs"')
    const type = download ? 'text/plain' : name === '/.well-known/api-catalog' ? 'application/linkset+json' : types[path.extname(file)]
    if (!type) throw new Error()
    const body = req.method === 'HEAD' ? null : await fs.readFile(file)
    if (['.md','.json'].includes(path.extname(file)) || name === '/llms.txt' || name === '/.well-known/api-catalog') {
      res.setHeader('Access-Control-Allow-Origin','*')
    }
    if (type==='text/markdown') res.setHeader('Link','<https://tryrattle.org'+name.slice(0,-8)+'>; rel="canonical"')
    res.writeHead(200, {'Content-Type': type.startsWith('font/') ? type : type + '; charset=utf-8', 'Cache-Control': 'no-store'})
    res.end(body)
  } catch {
    const page = await fs.readFile(path.join(root,'404.html')).catch(()=>null)
    res.writeHead(404, {'Content-Type':(page ? 'text/html' : 'text/plain')+'; charset=utf-8', 'Cache-Control':'no-store'})
    res.end(page || 'Page not found')
  }
})
module.exports = server
if (require.main === module) {
  const args = process.argv.slice(2)
  const port = Number(args.length ? args[1] : process.env.PORT || 4173)
  if ((args.length && (args.length !== 2 || args[0] !== '--port')) ||
      !Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('Usage: npm run dev -- --port 4174')
    process.exitCode = 1
  } else {
    server.on('error',error=>{
      console.error(error.code==='EADDRINUSE' ? 'Port in use. Choose a different port with --port.' : error.message)
      process.exitCode = 1
    })
    server.listen(port,'127.0.0.1',()=>console.log('Try Rattle at http://127.0.0.1:'+server.address().port+'/'))
  }
}
