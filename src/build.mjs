import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
import fs from 'node:fs'
import {build} from 'esbuild'
const data=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64')
const assets={}
for(let name of ['saved.svg','roar.mp3','checkpoint.svg','summit.png','kopje.png','wildcub.png','wildlife.png','wildintro.png','outcrop.png','stone.png','vista.png','sunrise.png','voice.mp3','theme.mp3','trail.mp3']){
 const [id,ext]=name.split('.')
 assets[id]="src/"+name
}
let html=fs.readFileSync('shell.html','utf8').replace('CARDS_HERE',fs.readFileSync('publishers.svg','utf8'))
for(let [name,weight] of [['cinzel',700],['press-start-2p',400],['bangers',400]])html=html.replace('@'+name+'@',data(require.resolve('@fontsource/'+name+'/files/'+name+'-latin-'+weight+'-normal.woff2'),'font/woff2'))
let js=(await build({entryPoints:['main.js'],bundle:true,minify:true,write:false,define:{FILES:JSON.stringify(assets),TEST:JSON.stringify(false)}})).outputFiles[0].text
fs.writeFileSync('../index.html',html.replace('SCRIPT_HERE',()=>js))
