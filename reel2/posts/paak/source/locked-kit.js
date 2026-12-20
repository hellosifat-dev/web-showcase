// A laptop on a dark studio floor with the site's desktop view on its screen.
// The studio light takes its colour from whatever the screen shows. One kit, one config per site.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const ss = (k) => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); }, out3 = (k) => 1 - Math.pow(1 - clamp(k), 3);

// cfg: { dur, css, shots: [[t, {tx,ty,tz,d,az,el,roll}]], words: [[from, to, html, cls?]], end: {at, html}, taps: [[t, x, y]] (footage px), body, open }
export async function laptopFilm({ THREE, meta, tex, canvas, ui }, cfg) {
  const RW = 1080, RH = 1920, D2R = Math.PI / 180, SW = meta.w, SH = meta.h, dur = cfg.dur;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(RW, RH, false); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture; scene.environmentIntensity = .22;
  const cam = new THREE.PerspectiveCamera(30, RW / RH, .1, 80);

  /* backdrop: near black, with a wash of the screen's colour behind the lid */
  const glow = new THREE.Color('#333'), glowTo = new THREE.Color('#333');
  const bgM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: glow }, tm: { value: 0 }, y: { value: .6 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 c; uniform float tm, y;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec2 p = (v - vec2(.5, y)) * vec2(.5625, 1.); float g = exp(-dot(p, p) / .16), g2 = exp(-dot(p - vec2(.2, .1), p - vec2(.2, .1)) / .5);
        vec3 col = vec3(.02, .021, .027) + c * (.31 * g + .12 * g2); col *= mix(.5, 1., smoothstep(0., .45, v.y)) * mix(1., .6, smoothstep(.75, 1., v.y));
        col += (h21(v * vec2(1080., 1920.) + tm) - .5) * .014; gl_FragColor = vec4(col, 1.); }` });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgM); bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);

  /* the laptop: screen 3.2 x 2.0, aluminium body, real keys */
  const LW = 3.36, LD = 2.34, BH = .07, LH = 2.15, LT = .04, HZ = -LD / 2, R = .13;
  const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const slab = (w, h, t, r, bv = .012) => new THREE.ExtrudeGeometry(rr(w - bv * 2, h - bv * 2, r), { depth: t - bv * 2, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 6, curveSegments: 28 }).translate(0, 0, bv);
  const flat = (w, h, r, mat, y) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(rr(w, h, r), 20).rotateX(-Math.PI / 2), mat); m.position.y = y; m.receiveShadow = true; return m; };
  const metal = new THREE.MeshPhysicalMaterial({ color: cfg.body || '#3a3d44', metalness: 1, roughness: .34, envMapIntensity: 2.6, clearcoat: .15, clearcoatRoughness: .5 });
  const dark = new THREE.MeshStandardMaterial({ color: '#070709', roughness: .55, metalness: .2 }), glass = new THREE.MeshPhysicalMaterial({ color: '#030304', roughness: .08, metalness: .2, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.6 });
  const lap = new THREE.Group(); scene.add(lap);
  const base = new THREE.Mesh(slab(LW, LD, BH, R).rotateX(-Math.PI / 2), metal); base.position.y = -BH; base.castShadow = true; base.receiveShadow = true; lap.add(base);
  // keyboard: a recessed well, one box per key, letters lit from below
  const U = .196, KG = .022, KX = -U * 7.25, KZ = HZ + .27, ROWS = [
    ['esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ⏻'.split(' ').map((k) => [k, 14.5 / 14]), .56],
    [[...'§1234567890-='].map((k) => [k, 1]).concat([['delete', 1.5]]), 1], [[['tab', 1.5]].concat([...'QWERTYUIOP[]\\'].map((k) => [k, 1])), 1],
    [[['caps', 1.75]].concat([...'ASDFGHJKL;\''].map((k) => [k, 1]), [['return', 1.75]]), 1], [[['shift', 2.25]].concat([...'ZXCVBNM,./'].map((k) => [k, 1]), [['shift', 2.25]]), 1],
    [[['fn', 1], ['ctrl', 1], ['opt', 1], ['cmd', 1.25], ['', 5], ['cmd', 1.25], ['opt', 1], ['◀', 1], ['▲▼', 1], ['▶', 1]], 1]];
  const KEYS = []; { let z = KZ; for (const [row, h] of ROWS) { let x = KX; for (const [lab, w] of row) { KEYS.push({ lab, x: x + w * U / 2, z: z + h * U / 2, w: w * U - KG, d: h * U - KG }); x += w * U; } z += h * U; } }
  const KD = 5.56 * U, KH = .016;
  lap.add(flat(14.5 * U + .03, KD + .03, .03, dark, .0006).translateZ(KZ + KD / 2));
  const keyM = new THREE.MeshStandardMaterial({ color: '#101114', roughness: .62, metalness: .1 }), keyI = new THREE.InstancedMesh(new THREE.RoundedBoxGeometry(1, 1, 1, 3, .09), keyM, KEYS.length), mx = new THREE.Matrix4();
  KEYS.forEach((k, i) => { mx.makeScale(k.w, KH, k.d); mx.setPosition(k.x, KH / 2 + .0008, k.z); keyI.setMatrixAt(i, mx); }); keyI.castShadow = true; keyI.receiveShadow = true; lap.add(keyI);
  const lc = document.createElement('canvas'); lc.width = 2600; lc.height = Math.round(2600 * KD / (14.5 * U)); { const x = lc.getContext('2d'), s = lc.width / (14.5 * U); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const k of KEYS) { const long = k.lab.length > 1 && !/^F\d|▲/.test(k.lab); x.font = `${long ? 500 : 600} ${Math.round((long ? .042 : k.d < .1 ? .04 : .062) * s)}px "Segoe UI", Arial, sans-serif`; x.fillText(k.lab, (k.x - KX) * s, (k.z - KZ) * s + 2); } }
  const lt = new THREE.CanvasTexture(lc); lt.anisotropy = 16; const legM = new THREE.MeshBasicMaterial({ map: lt, transparent: true, opacity: .8, depthWrite: false, toneMapped: false });
  const legends = new THREE.Mesh(new THREE.PlaneGeometry(14.5 * U, KD).rotateX(-Math.PI / 2), legM); legends.position.set(0, KH + .0016, KZ + KD / 2); lap.add(legends);
  // trackpad, speaker grilles, the notch you open it by, ports
  const TPZ = KZ + KD + .1, TPD = LD / 2 - .07 - TPZ; lap.add(flat(1.42, TPD, .035, new THREE.MeshPhysicalMaterial({ color: cfg.body || '#3a3d44', metalness: 1, roughness: .3, envMapIntensity: 2.0 }), .0007).translateZ(TPZ + TPD / 2));
  lap.add(flat(1.435, TPD + .015, .04, dark, .0004).translateZ(TPZ + TPD / 2));
  const gc = document.createElement('canvas'); gc.width = 64; gc.height = 512; { const x = gc.getContext('2d'); x.fillStyle = '#000'; for (let j = 0; j < 86; j++) for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(5 + i * 6.6 + (j % 2) * 3.3, 4 + j * 5.9, 1.7, 0, 7); x.fill(); } }
  const gt = new THREE.CanvasTexture(gc), grM = new THREE.MeshBasicMaterial({ map: gt, transparent: true, opacity: .75 }); for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(.1, KD - .1).rotateX(-Math.PI / 2), grM); g.position.set(s * (7.25 * U + .13), .0009, KZ + KD / 2); lap.add(g); }
  const lip = new THREE.Mesh(new THREE.BoxGeometry(.5, .012, .03), dark); lip.position.set(0, -.004, LD / 2 - .012); lap.add(lip);
  for (const [z, w] of [[HZ + .42, .1], [HZ + .62, .1], [HZ + .22, .14]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.012, .022, w), dark); p.position.set(-LW / 2 + .004, -BH / 2, z); lap.add(p); }
  // lid, hinged at the back edge
  const lid = new THREE.Group(); lid.position.set(0, .014, HZ + .035); lap.add(lid);
  const shell = new THREE.Mesh(slab(LW, LH, LT, R, .01), metal); shell.position.set(0, LH / 2, -LT); shell.castShadow = true; lid.add(shell);
  const bezel = new THREE.Mesh(new THREE.ShapeGeometry(rr(LW - .022, LH - .022, R - .01), 28), glass); bezel.position.set(0, LH / 2, .0008); lid.add(bezel);
  const sc = document.createElement('canvas'); sc.width = SW; sc.height = SH; const sx = sc.getContext('2d'), st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 16; st.minFilter = THREE.LinearMipmapLinearFilter;
  sx.fillStyle = '#000'; sx.fillRect(0, 0, SW, SH); sx.beginPath(); sx.roundRect(0, 0, SW, SH, SW * .011); sx.clip();
  const SY = LH / 2 + .012, screen = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2), new THREE.MeshBasicMaterial({ map: st, toneMapped: false })); screen.position.set(0, SY, .0016); lid.add(screen);
  const glare = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ph: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float ph; void main(){ float a = (v.x * .7 + v.y - ph) / .26, b = (v.x * .7 + v.y - ph - .5) / .07; gl_FragColor = vec4(vec3(1.), .045 * exp(-a * a) + .02 * exp(-b * b)); }' })); glare.position.copy(screen.position); glare.position.z += .001; lid.add(glare);
  const camDot = new THREE.Mesh(new THREE.CircleGeometry(.011, 20), new THREE.MeshPhysicalMaterial({ color: '#10131c', roughness: .05, metalness: .8, clearcoat: 1 })); camDot.position.set(0, SY + 1 + .028, .0018); lid.add(camDot);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, LW * .7, 24).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#0a0a0c', roughness: .45, metalness: .7 })); hinge.position.set(0, .002, HZ + .035); lap.add(hinge);
  // what the screen throws back: a soft mirror image on the deck and a pool of light on the floor
  const refM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: st }, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 v; uniform sampler2D map; uniform float k; void main(){ float d = 1. - v.y; vec3 c = texture2D(map, vec2((v.x - .5) * 1.05 + .5, d * .62), 5.).rgb; c *= c; gl_FragColor = vec4(c, k * .5 * pow(1. - d, 2.2) * smoothstep(0., .04, v.x) * smoothstep(1., .96, v.x)); }' });
  const refl = new THREE.Mesh(new THREE.PlaneGeometry(LW - .06, 1.5).rotateX(-Math.PI / 2), refM); refl.position.set(0, KH + .0022, HZ + .06 + .75); lap.add(refl);
  const poolM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: glow }, k: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k; void main(){ vec2 p = (v - .5) * 2.; float a = exp(-dot(p, p) * 3.2); gl_FragColor = vec4(c, k * .18 * a); }' });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(13, 11).rotateX(-Math.PI / 2), poolM); pool.position.set(0, -BH - .001, .2); pool.renderOrder = -5; scene.add(pool);
  /* floor: dark, takes the shadow and a soft pool of the screen's light */
  const floorM = new THREE.ShadowMaterial({ opacity: .26, color: '#000000' }), floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), floorM); floor.position.y = -BH - .002; floor.receiveShadow = true; scene.add(floor);
  const key = new THREE.DirectionalLight('#ffffff', 1.5); key.position.set(-3.5, 6, 4.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 10; key.shadow.blurSamples = 20; key.shadow.bias = -.0005; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 24 }); key.shadow.camera.updateProjectionMatrix();
  const rim = new THREE.DirectionalLight('#ffffff', 1.1); rim.position.set(4, 3, -5);
  const wash = new THREE.PointLight('#ffffff', 0, 9, 1.6), wash2 = new THREE.PointLight('#ffffff', 0, 14, 1.4); scene.add(key, rim, wash, wash2, new THREE.HemisphereLight('#aab4c8', '#101014', .25));

  pool.visible=false;floor.visible=false
  key.intensity=1.24;key.color.set('#ffe2ed');rim.color.set('#e09aff')
  key.position.set(-2.4,6,2.2)
  const {dressDesk}=await import('./studio.js')
  await dressDesk(THREE,scene,-BH,slab)
  /* the screen: footage, plus a ring where the page is touched */
  const av = document.createElement('canvas'); av.width = 16; av.height = 10; const ax = av.getContext('2d', { willReadFrequently: true }); let fkey = -1;
  function show(t) { const k = Math.round(t * meta.fps); if (k === fkey || !tex.image) return; fkey = k; sx.drawImage(tex.image, 0, 0, SW, SH);
    for (const [a, px, py] of cfg.taps || []) { const q = (t - a) / .5; if (q < 0 || q > 1) continue; sx.beginPath(); sx.arc(px, py, 16 + 40 * q, 0, 7); sx.lineWidth = 5; sx.strokeStyle = `rgba(255,255,255,${.9 * (1 - q)})`; sx.stroke(); }
    st.needsUpdate = true; ax.drawImage(tex.image, 0, 0, 16, 10); const d = ax.getImageData(0, 0, 16, 10).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4;
    glowTo.setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace); const h = {}; glowTo.getHSL(h); glowTo.setHSL(h.h, Math.min(1, h.s * 1.5 + .12), clamp(h.l, .22, .43)); }

  const OPEN=104, az=-6*D2R
  const tgt=new THREE.Vector3(0,.94,-.6)
  const el=18*D2R,d=12.4
  cam.position.set(d*Math.sin(az)*Math.cos(el),d*Math.sin(el),d*Math.cos(az)).add(tgt)
  cam.lookAt(tgt)
  cam.updateMatrixWorld()
  lid.rotation.x=(90-OPEN)*D2R
  lap.updateMatrixWorld(true)
  const corners=()=>{
    const points=[]
    for(const s of [-1,1]){
      for(const y of [-.018,LH+.018])for(const z of [-LT-.018,.018])
        points.push(lid.localToWorld(new THREE.Vector3(s*(LW/2+.018),y,z)))
      for(const f of [-1,1])for(const y of [-BH-.018,.055])
        points.push(lap.localToWorld(new THREE.Vector3(s*(LW/2+.018),y,f*(LD/2+.018))))
    }
    const pix=points.map(v=>v.project(cam))
    const x=pix.map(v=>(1+v.x)*RW/2),y=pix.map(v=>(1-v.y)*RH/2)
    return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
  }
  // Compose once with the lid fully open. The camera never moves during playback.
  for(let i=0;i<10;i++){
    const [l,u,r,b]=corners(),dist=cam.position.distanceTo(tgt),factor=2*dist*Math.tan(15*D2R)/RH
    cam.translateX(((l+r)/2-540)*factor)
    cam.translateY((933-(u+b)/2)*factor)
    cam.translateZ(dist*((r-l)/957-1))
    cam.updateMatrixWorld()
  }
  const fixed=cam.matrixWorld.clone()
  let locked=false
  glow.set('#ffd9bf')
    /* words */
  const css = document.createElement('style'); css.textContent = `${cfg.css}
