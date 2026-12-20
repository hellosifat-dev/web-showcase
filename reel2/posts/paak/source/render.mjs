import {chromium} from 'playwright-core'
import {clock} from './clock.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)
import {root,out,three,site,checkSite} from './paths.mjs'
checkSite()
const test=process.argv.includes('test')
if(!test){await import('./score.mjs');await import('./mix.mjs')}
const browser=await chromium.launch({channel:'msedge',args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required']})
try{
const ctx=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-write']})
const page=await ctx.newPage()
await page.addInitScript(clock)
const stage=await ctx.newPage()
await stage.setViewportSize({width:1080,height:1920})
for(const p of [page,stage])p.on('pageerror',e=>console.log(e.message))
await ctx.route('https://test.local/**',r=>{
 const name=new URL(r.request().url()).pathname.slice(1)
 const files={'laptop.html':root+'locked.html','laptop-kit.js':root+'locked-kit.js','studio.js':root+'locked-studio.js','three.min.js':three}
 if(name.startsWith('set/')){
   const file=name.slice(4)
   return r.fulfill({path:root+'textures/'+file})
 }
 return r.fulfill({path:files[name]||site+name})
})
await page.goto('https://test.local/index.html')
await page.locator('.cassette').first().waitFor({timeout:30000})
await page.addStyleTag({content:'#trackRows strong{font-size:36px}#trackRows span{font-size:18px}#trackRows button+button{width:56px;height:56px;font-size:32px}.tabs button,.listControls button{font-size:23px}html{scroll-behavior:auto!important}*{animation:none!important;transition:none!important}::-webkit-scrollbar,.mini,body:after{display:none!important}'})
await page.evaluate(async()=>{
 for(let i=0;i<4;i++)await window.__step(350)
 Object.defineProperty(navigator,"clipboard",{value:{writeText:async url=>{window.mixUrl=new URL(url)}}})
 let prev=-1,elapsed=0
 Object.defineProperty(audio,'currentTime',{get:()=>elapsed})
 const rect=s=>document.querySelector(s).getBoundingClientRect()
 const pos=s=>document.querySelector(s).offsetTop
 window.step=async t=>{
 const k=(a,b)=>ease((t-a)/(b-a)),hit=x=>prev<x&&x<=t
 const rw=pos('#rewind')+40,lib=pos('#library')-30,notes=pos('#notes')-50,studio=pos('#studio')-47
 const sy=k(3.05,4.05)*970+k(4.27,5.53)*(rw-970)+k(7.43,8.37)*(lib-rw)+k(19.85,21.26)*(notes-lib)+k(22.59,23.32)*(studio-notes)-k(27.04,28.94)*(studio-rw)-k(29.64,31.22)*rw
 scrollTo(0,sy)
 const first='#trackRows>div:first-child button:last-child',fourth='#trackRows>div:nth-child(4) button:last-child'
 const targets=[[0,'.intro'],[1.25,'.transport .play'],[5.99,'.tapes article:first-child .cassette',0],[6.85,'.tapes article:nth-child(2) .cassette',0],[7.46,'.tapes article a',0],[9,first],[10.75,fourth],[12,'.tabs button:nth-child(2)'],[13,first],[14.75,fourth],[16.5,'.tabs button:nth-child(3)'],[17.45,'#playSide',0],[18.5,'#share'],[21.75,'.storyKeys button:nth-child(2)'],[23.75,'#caption'],[25.55,'.palette button:nth-child(2)'],[26.53,'.palette button:nth-child(3)'],[28.95,'.tapes article:nth-child(2) .cassette',0],[31.4,'.transport .play',0]]
 for(let [a,s,click] of targets)if(hit(a)&&click!==0)$(s).click()
 if(hit(25.48)&&document.querySelector('#caption').value!=='OUR 90s')throw Error('Title incomplete');if(hit(5.25))audio.pause()
 if(hit(18.75)&&window.mixUrl?.searchParams.get('mix')?.split(',').length!==4)throw Error('Wrong mix')
 if(t>=23.75&&t<=26.9){
 const value='OUR 90s'.slice(0,Math.floor((t-23.75)*6))
 if($('#caption').value!==value){$('#caption').value=value;printCover()}
 }
 elapsed=t<5.25?Math.max(0,t-1.25):0
 scrollScene();progress()
 await window.__step(1000/30)
 let x=405,y=645,tap=-1
 for(const [at,s,click] of targets.slice(1)){
 const d=k(at-.64,at-.045);if(!d)continue;const r=rect(s)
 x=x*(1-d)+(r.x+r.width*.46)*d;y=y*(1-d)+Math.max(80,Math.min(820,r.y+r.height*.45))*d
 if(at<=t&&click!==0)tap=t-at
 }
 prev=t
 return [Math.round(x),Math.round(y),tap]
 }
})
await stage.goto('https://test.local/laptop.html')
await stage.waitForFunction(()=>window.draw!==undefined,null,{timeout:45000})
let ff
if(!test)ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',out+'longmix.wav','-vf','scale=1080:1920:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf','16','-maxrate','6200k','-bufsize','9200k','-preset','fast','-threads','4','-c:a','aac','-b:a','192k','-movflags','+faststart','-t','32',out+'paak-reel.mp4'],{stdio:['pipe','inherit','inherit']})
const boxes=[];const start=Date.now(),times=[0,.27,.46,.59,.76,.99,1.5,2.7,6,9.3,11,13.3,15.1,16.8,18.9,21.5,22.4,25.2,26.8,28.9,31.8]
for(let i=0;i<(test?times.length:960);i++){
 const t=test?times[i]:i/30
 const ptr=await page.evaluate(t=>window.step(t),t)
 const pic=await page.screenshot({type:'jpeg',quality:97})
 boxes.push(await stage.evaluate(async args=>{await window.draw(args);return window.laptopBounds},[t,pic.toString('base64'),...ptr]))
 const frame=await stage.screenshot({type:'jpeg',quality:97})
 if(test)fs.writeFileSync(out+'lockedtest'+String(i).padStart(2,'0')+'.jpg',frame)
 else{
 if(i===45)fs.writeFileSync(out+'paak-cover.jpg',frame)
 if(!ff.stdin.write(frame))await once(ff.stdin,'drain')
 if(i%60===0)console.log(i,Math.round((Date.now()-start)/1000))
 }
}
fs.writeFileSync(out+(test?'test':'all')+'-locked-bounds.json',JSON.stringify(boxes));if(ff){ff.stdin.end();console.log('encoded',await once(ff,'close'),fs.statSync(out+'paak-reel.mp4').size)}
}finally{await browser.close()}
