import {copyFileSync} from 'node:fs'
copyFileSync('node_modules/@zxing/browser/umd/zxing-browser.min.js','public/scanner.js')


// Generate small screens' textures from the same sources at build time.
import sharp from 'sharp'
import {readFileSync,writeFileSync} from 'node:fs'
import ts from 'typescript'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
for(const key of ['stone','rain-normal']){
 for(const size of [768,1536]){
  await sharp('public/'+key+'.jpg').resize({width:size,withoutEnlargement:true})
   .webp({lossless:true,effort:5}).toFile('public/'+key+'-'+size+'.webp')
 }
}

// These public documents contain no scripts, session data or per-request nonce.
const stylesheet=readFileSync('app/privacy/privacy.css','utf8').replace(/^@reference[^;]+;/,'')
const legal={}
for(const name of ['privacy','terms']){
 const component=readFileSync('app/Terms.tsx','utf8').replace('export default function Terms','function Terms')
 const source=readFileSync('app/'+name+'/page.tsx','utf8').replace(/^import .*$/gm,'')
 const {outputText}=ts.transpileModule(component+'\n'+source,{compilerOptions:{
  module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX
 }})
 const file=new URL('./generated-'+name+'.mjs',import.meta.url)
 writeFileSync(file,outputText)
 const {default:Page}=await import(file.href)
 const h=React.createElement
 const markup=renderToStaticMarkup(h('html',{lang:'en'},h('head',null,h('meta',{charSet:'utf-8'}),h('meta',{name:'viewport',content:'width=device-width, initial-scale=1'}),h('style',null,stylesheet)),h('body',null,h(Page))))
 if(/<script/i.test(markup))throw Error('Public documents must be script-free')
 legal['/'+name]='<!doctype html>'+markup
}

writeFileSync('server/legal.generated.json',JSON.stringify(legal))

// Scope the rail utilities to the roster shadow root, outside the festival cascade.
import postcss from 'postcss'
import tailwind from '@tailwindcss/postcss'
const teamCSS=await postcss([tailwind({optimize:false})]).process(readFileSync('scripts/team.css','utf8'),{from:'scripts/team.css'})
writeFileSync('public/team.generated.css',teamCSS.css)
// The existing preview portrait sheet is a 4 × 3 grid. Only demo records use these.
const sheet=sharp('public/sample-team.webp')
const dimensions=await sheet.metadata()
const width=dimensions.width/4,height=dimensions.height/3
for(let i=0;i<12;i++)await sheet.clone().extract({left:i%4*width,top:Math.floor(i/4)*height,width,height}).webp({lossless:true,effort:5}).toFile('public/team-sample-'+i+'.webp')
