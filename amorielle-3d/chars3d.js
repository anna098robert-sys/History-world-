// Stylized 3D characters for AMORIELLE (Three.js). Built from smooth primitives + painted face decals.
import * as THREE from 'three';

const std = (color, rough = 0.55, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: 0 }, extra));
function shadowAll(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

// ---------- painted decals (eyes, mouth, brows) ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function eyeTex(iris, irisL, girl, mode = 'open') {
  return canvasTex(256, 320, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    if (mode === 'happy') { g.lineWidth = 26; g.lineCap = 'round'; g.strokeStyle = '#1d1420'; g.beginPath(); g.moveTo(40, 200); g.quadraticCurveTo(128, 90, 216, 200); g.stroke(); return; }
    if (mode === 'closed') { g.lineWidth = 22; g.lineCap = 'round'; g.strokeStyle = '#1d1420'; g.beginPath(); g.moveTo(40, 180); g.quadraticCurveTo(128, 230, 216, 180); g.stroke(); return; }
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(128, 165, 100, 135, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.clip();
    const gr = g.createLinearGradient(0, 60, 0, 290); gr.addColorStop(0, '#1d1420'); gr.addColorStop(0.35, iris); gr.addColorStop(1, irisL);
    g.fillStyle = gr; g.beginPath(); g.ellipse(128, 180, mode === 'surprised' ? 55 : 82, mode === 'surprised' ? 70 : 112, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#140c16'; g.beginPath(); g.ellipse(128, 188, 34, 48, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(92, 128, 30, 24, -0.4, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(160, 228, 12, 0, Math.PI * 2); g.fill();
    g.restore();
    g.lineWidth = girl ? 22 : 18; g.strokeStyle = '#1d1420'; g.lineCap = 'round';
    g.beginPath(); g.ellipse(128, 165, 104, 139, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    if (girl) { g.lineWidth = 12; g.beginPath(); g.moveTo(222, 110); g.quadraticCurveTo(244, 90, 250, 66); g.stroke(); g.beginPath(); g.moveTo(206, 72); g.quadraticCurveTo(222, 46, 236, 34); g.stroke(); }
  });
}
function mouthTex(kind) {
  return canvasTex(256, 160, (g, w, h) => {
    g.lineWidth = 14; g.lineCap = 'round'; g.strokeStyle = '#3a1a22';
    if (kind === 'smile') { g.beginPath(); g.moveTo(80, 60); g.quadraticCurveTo(128, 110, 176, 60); g.stroke(); }
    else if (kind === 'open' || kind === 'talk') { g.fillStyle = '#a8323e'; g.beginPath(); g.moveTo(70, 50); g.quadraticCurveTo(128, 60, 186, 50); g.quadraticCurveTo(170, 140, 128, 140); g.quadraticCurveTo(86, 140, 70, 50); g.fill(); g.stroke(); g.fillStyle = '#ff8a96'; g.beginPath(); g.ellipse(128, 125, 40, 18, 0, 0, Math.PI * 2); g.fill(); }
    else if (kind === 'o') { g.fillStyle = '#a8323e'; g.beginPath(); g.ellipse(128, 80, 30, 40, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  });
}
function blushTex() { return canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,100,130,0.7)'); r.addColorStop(1, 'rgba(255,100,130,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }); }

// a decal plane that hugs the face sphere
function decal(tex, w, h, x, y, headR) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  const z = Math.sqrt(Math.max(0.01, headR * headR - x * x - y * y)) + 0.005;
  m.position.set(x, y, z); m.lookAt(x * 2, y * 2, z * 2 + 0.0001 + headR); m.renderOrder = 2;
  return m;
}

// ---------- character builder ----------
export function makeKid(who) {
  const girl = who === 'emma';
  const C = girl
    ? { skin: 0xfbd9c4, hair: 0xa8432a, hairD: 0x7a2a1a, hood: 0xf48fbd, hoodD: 0xd96a9e, leg: 0xfbd9c4, shoe: 0xff7fb0, iris: '#c8407e', irisL: '#ffa6cf' }
    : { skin: 0xf8cfae, hair: 0xee6a2c, hairD: 0xb9441a, hood: 0x2f4fc4, hoodD: 0x20389a, leg: 0x1f2d55, shoe: 0x2b55d0, iris: '#6a3a18', irisL: '#e09a44' };
  const root = new THREE.Group(); root.name = who;
  const skin = std(C.skin, 0.65), hairM = std(C.hair, 0.42), hood = std(C.hood, 0.8), hoodD = std(C.hoodD, 0.85);

  // legs + shoes
  const legs = [];
  [-1, 1].forEach(sd => {
    const leg = new THREE.Group(); leg.position.set(sd * 0.17, 1.0, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(girl ? 0.085 : 0.12, 0.62, 6, 14), std(C.leg, 0.8)); thigh.position.y = -0.42; leg.add(thigh);
    if (girl) { const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.22, 16), std(0xffffff, 0.8)); sock.position.y = -0.7; leg.add(sock); }
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.18, 6, 14), std(C.shoe, 0.5)); shoe.rotation.x = Math.PI / 2; shoe.position.set(0, -0.86, 0.07); leg.add(shoe);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.42), std(0xffffff, 0.6)); sole.position.set(0, -0.95, 0.07); leg.add(sole);
    root.add(leg); legs.push(leg);
  });
  if (girl) { const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.46, 0.34, 24, 1, true), std(0x22222c, 0.75, { side: THREE.DoubleSide })); skirt.position.y = 1.02; root.add(skirt); }
  // torso: oversized hoodie
  const torso = new THREE.Group(); torso.position.y = 1.15; root.add(torso);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.42, 8, 24), hood); body.scale.set(1.05, 1, 0.82); body.position.y = 0.32; torso.add(body);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.06, 10, 28), hoodD); band.rotation.x = Math.PI / 2; band.scale.set(1.05, 0.82, 1); band.position.y = -0.02; torso.add(band);
  const hoodRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.1, 12, 28), hoodD); hoodRing.rotation.x = Math.PI / 2 - 0.25; hoodRing.position.set(0, 0.78, -0.04); torso.add(hoodRing);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.02), hoodD); pocket.position.set(0, 0.18, 0.3); torso.add(pocket);
  [-1, 1].forEach(sd => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), std(0xffffff)); s.position.set(sd * 0.07, 0.64, 0.3); torso.add(s); });
  // arms (shoulder pivots)
  const arms = [];
  [-1, 1].forEach(sd => {
    const sh = new THREE.Group(); sh.position.set(sd * 0.42, 0.66, 0); torso.add(sh);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 14), hood); upper.position.y = -0.24; sh.add(upper);
    const elbow = new THREE.Group(); elbow.position.y = -0.44; sh.add(elbow);
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.26, 6, 14), hood); fore.position.y = -0.18; elbow.add(fore);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.035, 8, 18), hoodD); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.36; elbow.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), skin); hand.scale.set(1, 1.15, 0.85); hand.position.y = -0.45; elbow.add(hand);
    sh.rotation.z = sd * 0.12; arms.push({ sh, elbow });
  });
  // neck + head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.18, 14), skin); neck.position.y = 0.86; torso.add(neck);
  const headPivot = new THREE.Group(); headPivot.position.y = 0.94; torso.add(headPivot);
  const R = 0.5;
  const head = new THREE.Group(); head.position.y = 0.46; headPivot.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 36), skin); skull.scale.set(1, 1.0, 0.96); head.add(skull);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(R * 0.62, 32, 24), skin); chin.position.set(0, -0.2, 0.08); chin.scale.set(1, 0.8, 1); head.add(chin);
  [-1, 1].forEach(sd => { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), skin); ear.scale.set(0.5, 1, 0.8); ear.position.set(sd * 0.49, -0.02, 0); head.add(ear); });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), skin); nose.position.set(0, -0.08, R * 0.98); head.add(nose);
  // face decals
  const face = new THREE.Group(); head.add(face);
  const eyes = {};
  ['open', 'happy', 'closed', 'surprised'].forEach(k => eyes[k] = eyeTex(C.iris, C.irisL, girl, k));
  const eyeL = decal(eyes.open, 0.2, 0.25, -0.17, 0.0, R), eyeR = decal(eyes.open, 0.2, 0.25, 0.17, 0.0, R); eyeR.scale.x = -1;
  face.add(eyeL, eyeR);
  const mouths = { smile: mouthTex('smile'), talk: mouthTex('talk'), o: mouthTex('o') };
  const mouth = decal(mouths.smile, 0.16, 0.1, 0, -0.22, R * 1.02); face.add(mouth);
  const blushT = blushTex();
  const blushes = [-1, 1].map(sd => { const b = decal(blushT, 0.16, 0.1, sd * 0.25, -0.13, R); face.add(b); return b; });
  const brows = [-1, 1].map(sd => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.1, 4, 8), std(C.hairD)); b.rotation.z = Math.PI / 2 + sd * 0.12; b.position.set(sd * 0.17, 0.17, 0.47); face.add(b); return b; });
  // hair
  const hair = new THREE.Group(); head.add(hair);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 40, 30, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM); cap.rotation.x = -0.32; cap.position.set(0, 0.02, -0.02); hair.add(cap);
  if (!girl) {
    const spikes = [[0, 0.62, -0.05, 0.0, 0.0, 0.22], [-0.3, 0.52, -0.1, 0.3, 0.5, 0.2], [0.3, 0.52, -0.1, -0.3, -0.5, 0.2], [-0.45, 0.25, -0.15, 0.2, 1.1, 0.18], [0.45, 0.25, -0.15, -0.2, -1.1, 0.18],
      [0, 0.45, -0.38, -0.9, 0, 0.2], [-0.25, 0.35, -0.38, -0.7, 0.6, 0.18], [0.25, 0.35, -0.38, -0.7, -0.6, 0.18], [0.15, 0.62, 0.15, 0.4, -0.3, 0.17], [-0.15, 0.62, 0.15, 0.4, 0.3, 0.17]];
    spikes.forEach(([x, y, z, rx, rz, s]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(s * 0.6, s * 2.0, 10), hairM); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); hair.add(c); });
    // bangs falling over the forehead
    [-0.3, -0.15, 0, 0.15, 0.3].forEach((x, i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 10), hairM); c.position.set(x, 0.3, 0.38); c.rotation.set(Math.PI - 0.5, 0, -x * 0.9 + (i % 2 ? 0.15 : -0.1)); hair.add(c); });
  } else {
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 0.9, 10, 24), hairM); back.scale.set(1.0, 1, 0.45); back.position.set(0, -0.45, -0.22); hair.add(back);
    [-1, 1].forEach(sd => { const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.62, 8, 16), hairM); lock.position.set(sd * 0.44, -0.38, 0.12); lock.rotation.z = sd * 0.06; hair.add(lock); });
    // swept bangs
    [[-0.3, 0.28, 0.36, 0.5], [-0.12, 0.3, 0.42, 0.3], [0.08, 0.3, 0.42, 0.1], [0.27, 0.28, 0.37, -0.25]].forEach(([x, y, z, rz]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), hairM); b.scale.set(0.8, 1.4, 0.45); b.position.set(x, y, z); b.rotation.z = rz; hair.add(b); });
    // big pink bow
    const bow = new THREE.Group(); bow.position.set(0.24, 0.5, 0.05); bow.rotation.set(0.1, 0, -0.35); hair.add(bow);
    const bowM = std(0xff7fb0, 0.35);
    [-1, 1].forEach(sd => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), bowM); l.scale.set(1.2, 0.75, 0.45); l.position.x = sd * 0.17; l.rotation.z = sd * 0.25; bow.add(l); });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), std(0xff4f97, 0.35)); bow.add(knot);
  }
  shadowAll(root);
  face.traverse(m => { if (m.isMesh) { m.castShadow = false; } });

  // ---------- animation API ----------
  const api = {
    root, head, headPivot, torso, arms, legs, eyeL, eyeR, mouth, blushes, brows,
    setExpr(expr = 'normal', talking = false, t = 0, blush = 0) {
      const e = expr === 'happy' || expr === 'laugh' ? 'happy' : expr === 'closed' ? 'closed' : (expr === 'surprised' || expr === 'shocked') ? 'surprised' : 'open';
      const bt = t % 3.7; const blink = bt < 0.12;
      eyeL.material.map = eyeR.material.map = blink && e === 'open' ? eyes.closed : eyes[e];
      mouth.material.map = talking ? (Math.sin(t * 17) > 0 ? mouths.talk : mouths.o) : (expr === 'surprised' || expr === 'shocked' ? mouths.o : (expr === 'happy' ? mouths.talk : mouths.smile));
      blushes.forEach(b => b.material.opacity = Math.max(blush, girl ? 0.5 : 0.35));
      const by = expr === 'surprised' || expr === 'shocked' ? 0.21 : expr === 'sad' ? 0.15 : 0.17;
      brows.forEach((b, i) => { b.position.y = by; b.rotation.z = Math.PI / 2 + (i ? -1 : 1) * (expr === 'angry' ? -0.35 : expr === 'sad' ? 0.35 : 0.12); });
    },
    walk(t, amp = 0.5) {
      legs.forEach((l, i) => l.rotation.x = Math.sin(t * 7 + i * Math.PI) * amp);
      arms.forEach((a, i) => { a.sh.rotation.x = -Math.sin(t * 7 + i * Math.PI) * amp * 0.8; });
      root.position.y = Math.abs(Math.sin(t * 7)) * 0.03;
    }
  };
  return api;
}
