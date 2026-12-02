// Optional: regenerates the double-clickable standalone version after source edits.
import {readFile,writeFile} from 'node:fs/promises';
const read=name=>readFile(new URL(name,import.meta.url),'utf8');
let three=await read('vendor/three.module.js');const exportMatch=three.match(/export\s*\{([^}]+)\};?\s*$/);
if(!exportMatch)throw Error('Unexpected Three.js export format');
const names=exportMatch[1].split(',').map(item=>{const parts=item.trim().split(/\s+as\s+/);return parts.length===2?`${parts[1]}:${parts[0]}`:parts[0]}).join(',');
three=three.slice(0,exportMatch.index)+`return {${names}};`;
const data=(await read('data.js')).replace(/^export /gm,'');
const course=(await read('course.js')).replace(/^export /gm,'');
const world=(await read('world.js')).replace(/^import .*;\n/gm,'').replace(/^export /gm,'');
const app=(await read('app.js')).replace(/^import .*;\n/gm,'');
const code=`const THREE=(()=>{${three}\n})();\nconst {LANGUAGES,PEOPLE}=(()=>{${data}\nreturn {LANGUAGES,PEOPLE};})();\nconst {TEXT,MISSIONS,NOTES,whoQuestion}=(()=>{${course}\nreturn {TEXT,MISSIONS,NOTES,whoQuestion};})();\n${world}\n${app}`;
const css=await read('style.css');const icon=await read('favicon.svg');let html=await read('index.html');
html=html.replace('<link rel="icon" href="./favicon.svg" type="image/svg+xml">',`<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">`).replace('<link rel="stylesheet" href="./style.css">',()=>`<style>${css}</style>`).replace('<script type="module" src="./app.js"></script>',()=>`<script type="module">${code.replace(/<\/script/gi,'<\\/script')}</script>`);
const notices=await read('LICENSE')+'\nTHREE.JS LICENSE\n'+await read('vendor/THREE-LICENSE.txt');
html=html.replace('<!doctype html>',`<!doctype html>\n<!--\n${notices}\n-->`);
await writeFile(new URL('play-offline.html',import.meta.url),html);
console.log('Created play-offline.html: no server or external files needed.');
