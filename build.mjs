import fs from 'node:fs';
import {build} from 'esbuild';

const result=await build({entryPoints:['src/main.ts'],bundle:true,minify:true,format:'iife',target:'es2020',write:false,legalComments:'inline',logLevel:'warning'});
const inlineImage=path=>`url('data:image/webp;base64,${fs.readFileSync(path).toString('base64')}')`;
const edition=JSON.parse(fs.readFileSync('src/jam.json','utf8'));
const covers=[`:root{--study-wide:${inlineImage('assets/study.webp')}}`,...edition.map(({room})=>`[data-room="${room}"]{--cover:${inlineImage(`assets/rooms/${room}.webp`)}}`)];
const objectCovers=edition
  .map(({object})=>`[data-object="${object}"]{--cover:${inlineImage(`assets/objects/${object}.webp`)}}`)
  .join('\n');
const catalogue=fs.readFileSync('src/catalogue.css','utf8').replace('/* ROOM_COVERS */',()=>covers.join('\n'));
const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const license=fs.readFileSync('node_modules/three/LICENSE','utf8');
const html=fs.readFileSync('src/index.in.html','utf8')
  .replace('/* ROOM_CATALOGUE */',()=>catalogue)
  .replace('/* WORKSHOP */',()=>fs.readFileSync('src/objects/interior.css','utf8')+'\n'+objectCovers)
  .replace('/* ROOM_SHIFT_PAYLOAD */',()=>script)
  .replace('</html>',()=>`<!-- ${license} -->\n</html>`);
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',html);
