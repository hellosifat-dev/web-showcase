import {out as build} from './paths.mjs'
import fs from 'node:fs'
const F=44100,pi=Math.PI*2,{exp,sin,tanh,floor}=Math
let seed=662
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
const chords=[[50,57,60,65,69,76],[43,53,59,64,69,74],[48,55,59,62,64,71],[45,52,55,60,64,71]]
for(let track=1;track<2;track++){
const beat=60/[96,120,80][track],n=Math.round(beat*F*64), mix=[new Float32Array(n),new Float32Array(n)]
function sound(time,duration,volume,p,fn){
 const start=Math.round(time*beat*F)
 for(let i=0;i<duration*F;i++){
 let v=fn(i/F,i)*volume*Math.min(1,(duration-i/F)*32),k=(start+i+n)%n
 mix[0][k]+=v*(1-p);mix[1][k]+=v*(1+p)
 }}
function keys(at,note,v,p,bright=false){
 const hz=440*2**((note-69+[0,3,-2][track])/12)
 sound(at,2.8,v,p,t=>{
 const a=pi*hz*t+.019*sin(31*t)
 return (1-exp(-t*260))*exp(-t*(bright?3.9:2.1))*(sin(a+(bright?2.1:.85)*exp(-t*8)*sin(2*a))+.25*sin(1.003*a)+.15*sin(3.001*a)*exp(-t*5))
 })
}
for(let bar=0;bar<16;bar++){
 const b=bar*4,c=chords[(bar+track)%4]
 for(const at of [[0,1.78,3.3],[0,.78,2.55],[0,2.34]][track])
 c.slice(1).forEach((note,i)=>keys(b+at+i*.009,note,at?.037:.069,(i-2)*.19))
 for(let j=0;j<5;j++){
 const offset=[[.52,1.3,2,2.78,3.54],[.28,.78,1.53,2.3,3],[0,1.5,2.28,2.75,3.55]][track][j]
 if((bar+j)%4===3||bar===7||bar===10)continue
 const note=c[[[3,4,5,4,2],[5,3,2,4,3],[4,3,2,1,4]][track][(bar%2)!==(bar>=8)?4-j:j]]+12
 if(bar>=8&&j===2)keys(b+offset+.25,note-12,.071,-.25,true);keys(b+offset,note,.082,0,true);keys(b+offset+.75,note,.028,.58,true);keys(b+offset+1.5,note,.014,-.65,true)
 }
 for(const at of [[0,1.78,2.54,3.3],[0,.8,1.52,2.55,3.3],[0,1.54,2.78]][track]){
 const f=440*2**((c[0]-12+(at>3?7:0)-69+[0,3,-2][track])/12)
 sound(b+at,.74*beat,.3,0,t=>(1-exp(-t*80))*exp(-2.7*t)*tanh(1.5*sin(pi*f*t)+.36*sin(pi*f*t*2)))
 }
 if(bar!==10)for(const at of [[0,1.78,2.5],[0,1,2,3],[0,1.53,2.77]][track].concat(bar%2?[3.76]:[]))
 sound(b+at,.42,.67,0,t=>sin(pi*(49*t+2.5*(1-exp(-42*t))))*exp(-t*12))
 for(const at of [1,3]){
 let low=0
 sound(b+at+.018,.29,.28,0,t=>{
 const r=rand();low=low*.62+r*.38
 return .78*sin(pi*189*t)*exp(-30*t)+(.65*low+.65*r)*exp(-18*t)*(t<.023?.65:1)
 })
 }
 for(let i=0;i<16;i++){
 if(i%2&&rand()<.5)continue
 let last=0
 sound(b+i/4+(i%2?.042:0),.19,i%4===2?.087:.039,rand()*.5,t=>{
 const r=rand(),diff=r-last;last=r;return diff*exp(-t*(i===14?22:70))
 })
 }
}
let out=Buffer.alloc(n*4)
mix.forEach((a,ch)=>{
 for(let i=0;i<n;i++){
 let z=a[i]+.004*rand()+ (rand()>.9994?.054*rand():0)
 for(let j=1;j<12;j++)z+=a[(i+n-Math.round(F*j*(ch?.0413:.0361)))%n]*.092*.8**j
 out.writeInt16LE(Math.round(31000*tanh(z*1.59)),4*i+2*ch)
 }
})
fs.writeFileSync(build+'long.raw',out)
}
