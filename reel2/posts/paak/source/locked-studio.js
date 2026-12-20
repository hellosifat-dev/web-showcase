// World units are decimetres. Everything sits on the same table.
export async function dressDesk(T, scene, surface, slab){
 const load=async(f,rep,normal=false)=>{
   const tex=await new T.TextureLoader().loadAsync('/set/'+f+'.jpg')
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(...rep)
   tex.anisotropy=8
   if(!normal)tex.colorSpace=T.SRGBColorSpace
   return tex
 }
 const [oak,woodBump,leather,hide]=await Promise.all([
   load('oak_veneer_01_diff_1k',[1.5,1]),load('oak_veneer_01_nor_gl_1k',[1.5,1],true),
   load('brown_leather_diff_1k',[2.1,1.2]),load('brown_leather_nor_gl_1k',[2.1,1.2],true)
 ])
 const mat=(color,roughness=.6,metalness=0,extras={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extras})
 const walnut=mat('#955e3c',.47,0,{map:oak,normalMap:woodBump,normalScale:new T.Vector2(.38,.38)})
 const rim=mat('#502918',.46), charcoal=mat('#272524',.7),steel=mat('#756960',.34,.83),brass=mat('#ce8d47',.31,.78),black=mat('#100e0e',.5)
 const desk=new T.Group();desk.position.y=surface;scene.add(desk)
 function add(group,geo,m,x,y,z){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true
  group.add(o);return o
 }
 const group=(p,x,y,z,angle=0)=>{const a=new T.Group();p.add(a);a.position.set(x,y,z);a.rotation.y=angle;return a}
 const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z)
 const tube=(p,a,b,h,m,x,y,z)=>add(p,new T.CylinderGeometry(a,b,h,64),m,x,y,z)
 const ring=(p,r,t,m,x,y,z)=>add(p,new T.TorusGeometry(r,t,10,64),m,x,y,z)
 const deck=(p,w,d,h,r,m,x,y,z)=>{
  let o=add(p,slab(w,d,h,r,Math.min(.008,h*.23)).rotateX(-Math.PI/2),m,x,y,z)
  const g=o.geometry,uv=g.attributes.uv,pts=g.attributes.position
  for(let i=0;i<pts.count;i++)uv.setXY(i,.5+pts.getX(i)/w,.5-pts.getZ(i)/d)
  return o
 }
 const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const texture=c=>{const tx=new T.CanvasTexture(c);tx.anisotropy=12;tx.colorSpace=T.SRGBColorSpace;return tx}
 function face(p,w,d,canvas,x,y,z){
  const o=add(p,new T.PlaneGeometry(w,d),mat('#ffffff',.68,0,{map:texture(canvas),transparent:true}),x,y,z);o.rotation.x=-Math.PI/2;o.castShadow=false;return o
 }
 function occlusion(p,w,d,x,y,z,blur=.08,opacity=.8){
  const c=cvs(512,512),a=c.getContext('2d')
  a.filter='blur('+Math.ceil(blur*512/Math.min(w,d))+'px)';a.fillRect(80,80,352,352)
  const o=add(p,new T.PlaneGeometry(w*1.46,d*1.46),new T.MeshBasicMaterial({map:texture(c),transparent:true,opacity,depthWrite:false}),x,y,z)
  o.rotation.x=-Math.PI/2;o.receiveShadow=o.castShadow=false;return o
 }
 deck(desk,15,8,.28,.15,walnut,0,-.321,-.25)
 box(desk,14.9,.055,.045,rim,0,-.305,3.75)
 const pad=mat('#465362',.88,0,{map:leather,normalMap:hide,normalScale:new T.Vector2(.45,.45)})
 occlusion(desk,5.17,3.35,0,-.038,-.12,.048,.83)
 deck(desk,5.12,3.31,.041,.13,pad,0,-.041,-.12)
 const seam=cvs(1536,992),sx=seam.getContext('2d')
 sx.strokeStyle='#978575';sx.setLineDash([5,5]);sx.lineWidth=1.35;sx.beginPath();sx.roundRect(16,16,1504,960,30);sx.stroke()
 face(desk,5.12,3.31,seam,0,.001,-.12)
 occlusion(desk,3.44,2.43,0,.004,0,.075,.92)
 occlusion(desk,3.69,2.65,0,.002,-.08,.23,.52)
 // A pair of compact nearfield monitors on the rear shelf.
 deck(desk,9,1.66,.16,.09,walnut,0,.208,-2.92)
 for(const s of [-1,1]){
  box(desk,.22,.255,1.5,black,3.65*s,.085,-2.92)
  const sp=group(desk,(s<0?1.98:2.28)*s,.369,-2.97,-s*.19)
  occlusion(sp,1.17,1.02,0,.003,0,.07)
  const shell=deck(sp,1.13,1.83,1.05,.1,walnut,0,.93,-.525)
  shell.rotation.x=Math.PI/2
  const plate=deck(sp,1.08,1.78,.075,.085,charcoal,0,.93,.52)
  plate.rotation.x=Math.PI/2
  for(let [y,r] of [[.63,.425],[1.39,.239]]){
   for(let [r1,r2,len,z,m] of [[1,1,.038,.604,steel],[.965,.965,.04,.63,black],[.75,.85,.045,.652,charcoal],[.38,.38,.044,.682,black]]){
    tube(sp,r*r1,r*r2,len,m,0,y,z).rotation.x=Math.PI/2
   }
   ring(sp,r*.81,r*.09,black,0,y,.678)
   const dome=add(sp,new T.SphereGeometry(.35*r,40,18),mat('#303034',.39,.38),0,y,.696);dome.scale.z=.42
  }
  tube(sp,.02,.02,.02,new T.MeshBasicMaterial({color:'#ffb245'}),.4,.15,.61).rotation.x=Math.PI/2
 }
 // A warm light behind a vertical slatted studio wall.
 box(desk,24,12,.14,mat('#241a18'),0,4,-4.54)
 const slat=mat('#47223e',.86)
 for(let i=-33;i<=33;i++)box(desk,.194,9,.13,slat,.235*i,4.1,-4.39)
 const warm=new T.PointLight('#fc208b',22,7,1.7);warm.position.set(-1.32,1.45,-3.46);desk.add(warm)
 const cool=new T.PointLight('#8859ff',24,6,1.9);cool.position.set(1.57,1.54,-3.51);desk.add(cool)
 const strip=new T.MeshBasicMaterial({color:'#ff96e2'})
 box(desk,8.8,.021,.035,strip,0,.213,-2.1)
 // Ivory stoneware cup with a coffee meniscus on a cork coaster.
 const cup=group(desk,-2.98,-.04,-.83,-.17)
 cup.scale.setScalar(.76)
 const ivory=mat('#ddd3bf',.29),coffee=mat('#29140a',.2),cork=mat('#935c39',.95)
 occlusion(cup,.91,.9,0,.006,0,.08)
 tube(cup,.441,.446,.033,cork,0,.018,0)
 tube(cup,.368,.297,.61,ivory,0,.35,0)
 tube(cup,.34,.34,.018,coffee,0,.66,0)
 ring(cup,.352,.018,ivory,0,.673,0).rotation.x=Math.PI/2
 ring(cup,.322,.011,mat('#89512a',.26),0,.668,0).rotation.x=Math.PI/2
 ring(cup,.161,.043,ivory,-.363,.38,0).scale.y=1.12
 // Handbound session book, bookmark and brass-tipped pencil.
 const book=group(desk,1.67,-.04,2.41,-.19)
 const binding=mat('#1e3738',.71),paper=mat('#d7b995',.9)
 occlusion(book,1.63,1.22,0,.004,0,.08)
 deck(book,1.56,1.2,.046,.055,binding,0,.003,0)
 deck(book,1.52,1.151,.133,.04,paper,-.013,.046,0)
 deck(book,1.56,1.2,.039,.055,binding,0,.18,0)
 box(book,.088,.02,.21,mat('#e76a29'),.27,.101,.65)
 box(book,.039,.014,1.201,black,.59,.22,0)
 const tag=cvs(620,190),ta=tag.getContext('2d');ta.fillStyle='#e4bc7d';ta.font='bold 80px Arial';ta.fillText('Paak',12,82);ta.font='bold 31px monospace';ta.fillText('SESSION NOTES     /     01',12,147)
 face(book,.95,.3,tag,-.15,.222,-.29)
 const pen=group(book,-.052,.268,.243,.12)
 tube(pen,.046,.046,1.26,black,0,0,0).rotation.z=Math.PI/2
 tube(pen,0,.046,.142,brass,-.701,0,0).rotation.z=Math.PI/2
 tube(pen,.05,.05,.055,brass,.531,0,0).rotation.z=Math.PI/2
 box(pen,.31,.016,.028,brass,.424,.05,0)
 // Real cassette props carry the same two paper labels as the website.
 for(const [i,x,z,a] of [[1,-1.58,2.07,.16],[0,-1.37,2.39,-.17]]){
  const p=group(desk,x,-.04,z,a)
  const offset=i?0:.101
  occlusion(p,1.11,.71,0,.004,0,.03)
  deck(p,1.09,.687,.099,.04,black,0,offset,0)
  const c=cvs(800,505);window.tape(c,i)
  face(p,1.09,.687,c,0,offset+.101,0)
 }
}
