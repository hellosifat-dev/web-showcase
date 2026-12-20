import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
export const root=fileURLToPath(new URL('./',import.meta.url))
export const out=fileURLToPath(new URL('../build/',import.meta.url))
export const three=fileURLToPath(new URL('../../../../reel/three.min.js',import.meta.url))
export const site=path.resolve(process.env.PAAK_SITE || fileURLToPath(new URL('../../../../../product-websites/paak/',import.meta.url)))+path.sep
fs.mkdirSync(out,{recursive:true})
export function checkSite(){
 if(!fs.existsSync(site+'index.html'))throw Error('Set PAAK_SITE to the product-websites/paak folder.')
}