#ui>*{position:absolute;left:60px;right:60px;opacity:0;will-change:transform,opacity;text-align:center}`; document.head.append(css);
  const W = cfg.words.map(([from, to, html, cls = 'cap']) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; ui.append(d); return { from, to, d }; });
  if (document.fonts) await Promise.all((cfg.fonts || []).map((f) => document.fonts.load(f)));

  const WHITE=new THREE.Color('#ffffff')
  return {dur,render(t){
    show(t)
    const o=sm(.035,1.12,t)
    lid.rotation.x=(90-OPEN*o)*D2R
    lap.updateMatrixWorld(true)
    if(!cam.matrixWorld.equals(fixed))throw Error('Camera moved')
    const [l,u,r,b]=corners()
    window.laptopBounds=[l,u,r,b]
    if(l<48||r>1032||u<459||b>1400)throw Error('Unsafe framing at '+t+' '+window.laptopBounds)
    const lit = sm(.39,.85,o); screen.material.color.setScalar(lit); wash.color.copy(glow); wash2.color.copy(glow); wash.intensity = 3.7 * lit; refM.uniforms.k.value = 0; poolM.uniforms.k.value = lit; legM.opacity = .35 + .5 * lit; legM.color.copy(glow).lerp(WHITE, .72); wash.position.set(0, .85, -.35); wash2.intensity = 0; wash2.position.set(0, 1.6, -3.2);
    glare.material.uniforms.ph.value = .9 + Math.sin(az) * 1.4; bgM.uniforms.tm.value = 0; bgM.uniforms.c.value = glow; bgM.uniforms.y.value = .56;
    for(const w of W)w.d.style.opacity='1'
    if(locked){
      renderer.shadowMap.autoUpdate=false
      renderer.setScissor(32,828,1016,608)
      renderer.setScissorTest(true)
    }
    locked=o===1
    renderer.render(scene, cam); } };
}
