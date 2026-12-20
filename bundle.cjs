// Build one portable HTML file using only built-in Node modules.
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'dist','playground',name),'utf8')
let html=read('index.html')
  .replace(/<!-- discovery:content -->[\s\S]*?<!-- \/discovery:content -->/,'')
  .replace('<script defer src="../local-links.js"></script>', '')
  .replace(/<a class="brand" [^>]*>(.*?)<\/a>/, '<span class="brand">$1</span>')
const logo='data:image/svg+xml;base64,'+Buffer.from(read('logo.svg')).toString('base64')
html=html.replaceAll('./logo.svg',logo).replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+read('style.css')+'</style>')
const order=[]
html=html.replace(/<script defer src="\.\/([a-z]+\.js)"><\/script>/g,(_,name)=>{order.push(name);return ''})
if(order.join(',')!=='editor.js,engine.js,examples.js,app.js,report.js,agent.js')throw Error('Unexpected script order')
const scripts=order.map(file=>'<script>\n'+read(file).replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n')
const license='<script type="text/plain" id="standalone">'+(fs.readFileSync(path.join(__dirname,'LICENSE'),'utf8')+'\n'+read('editor-licenses.txt')).replace(/<\/script/gi,'<\\/script')+'</script>'
html=html.replace('</body>',()=>license+'\n'+scripts+'\n</body>')
if(html.includes('src="./')||html.includes('href="./'))throw Error('Missing inline asset')
fs.writeFileSync(process.argv[2]||'Rattle-Playground.html',html)

