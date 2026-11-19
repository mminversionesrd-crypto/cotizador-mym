const fs=require('fs');const path=require('path');const root=process.cwd();
const html=fs.readFileSync('index.html','utf8');const names=[...html.matchAll(/<link[^>]*href="([^"?]+\.css)(?:\?[^"]*)?"/g)].map(m=>m[1]).filter(n=>!/^https?:/.test(n)&&!n.includes('optimal-print.css'));
names.push('cotizacion-motocicletas.css');
const css=names.map(n=>'/* '+n+' */\n'+fs.readFileSync(path.join(root,n),'utf8').replace(/@media\s+print\b/g,'@media all').replace(/@media\s+screen\b/g,'@media not all')).join('\n');fs.writeFileSync('document-engine/print-style-bundle.js','/* Generated from the local stylesheets; rebuild using tests/build-print-styles.cjs. */\nwindow.PrintStyleBundle='+JSON.stringify(css)+';\n');
const images=Object.fromEntries(['LOGO M&M.png','LOGO VEGAMOTORS.png'].map(name=>[name,'data:image/png;base64,'+fs.readFileSync(path.join(root,name)).toString('base64')]));fs.appendFileSync('document-engine/print-style-bundle.js','window.PrintImageBundle='+JSON.stringify(images)+';\n');
