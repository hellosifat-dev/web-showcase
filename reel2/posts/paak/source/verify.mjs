import {out} from './paths.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const mp4=out+'paak-reel.mp4'
const box=JSON.parse(fs.readFileSync(out+'all-locked-bounds.json'))
if(box.length!==960)throw Error('Frame count')
console.log('Unique laptop positions after opening',new Set(box.slice(34).map(b=>JSON.stringify(b))).size)
console.log('minimum margin left, top, right, bottom',[0,1,2,3].map(j=>Math.min(...box.map(b=>j==2?1080-b[j]:j==3?1920-b[j]:b[j]))))
const positions=[[986,834],[44,1254],[830,478]]
const filter='[0:v]split=3[a][b][c];'+positions.map(([x,y],i)=>'['+'abc'[i]+']crop=80:80:'+x+':'+y+'[p'+i+']').join(';')+';[p0][p1][p2]vstack=inputs=3,format=gray'
const data=execFileSync('ffmpeg',['-v','error','-i',mp4,'-filter_complex',filter,'-pix_fmt','gray','-f','rawvideo','pipe:1'],{maxBuffer:32*1024*1024})
const stride=80*80*3,n=data.length/stride
console.log('decoded frames',n)
for(let region=0;region<3;region++){
 let worst=0,maxDelta=0
 const start=35,ref=start*stride+region*6400
 for(let i=start;i<n;i++){
  const at=i*stride+region*6400
  let best=Infinity,shift=0
  for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){
   const off=at+y*80+x
   let sad=0
   for(let yy=6;yy<74;yy+=2)for(let xx=6;xx<74;xx+=2){
    const k=yy*80+xx
    sad+=Math.abs(data[ref+k]-data[off+k])
   }
   if(sad<best){best=sad;shift=Math.hypot(x,y)}
  }
  maxDelta=Math.max(maxDelta,best/(34*34))
  worst=Math.max(worst,shift)
 }
 console.log(['speaker','lower left keyboard corner','upper right lid corner'][region],n-start,'frames, peak shift',worst,'pixels; largest mean absolute luma change',maxDelta.toFixed(2))
}
