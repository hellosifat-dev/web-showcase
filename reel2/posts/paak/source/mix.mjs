import {out as dir} from './paths.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const src=fs.readFileSync(dir+'long.raw'),out=Buffer.alloc(src.length),sr=44100,N=src.length/4
const {sin,cos,exp,PI,tanh}=Math
for(let j=0;j<2;j++){
 const a=new Float32Array(N)
 let seed=45+j
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 function add(start,dur,f){
 for(let i=0;i<sr*dur;i++)a[(i+Math.round(start*sr)+N)%N]+=f(i/sr)
 }
 for(let i=0;i<N;i++)a[i]=.79*src.readInt16LE(4*i+2*j)/32768
 for(let t of [1.25,7.46,9,10.75,12,13,14.75,16.5,18.5,21.75,23.75,24,24.16,24.33,24.5,24.66,24.83,25.55,26.53]){
 add(t,.085,x=>.37*(noise()*.6+sin(2*PI*(945*x+33*x*x)))*exp(-x*165))
 add(t+.053,.056,x=>.19*(noise()+sin(2*PI*1507*x))*exp(-x*185))
 }
 for(let t of [9,10.75,13,14.75,18.5]){
 let f=[587.33,698.46,880,1046.5,1174.66][[9,10.75,13,14.75,18.5].indexOf(t)]
 add(t+.045,.5,x=>.13*exp(-x*9)*(1-exp(-x*350))*(sin(PI*2*f*x)+.27*sin(PI*4.01*f*x)))
 }
 for(let t of [0,3.5,5,8,12,16.5,20.5,23,27.75,30]){
 let v=0
 add(t-.23,.53,x=>{
 v=.91*v+.09*noise()
 return .43*v*sin(PI*x/.53)**3+.065*sin(2*PI*(97*x-58*x*x))*sin(PI*x/.53)**3
 })
 }
 for(let i=0;i<N;i++)out.writeInt16LE(Math.round(32200*tanh(a[i]*1.19)),4*i+2*j)
}
execFileSync('ffmpeg',['-y','-loglevel','error','-f','s16le','-ar','44100','-ac','2','-i','pipe:0',dir+'longmix.wav'],{input:out})
