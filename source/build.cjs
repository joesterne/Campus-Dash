const es=require('esbuild'),fs=require('fs')
let bundle=es.buildSync({entryPoints:['client.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
let html=fs.readFileSync('index.html','utf8').replace('/*code*/',()=>bundle).replace(/FONT\((.*?)\)/g,(_,f)=>'data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource/'+f.split('-latin')[0]+'/files/'+f+'.woff2').toString('base64'))
fs.writeFileSync('../Campus Dash.html',html)
es.buildSync({entryPoints:['host.js'],platform:'node',format:'cjs',bundle:true,minify:true,external:['bufferutil','utf-8-validate'],outfile:'../server.cjs'})
let notices=['three','ws','@fontsource/outfit','@fontsource/barlow'].map(m=>m+'\n'+fs.readFileSync('node_modules/'+m+'/LICENSE','utf8')).join('\n\n')
fs.appendFileSync('../Campus Dash.html','\n<!--\n'+notices.replaceAll('--','—')+'\n-->')
fs.appendFileSync('../server.cjs','\n/*\n'+notices+'\n*/')
