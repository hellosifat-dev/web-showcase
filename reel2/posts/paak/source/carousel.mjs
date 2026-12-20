import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {out as build, site,checkSite} from './paths.mjs'
checkSite()
const out=build+'carousel/'
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'msedge'})
try{
 const page=await browser.newPage({viewport:{width:1080,height:1350}})
 await page.route('https://test.local/**',r=>r.fulfill({path:site+new URL(r.request().url()).pathname.slice(1)}))
 await page.goto('https://test.local/index.html')
 await page.waitForSelector('.cassette')
 await page.evaluate(()=>{
 const art=[...document.querySelectorAll('.cassette canvas')]
 const deck=document.querySelector('.deck')
 const renderSleeve=sleeve
 document.body.replaceChildren()
 document.body.insertAdjacentHTML('beforeend','<div id="header"><b>Paak®</b><span></span></div><div id="copy"></div><div id="object"></div><div id="foot"><span>paak.sifat.codes</span><span>@sifat.ahmed_</span></div>')
 const css=document.createElement('style')
 css.textContent=`
 body{width:1080px;height:1350px;overflow:hidden;background:var(--bg);color:#191815;padding:55px 74px}
 #header,#foot{display:flex;justify-content:space-between;align-items:center;font:bold 30px Arial;letter-spacing:-.7px}
 #header b{font:bold 55px Arial;letter-spacing:-4px}
 #header span{font:700 28px monospace}
 #foot{position:absolute;bottom:65px;left:74px;right:74px;border-top:2px solid;padding-top:24px}
 #copy{padding-top:36px}
 #copy h1{font:112px/1.03 Anton;text-transform:uppercase;letter-spacing:-3px}
 #copy p{font:37px/1.22 Arial;letter-spacing:-1.4px;margin-top:19px;max-width:910px}
 #object{position:absolute;top:535px;left:0;width:1080px;height:642px;display:flex;align-items:center;justify-content:center}
 #object .t{position:absolute;width:750px;filter:drop-shadow(7px 22px 19px #321f0566)}
 #object .deck{width:707px;transform:rotate(-8deg) scale(.91)}
 #object .sl{width:545px;transform:rotate(-7deg)}
 #object .song{position:absolute;width:890px;background:#fff6e0;box-shadow:0 8px 0 #25221a,4px 23px 24px #231b0030;padding:55px;border-radius:17px;transform:rotate(-4deg)}
 #object .line{display:flex;align-items:center;gap:30px;padding:25px 0;font-size:31px;line-height:1.42}
 #object .line+.line{border-top:2px solid}
 #object .line b{font-size:53px;letter-spacing:-1.5px}
 #object .line i{margin-left:auto;background:#ff6126;border-radius:100%;width:86px;height:86px;text-align:center;font:50px/86px Arial}
 #object .line canvas{width:123px}
 #object .save{font:bold 37px Arial;margin-top:26px;border-top:2px solid;padding-top:30px}
 `
 document.head.append(css)
 const captions=[
 ['#ff6126','Your 90s<br>mixtape.','16 Bangla and Hindi classics. Which two would you put on the same tape?'],
 ['#eeeade','Start with<br>a spin.','Tap the record. Drag across it to find your favourite beat.'],
 ['#f6c747','Find the<br>cassettes.','Choose Explore 90s tapes. Side A is Bangla, side B is Hindi.'],
 ['#ffac79','A Bangla<br>classic.','Open the Bangla tracklist. Tap + beside Phiriye Dao to save it.'],
 ['#b39efa','A Hindi<br>favourite.','Switch to Hindi and add Pehla Nasha. Now both songs are on My tape.'],
 ['#d6e943','Send your<br>mix.','Open My tape. Copy the link and send it to the friend who knows every word.'],
 ['#eeeade','Make it<br>yours.','In Sleeve studio, pick a print and type a title. Save the cover as a PNG.'],
 ['#f6c747','What goes<br>on side B?','Tell me the song you want to hear next. Play the tapes at paak.sifat.codes.']
 ]
 window.card=n=>{
 const [bg,h,p]=captions[n],obj=document.querySelector('#object')
 document.body.style.setProperty('--bg',bg)
 document.querySelector('#header span').textContent='PAAK  /  0'+(n+1)+' — 08'
 document.querySelector('#copy').innerHTML='<h1>'+h+'</h1><p>'+p+'</p>'
 obj.replaceChildren()
 function put(i,x,y,deg,w){
 const c=art[i];c.className='t';c.style.width=w+'px';c.style.transform='translate('+x+'px,'+y+'px) rotate('+deg+'deg)';obj.append(c)
 }
 if(n===1)obj.append(deck)
 else if(n===6){

 const print=document.createElement('canvas');print.className='sl';renderSleeve(print,2,'Sifat FM');obj.append(print)
 }else if(n===5){
 obj.innerHTML='<div class="song"><div class="line"><div><b>Phiriye Dao</b><br>Miles · Prottasha</div><i>✓</i></div><div class="line"><div><b>Pehla Nasha</b><br>Udit Narayan & Sadhana Sargam</div><i>✓</i></div><div class="save">Copy mix link ↗</div></div>'
 }else if(n===0||n===2){
 put(0,-115,-112,-8,595);put(1,115,105,8,595)
 }else put(n===3?0:1,0,0,n===3?-7:6,795)
 }
 })
 for(let n=0;n<8;n++){
 await page.evaluate(i=>window.card(i),n)
 await page.screenshot({path:out+'slide-'+(n+1)+'.jpg',quality:92})
 }
}finally{await browser.close()}
