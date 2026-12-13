import * as THREE from './three.min.js';
import { RoundedBoxGeometry, EffectComposer, RenderPass, UnrealBloomPass, OutputPass } from './three.min.js';
const q = new URLSearchParams(location.search);
document.getElementById('hook').innerHTML = q.get('hook') || '';
document.getElementById('cta').innerHTML = q.get('cta') || '';
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.Fog(0x000000, 60, 140);
const camera = new THREE.PerspectiveCamera(26, W / H, 0.5, 300);

// video texture
const video = document.createElement('video');
video.src = q.get('video'); video.muted = true; video.playsInline = true; video.crossOrigin = 'anonymous'; video.preload = 'auto';
const vtex = new THREE.VideoTexture(video); vtex.colorSpace = THREE.SRGBColorSpace; vtex.anisotropy = 8;

// materials
const alu = new THREE.MeshPhysicalMaterial({ color: 0x1b1c20, metalness: 0.85, roughness: 0.38, clearcoat: 0.3, clearcoatRoughness: 0.4 });
const keyMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.55, metalness: 0.1 });
const black = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.3, metalness: 0.2 });

// base (x: width 32, z: depth 22), top surface at y=0
const laptop = new THREE.Group(); scene.add(laptop);
const base = new THREE.Mesh(new RoundedBoxGeometry(32, 1.1, 22, 5, 0.5), alu); base.position.y = -0.55; base.receiveShadow = true; laptop.add(base);
// keyboard well
const well = new THREE.Mesh(new THREE.PlaneGeometry(28.4, 11.2), new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 0.8, emissive: 0x0a1020, emissiveIntensity: 0.6 }));
well.rotation.x = -Math.PI / 2; well.position.set(0, 0.012, -3.6); laptop.add(well);
// keys
const kGeo = new RoundedBoxGeometry(1.86, 0.34, 1.78, 2, 0.18);
const rows = [14, 14, 13, 12, 11]; const keys = []; const pitch = 2.04;
rows.forEach((n, r) => { const z = -8.4 + r * pitch; const span = n * pitch; for (let i = 0; i < n; i++) keys.push([-span / 2 + pitch / 2 + i * pitch, z, 1]); });
keys.push([0, -8.4 + 5 * pitch, 5.6]); // space bar row (wide key)
[-8.1, -5.9, 5.9, 8.1, 10.3, -10.3].forEach((x) => keys.push([x, -8.4 + 5 * pitch, 1]));
const keysMesh = new THREE.InstancedMesh(kGeo, keyMat, keys.length); const m4 = new THREE.Matrix4();
keys.forEach(([x, z, s], i) => { m4.compose(new THREE.Vector3(x, 0.18, z), new THREE.Quaternion(), new THREE.Vector3(s, 1, 1)); keysMesh.setMatrixAt(i, m4); });
keysMesh.castShadow = true; keysMesh.receiveShadow = true; laptop.add(keysMesh);
// trackpad
const pad = new THREE.Mesh(new RoundedBoxGeometry(12.5, 0.04, 7.2, 2, 0.4), new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.7, metalness: 0.3 }));
pad.position.set(0, 0.0, 6.3); laptop.add(pad);
// lid, hinged at back edge (z=-11)
const lid = new THREE.Group(); lid.position.set(0, 0, -10.8); laptop.add(lid);
const lidShell = new THREE.Mesh(new RoundedBoxGeometry(32, 21.2, 0.55, 5, 0.27), alu); lidShell.position.set(0, 10.6, -0.28); lid.add(lidShell);
const bezel = new THREE.Mesh(new THREE.PlaneGeometry(31.2, 20.4), black); bezel.position.set(0, 10.6, 0.005); lid.add(bezel);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(29.6, 18.5), new THREE.MeshBasicMaterial({ map: vtex, toneMapped: false, fog: false })); screen.position.set(0, 10.95, 0.01); lid.add(screen);
// glass reflection sheen
const sheen = new THREE.Mesh(new THREE.PlaneGeometry(29.6, 18.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.012, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
sheen.position.set(0, 10.95, 0.02); lid.add(sheen);
lid.rotation.x = -0.24; // opened a little past vertical
laptop.rotation.y = +(q.get('yaw') || -0.30);

// floor / desk
const desk = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x070708, roughness: 0.82, metalness: 0.05 }));
desk.rotation.x = -Math.PI / 2; desk.position.y = -1.1; desk.receiveShadow = true; scene.add(desk);

