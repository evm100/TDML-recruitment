// Hero: 6010-style bare stator with outward T-shaped teeth (18 slots),
// standing on edge and tumbling around a vertical axis.
// Dark gray silicon-steel look, dramatic single-source lighting.
// Procedurally generated — no external models.

import * as THREE from 'https://unpkg.com/three@0.162.0/build/three.module.js';

const canvas = document.getElementById('hero-canvas');
if (!canvas) {
  console.warn('[TDML hero] #hero-canvas not found; skipping scene setup.');
} else {
  initHero(canvas);
}

function initHero(canvas) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(2.4, 1.6, 7.2);
  camera.lookAt(0, 0, 0);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
  } catch (e) {
    document.querySelector('.hero')?.classList.add('hero--no-webgl');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // ----- Lighting: dramatic, rim-heavy -------------------------------------

  // Very dim cool ambient so unlit faces nearly drop to black.
  scene.add(new THREE.AmbientLight(0x0a1018, 0.22));

  // Key: electric blue, strong, high and to camera-right.
  const key = new THREE.DirectionalLight(0x0088ff, 1.6);
  key.position.set(6, 8, 6);
  scene.add(key);

  // Fill: cool, very low, opposite side — just enough to see shape.
  const fill = new THREE.DirectionalLight(0x2a4060, 0.35);
  fill.position.set(-7, 1, 5);
  scene.add(fill);

  // Rim: electric blue from behind-below — carves a glowing silhouette.
  const rim = new THREE.DirectionalLight(0x2060ff, 1.7);
  rim.position.set(-5, -2, -8);
  scene.add(rim);

  // Tight blue accent for specular hot spot.
  const accent = new THREE.PointLight(0x4488ff, 1.3, 22, 2);
  accent.position.set(4, 3, 1);
  scene.add(accent);

  // Expose lights for the color-cycle testing tool.
  window.__heroLights = { rim, point: accent };

  // ----- Stator: outward poles, T-teeth, 18 slots --------------------------
  // 1 scene unit = ~10 mm. Outer tip ~3.0 = 60 mm OD.

  const STATOR = {
    innerR: 1.7,
    backIronR: 2.1,
    shoeBaseR: 2.65,
    toothTipR: 3.0,
    depth: 1.0,
    teeth: 18,
    stemSpanFrac: 0.36,
    shoeSpanFrac: 0.72,
  };

  // spinRig rotates around world Y. Stator's cylinder axis is along local Z
  // (horizontal) — perpendicular to the rotation axis. It tumbles like a
  // coin standing on edge.
  const spinRig = new THREE.Group();
  spinRig.rotation.y = 0.35;
  scene.add(spinRig);

  const stator = buildStatorMesh(STATOR);
  stator.position.z = -STATOR.depth / 2;
  spinRig.add(stator);

  // ----- Resize ------------------------------------------------------------

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', resize);

  // ----- Animation ---------------------------------------------------------

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;

    if (!prefersReducedMotion) {
      spinRig.rotation.y += 0.5 * dt;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ------------------------------------------------------------------------- */
/*  buildStatorMesh                                                           */
/*  Outward-pole stator: smooth inner bore + back iron ring + N T-teeth       */
/*  pointing outward.                                                         */
/* ------------------------------------------------------------------------- */

function buildStatorMesh(opts) {
  const {
    innerR, backIronR, shoeBaseR, toothTipR, depth, teeth,
    stemSpanFrac, shoeSpanFrac,
  } = opts;

  const slotA    = (Math.PI * 2) / teeth;
  const stemSpan = slotA * stemSpanFrac;
  const shoeSpan = slotA * shoeSpanFrac;

  const backArcSegs = 6;
  const shoeArcSegs = 2;
  const tipArcSegs  = 4;

  const outer = new THREE.Shape();
  const startAngle = -slotA / 2;
  outer.moveTo(Math.cos(startAngle) * backIronR, Math.sin(startAngle) * backIronR);

  let prev = startAngle;

  for (let i = 0; i < teeth; i++) {
    const center = i * slotA;
    const stemL  = center - stemSpan / 2;
    const stemR  = center + stemSpan / 2;
    const shoeL  = center - shoeSpan / 2;
    const shoeR  = center + shoeSpan / 2;

    // Back iron arc from prev to this tooth's left stem base.
    for (let j = 1; j <= backArcSegs; j++) {
      const a = prev + ((stemL - prev) * j) / backArcSegs;
      outer.lineTo(Math.cos(a) * backIronR, Math.sin(a) * backIronR);
    }

    // Left stem: radial outward, backIronR → shoeBaseR.
    outer.lineTo(Math.cos(stemL) * shoeBaseR, Math.sin(stemL) * shoeBaseR);

    // Left shoe overhang: arc along shoeBaseR, stemL → shoeL.
    for (let j = 1; j <= shoeArcSegs; j++) {
      const a = stemL + ((shoeL - stemL) * j) / shoeArcSegs;
      outer.lineTo(Math.cos(a) * shoeBaseR, Math.sin(a) * shoeBaseR);
    }

    // Left shoe outer edge: radial outward, shoeBaseR → toothTipR.
    outer.lineTo(Math.cos(shoeL) * toothTipR, Math.sin(shoeL) * toothTipR);

    // Tooth tip arc at toothTipR, shoeL → shoeR.
    for (let j = 1; j <= tipArcSegs; j++) {
      const a = shoeL + ((shoeR - shoeL) * j) / tipArcSegs;
      outer.lineTo(Math.cos(a) * toothTipR, Math.sin(a) * toothTipR);
    }

    // Right shoe outer edge: radial inward, toothTipR → shoeBaseR.
    outer.lineTo(Math.cos(shoeR) * shoeBaseR, Math.sin(shoeR) * shoeBaseR);

    // Right shoe overhang: arc along shoeBaseR, shoeR → stemR.
    for (let j = 1; j <= shoeArcSegs; j++) {
      const a = shoeR + ((stemR - shoeR) * j) / shoeArcSegs;
      outer.lineTo(Math.cos(a) * shoeBaseR, Math.sin(a) * shoeBaseR);
    }

    // Right stem: radial inward, shoeBaseR → backIronR.
    outer.lineTo(Math.cos(stemR) * backIronR, Math.sin(stemR) * backIronR);

    prev = stemR;
  }

  // Close the back iron: arc from last stemR back to startAngle + 2π.
  const end = startAngle + Math.PI * 2;
  for (let j = 1; j <= backArcSegs; j++) {
    const a = prev + ((end - prev) * j) / backArcSegs;
    outer.lineTo(Math.cos(a) * backIronR, Math.sin(a) * backIronR);
  }

  // Smooth inner bore as a circular hole.
  const hole = new THREE.Path();
  const innerSegments = 96;
  hole.moveTo(innerR, 0);
  for (let i = 1; i <= innerSegments; i++) {
    const a = (i / innerSegments) * Math.PI * 2;
    hole.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
  }
  outer.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.025,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geom.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0x4a5058,
    metalness: 0.82,
    roughness: 0.42,
  });

  return new THREE.Mesh(geom, mat);
}
