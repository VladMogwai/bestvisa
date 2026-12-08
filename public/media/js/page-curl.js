// The turned-up corner of the page (the desktop home's «Цены»), in WebGL with three.js: a square of paper at the bottom
// right corner, bent the way a real page bends. Everything past the fold line rolls round a cylinder (radius R) and then
// lies flat on the page, face down: the classic page-curl model. The rolled part shows the page's own colour and then
// its back (light paper, lit by the curl's angle); a soft shadow falls on the page in front of the fold; the triangle
// the page uncovers is dark, with «Цены ↗».
// The corner is pulled to a point P: the fold is the perpendicular bisector of the corner K and P. At rest P sits a
// little in from the corner; the mouse near the corner draws it a bit after itself; holding and dragging moves it with
// the pointer; let go and it springs back, unless pulled far (or just pressed), then the page peels off and onOpen runs.
// The canvas takes no pointer events: the page under it stays clickable; the corner's own taps are caught by a hit test.
import * as THREE from './three-0.170.min.js';

export function mountCurl({ host, frontColor, onOpen }) {
  const S = 560; // the canvas, css px, at the screen's bottom right
  const M = 380; // the square of the page that can lift
  const R = 26; // the curl's radius
  const canvas = document.createElement('canvas');
  canvas.className = 'curl';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position: 'fixed', right: '0', bottom: '0', width: `${S}px`, height: `${S}px`, zIndex: '50', pointerEvents: 'none', display: 'none' });
  host.append(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (e) {
    canvas.remove();
    return null; // no WebGL: the flat corner stays
  }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.setSize(S, S, false);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, S, S, 0, 0.1, 2000); // world units are css px, origin at the bottom left
  camera.position.z = 1000;

  const K = new THREE.Vector2(S, 0); // the page's corner
  const uni = {
    uF: { value: new THREE.Vector2(S, 0) },
    uN: { value: new THREE.Vector2(Math.SQRT1_2, -Math.SQRT1_2) },
    uR: { value: R },
    uFront: { value: new THREE.Color('#7b78ff') },
    uShadow: { value: 1 },
  };
  const geo = new THREE.PlaneGeometry(M, M, 90, 90);
  geo.translate(S - M / 2, M / 2, 0);

  const VERT = /* glsl */ `
    uniform vec2 uF; uniform vec2 uN; uniform float uR;
    varying float vS; varying float vTh; varying vec2 vP;
    void main() {
      vec2 p = position.xy;
      float s = dot(p - uF, uN);
      vec3 pos = vec3(p, 0.0);
      float th = 0.0;
      if (s > 0.0) {
        float half_ = 3.14159265 * uR;
        if (s < half_) { th = s / uR; pos.xy = p - uN * s + uN * (uR * sin(th)); pos.z = uR * (1.0 - cos(th)); }
        else { th = 3.14159265; pos.xy = p - uN * s - uN * (s - half_); pos.z = 2.0 * uR; }
      }
      vS = s; vTh = th; vP = p;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }`;
  // the page: past the fold its front (rolling up) then its back (lying over); in front of the fold, only a shadow
  const paper = new THREE.ShaderMaterial({
    uniforms: uni,
    vertexShader: VERT,
    side: THREE.DoubleSide,
    transparent: true,
    fragmentShader: /* glsl */ `
      uniform vec3 uFront; uniform float uR; uniform float uShadow;
      varying float vS; varying float vTh;
      void main() {
        if (vS <= 0.0) {
          // the shadow the lifted paper casts on the page, strongest at the fold
          float a = smoothstep(-34.0, 0.0, vS) * 0.34 * uShadow;
          if (a < 0.004) discard;
          gl_FragColor = vec4(0.0, 0.0, 0.0, a);
          return;
        }
        if (gl_FrontFacing) {
          // the page's own face, darkening as it turns away from the light
          float l = 0.55 + 0.45 * cos(vTh);
          gl_FragColor = vec4(uFront * l, 1.0);
        } else {
          // the back of the paper: brightest on the roll's crest, a touch darker towards the tip
          float crest = 0.82 + 0.18 * sin(min(vTh, 3.14159265));
          float tip = 1.0 - 0.10 * smoothstep(0.0, 260.0, vS);
          vec3 c = mix(vec3(0.80, 0.77, 0.71), vec3(1.0, 0.995, 0.98), crest) * tip;
          gl_FragColor = vec4(c, 1.0);
        }
      }`,
  });
  const page = new THREE.Mesh(geo, paper);
  page.position.z = 1;

  // what the page uncovers: dark, «Цены ↗» near the corner
  const label = document.createElement('canvas');
  label.width = M * 2; label.height = M * 2;
  const lc = label.getContext('2d');
  const font = getComputedStyle(document.body).fontFamily || 'Manrope, system-ui, sans-serif';
  lc.scale(2, 2);
  lc.fillStyle = '#f5f2ea';
  lc.font = `800 17px ${font}`;
  lc.textAlign = 'right';
  lc.textBaseline = 'alphabetic';
  lc.fillText('Цены ↗', M - 12, M - 14);
  const tex = new THREE.CanvasTexture(label);
  tex.colorSpace = THREE.SRGBColorSpace;
  const under = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { ...uni, uTex: { value: tex } },
    vertexShader: /* glsl */ `
      uniform vec2 uF; uniform vec2 uN;
      varying float vS; varying vec2 vUv;
      void main() { vS = dot(position.xy - uF, uN); vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex;
      varying float vS; varying vec2 vUv;
      void main() {
        if (vS <= 0.0) discard;
        vec3 base = mix(vec3(0.07, 0.07, 0.086), vec3(0.15, 0.14, 0.23), clamp(vS / 220.0, 0.0, 1.0));
        vec4 t = texture2D(uTex, vUv);
        gl_FragColor = vec4(mix(base, t.rgb, t.a), 1.0);
      }`,
  }));
  under.position.z = 0;
  scene.add(under, page);

  // ---- the pull point and its motion ----
  const rest = (a) => new THREE.Vector2(S - a, a); // the corner lifted along the diagonal by a
  const P = new THREE.Vector2(S, 0), V = new THREE.Vector2(); // where the corner is, its velocity
  let target = new THREE.Vector2(S, 0);
  let shown = false, hover = null, drag = null, peeling = false, raf = 0, lastT = 0;
  const REST = 170, HOVER = 230;

  const setFold = () => {
    const d = new THREE.Vector2().subVectors(K, P);
    const len = d.length();
    if (len < 1) { canvas.style.display = 'none'; return false; }
    canvas.style.display = 'block';
    uni.uN.value.copy(d.multiplyScalar(1 / len));
    uni.uF.value.copy(new THREE.Vector2().addVectors(K, P).multiplyScalar(0.5));
    uni.uR.value = Math.min(R, len / 5);
    return true;
  };
  const aim = () => {
    if (peeling) return;
    if (!shown) { target = new THREE.Vector2(S, 0); return; }
    if (drag) { target = drag.clone(); return; }
    if (hover) {
      // the corner leans towards the mouse, never further than HOVER*1.6 from the corner
      const t = rest(HOVER), d = new THREE.Vector2().subVectors(hover, t).multiplyScalar(0.25);
      target = t.add(d);
      return;
    }
    target = rest(REST);
  };
  const tick = (now) => {
    const dt = Math.min(0.033, (now - (lastT || now)) / 1000) || 0.016;
    lastT = now;
    aim();
    if (drag || peeling) {
      P.lerp(target, peeling ? 0.16 : 0.45); V.set(0, 0);
    } else {
      // a damped spring: the paper settles with a little give
      const k = 170, c = 17;
      const ax = k * (target.x - P.x) - c * V.x, ay = k * (target.y - P.y) - c * V.y;
      V.x += ax * dt; V.y += ay * dt; P.x += V.x * dt; P.y += V.y * dt;
    }
    if (setFold()) {
      uni.uShadow.value = Math.min(1, K.distanceTo(P) / 60);
      renderer.render(scene, camera);
    }
    const still = !drag && !peeling && P.distanceTo(target) < 0.3 && V.length() < 0.5;
    if (still) { raf = 0; lastT = 0; return; }
    raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

  // ---- the pointer: canvas coordinates (y up), hit test on the lifted paper and what it uncovers ----
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    return new THREE.Vector2(e.clientX - r.left, r.bottom - e.clientY);
  };
  const inSquare = (q) => q.x >= S - M && q.x <= S && q.y >= 0 && q.y <= M;
  const hit = (q) => {
    if (!shown || canvas.style.display === 'none') return false;
    const n = uni.uN.value, F = uni.uF.value, s = (q.x - F.x) * n.x + (q.y - F.y) * n.y;
    if (s > 0) return inSquare(q); // the uncovered triangle
    const back = new THREE.Vector2(q.x - 2 * s * n.x, q.y - 2 * s * n.y); // under the flap lying over the page
    return inSquare(back);
  };
  let downAt = null, swallowClick = false;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && !drag) return;
    const q = toLocal(e);
    if (drag) { drag = q; wake(); return; }
    const near = shown && q.x > S - M * 1.3 && q.y < M * 1.3 && q.x <= S && q.y >= 0;
    hover = near ? q : null;
    wake();
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    const q = toLocal(e);
    if (!hit(q)) return;
    e.preventDefault(); e.stopPropagation();
    swallowClick = true;
    downAt = q.clone(); drag = q; wake();
  }, { capture: true });
  addEventListener('click', (e) => { if (swallowClick) { e.preventDefault(); e.stopPropagation(); swallowClick = false; } }, { capture: true });
  const peel = () => {
    peeling = true;
    target = new THREE.Vector2(-S * 0.6, S * 1.6); // off the page, up and to the left
    wake();
    setTimeout(() => { swallowClick = false; onOpen(); }, 260);
    setTimeout(() => { peeling = false; P.copy(K); V.set(0, 0); wake(); }, 900); // lies down again under the prices screen
  };
  addEventListener('pointerup', (e) => {
    if (!drag) return;
    const q = toLocal(e), moved = downAt ? downAt.distanceTo(q) : 0;
    drag = null; downAt = null;
    setTimeout(() => { swallowClick = false; }, 400); // the click that follows this press, if any, is swallowed; then no more
    if (moved < 6 || K.distanceTo(q) > M * 0.85) peel(); // a press, or pulled far: open
    else wake(); // let go: it springs back
  });
  addEventListener('pointercancel', () => { drag = null; downAt = null; wake(); });

  // the page's colour under the corner, for the rolled-up front of the paper
  const tint = () => { uni.uFront.value.set(frontColor()); };
  setInterval(() => { if (shown) { tint(); if (!raf) { setFold(); renderer.render(scene, camera); } } }, 400);

  return {
    setShown(v) {
      if (v === shown) return;
      shown = v; tint();
      if (!v) hover = null;
      wake();
    },
  };
}