// light: the screen is the only real light; tint follows the video
scene.add(new THREE.AmbientLight(0x101218, 0.6));
const glow = new THREE.SpotLight(0xffffff, 520, 70, 1.15, 1, 1.7); glow.position.set(0, 11, -9); glow.target.position.set(0, -1, 9); laptop.add(glow); laptop.add(glow.target);
const glow2 = new THREE.PointLight(0xffffff, 18, 26, 2); glow2.position.set(0, 7, -6); laptop.add(glow2);
const rim = new THREE.DirectionalLight(0x5a6a90, 0.6); rim.position.set(-30, 25, -40); scene.add(rim);
const samp = document.createElement('canvas'); samp.width = 8; samp.height = 5; const sctx = samp.getContext('2d', { willReadFrequently: true });
const tint = new THREE.Color(1, 1, 1);
function sampleTint() {
  if (video.readyState < 2) return;
  sctx.drawImage(video, 0, 0, 8, 5); const d = sctx.getImageData(0, 0, 8, 5).data; let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4; const c = new THREE.Color(r / n / 255, g / n / 255, b / n / 255);
  const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, Math.min(1, hsl.s * 1.2), Math.max(0.35, hsl.l));
  tint.lerp(c, 0.15);
}

// post
const comp = new EffectComposer(renderer);
comp.addPass(new RenderPass(scene, camera));
comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.16, 0.6, 0.9));
comp.addPass(new OutputPass());

// camera move: low, in front, slightly to the side, slow push-in
const P0 = new THREE.Vector3(+q.get('cx0') || -12, +q.get('cy0') || 24, +q.get('cz0') || 110);
const P1 = new THREE.Vector3(+q.get('cx1') || -6, +q.get('cy1') || 22.5, +q.get('cz1') || 103);
const T = new THREE.Vector3(+q.get('tx') || 3.6, +q.get('ty') || 7.5, -5);
let start = 0, dur = 1;
const ease = (t) => t * t * (3 - 2 * t);
function draw(t) {
  camera.position.lerpVectors(P0, P1, ease(t)); camera.lookAt(T); camera.updateMatrixWorld();
  sampleTint(); glow.color.copy(tint); glow2.color.copy(tint);
  comp.render();
}
// frame-by-frame mode: the recorder calls __renderAt(seconds) for each output frame
window.__renderAt = (sec) => new Promise((res) => {
  const go = () => { vtex.needsUpdate = true; draw(Math.min(1, sec / dur)); requestAnimationFrame(() => res()); };
  if (Math.abs(video.currentTime - sec) < 1e-4) return go();
  video.addEventListener('seeked', () => requestAnimationFrame(() => go()), { once: true });
  video.currentTime = sec;
});
await new Promise((r) => video.addEventListener('canplaythrough', r, { once: true }));
await document.fonts.ready;
// shrink the hook until it only breaks where the <br> tags are, so it never runs into the screen
{ const h = document.getElementById('hook'); const lines = h.querySelectorAll('br').length + 1; let px = 68;
  await document.fonts.load('italic 900 68px Archivo'); h.style.fontSize = px + 'px';
  while (px > 44 && h.scrollHeight > lines * px * 1.08 + 6) h.style.fontSize = --px + 'px'; }
renderer.compile(scene, camera);
dur = video.duration;
document.getElementById('fade').style.transition = 'none';
document.getElementById('fade').style.opacity = 0;
window.__dur = dur;
await window.__renderAt(0);
window.__ready = true;
