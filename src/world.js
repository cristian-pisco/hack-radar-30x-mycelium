import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { DEALS, paintCard } from "./paint.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

function canvasTexture(size, draw, repeat) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  return t;
}

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function noiseFill(g, size, base, spread, grain, seed) {
  const r = seeded(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < grain; i++) {
    const v = Math.floor(128 + (r() - 0.5) * spread);
    g.fillStyle = `rgba(${v},${v},${v},${0.08 + r() * 0.14})`;
    const w = 1 + r() * 3;
    g.fillRect(r() * size, r() * size, w, w);
  }
}

export function concreteMaps() {
  const color = canvasTexture(1024, (g, s) => {
    noiseFill(g, s, "#6d6a63", 120, 60000, 11);
    const r = seeded(5);
    for (let i = 0; i < 14; i++) {
      g.strokeStyle = `rgba(30,28,24,${0.05 + r() * 0.08})`;
      g.lineWidth = 1 + r() * 2;
      g.beginPath();
      let x = r() * s, y = r() * s;
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (r() - 0.5) * 140;
        y += (r() - 0.5) * 140;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }, [10, 10]);
  color.colorSpace = THREE.SRGBColorSpace;
  const rough = canvasTexture(512, (g, s) => noiseFill(g, s, "#9a9a9a", 140, 40000, 21), [10, 10]);
  const bump = canvasTexture(512, (g, s) => noiseFill(g, s, "#808080", 200, 50000, 31), [10, 10]);
  return { color, rough, bump };
}

function plaster() {
  const color = canvasTexture(1024, (g, s) => {
    noiseFill(g, s, "#4a4640", 70, 50000, 41);
    const r = seeded(8);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(20,18,14,${0.02 + r() * 0.04})`;
      g.beginPath();
      g.ellipse(r() * s, r() * s, 40 + r() * 160, 20 + r() * 80, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }, [4, 1.2]);
  color.colorSpace = THREE.SRGBColorSpace;
  return color;
}

function miniInbox() {
  const t = canvasTexture(512, (g, s) => {
    g.fillStyle = "#0e0d0a";
    g.fillRect(0, 0, s, s);
    g.fillStyle = "#1c1b16";
    g.fillRect(0, 0, 90, s);
    const r = seeded(31);
    for (let i = 0; i < 9; i++) {
      const y = 40 + i * 50;
      g.fillStyle = i === 2 ? "#5eead4" : "#3a382f";
      g.fillRect(120, y, 40 + r() * 80, 10);
      g.fillStyle = "#2a2820";
      g.fillRect(120, y + 18, 200 + r() * 160, 8);
    }
  });
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(1, 1);
  return t;
}

function woodTexture() {
  const t = canvasTexture(256, (g, s) => {
    g.fillStyle = "#a07a4b";
    g.fillRect(0, 0, s, s);
    const r = seeded(77);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(${60 + r() * 40},${40 + r() * 30},20,${0.12 + r() * 0.2})`;
      g.lineWidth = 1 + r() * 2;
      const y = r() * s;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(s * 0.3, y + (r() - 0.5) * 8, s * 0.7, y + (r() - 0.5) * 8, s, y + (r() - 0.5) * 6);
      g.stroke();
    }
  });
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}


let _glow;
function glowTex() {
  if (_glow) return _glow;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.3, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c);
  return _glow;
}

export function buildWorld(scene) {
  const world = { dust: null, statusLight: null, mushrooms: [] };

  const { color, rough, bump } = concreteMaps();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshPhysicalMaterial({ map: color, color: 0x4a4740, roughnessMap: rough, bumpMap: bump, bumpScale: 0.35, roughness: 0.5, metalness: 0.0 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const mirrorShader = {
    name: "FloorMirror",
    uniforms: THREE.UniformsUtils.clone(Reflector.ReflectorShader.uniforms),
    vertexShader: Reflector.ReflectorShader.vertexShader,
    fragmentShader: `
      uniform vec3 color;
      uniform sampler2D tDiffuse;
      varying vec4 vUv;
      #include <logdepthbuf_pars_fragment>
      void main() {
        #include <logdepthbuf_fragment>
        vec4 base = texture2DProj( tDiffuse, vUv );
        gl_FragColor = vec4( base.rgb * 0.62, 0.55 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const mirror = new Reflector(new THREE.PlaneGeometry(44, 40), { clipBias: 0.003, textureWidth: 1024, textureHeight: 1024, shader: mirrorShader });
  mirror.material.transparent = true;
  mirror.material.depthWrite = false;
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, 0.004, -2);
  scene.add(mirror);
  world.mirror = mirror;

  const rugTex = canvasTexture(512, (g, s) => {
    noiseFill(g, s, "#2d3a30", 60, 40000, 5);
    g.strokeStyle = "rgba(168,181,154,0.35)";
    g.lineWidth = 6;
    g.strokeRect(24, 24, s - 48, s - 48);
  });
  rugTex.colorSpace = THREE.SRGBColorSpace;
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 4.6), new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2;
  rug.rotation.z = 0.5;
  rug.position.set(7.4, 0.006, 3.4);
  rug.receiveShadow = true;
  scene.add(rug);

  const wallMat = new THREE.MeshStandardMaterial({ map: plaster(), roughness: 0.9, metalness: 0 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(44, 11), wallMat);
  back.position.set(0, 5.5, -13);
  back.receiveShadow = true;
  scene.add(back);
  const left = back.clone();
  left.rotation.y = Math.PI / 2;
  left.position.set(-14, 5.5, 0);
  scene.add(left);
  const right = back.clone();
  right.rotation.y = -Math.PI / 2;
  right.position.set(14, 5.5, 0);
  scene.add(right);

  const slatMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.6 });
  for (let i = 0; i < 46; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.12), slatMat);
    slat.position.set(-11.5 + i * 0.5, 0.55, -12.9);
    slat.castShadow = true;
    scene.add(slat);
  }

  const steel = new THREE.MeshStandardMaterial({ color: 0x23272a, roughness: 0.45, metalness: 0.85 });
  for (let i = -3; i <= 3; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(28, 0.28, 0.22), steel);
    beam.position.set(0, 9.2, i * 4 - 2);
    beam.castShadow = true;
    scene.add(beam);
  }
  [-12, -6, 0, 6, 12].forEach((x) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.4, 0.4), steel);
    col.position.set(x, 4.7, -13.3);
    col.castShadow = true;
    scene.add(col);
  });

  const deskMat = new THREE.MeshPhysicalMaterial({ color: 0x7d6246, roughness: 0.5, clearcoat: 0.35 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.35, metalness: 0.9 });
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x1f2a24, roughness: 0.8 });
  const mugMat = new THREE.MeshPhysicalMaterial({ color: 0xf1ede4, roughness: 0.25, clearcoat: 0.8 });
  const inboxTex = miniInbox();

  function makeDesk(screenTexture, withDetails) {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.06, 0.95, 4, 0.02), deskMat);
    top.position.y = 0.76;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);
    [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.76, 0.05), legMat);
      leg.position.set(lx, 0.38, lz);
      leg.castShadow = true;
      g.add(leg);
    });
    const monitor = new THREE.Group();
    const bezel = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.7, 0.04, 3, 0.012), new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.3, metalness: 0.8 }));
    monitor.add(bezel);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.66), new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }));
    face.position.z = 0.022;
    monitor.add(face);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 16), legMat);
    stand.position.set(0, -0.45, -0.02);
    monitor.add(stand);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.015, 32), legMat);
    base.position.set(0, -0.6, -0.02);
    monitor.add(base);
    monitor.position.set(0, 1.45, -0.15);
    g.add(monitor);
    const kb = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.015, 0.14, 3, 0.006), new THREE.MeshStandardMaterial({ color: 0x25282a, roughness: 0.5 }));
    kb.position.set(0, 0.8, 0.22);
    g.add(kb);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 24), mugMat);
    mug.position.set(0.7, 0.835, 0.15);
    mug.castShadow = true;
    g.add(mug);
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.08, 0.52, 4, 0.03), chairMat);
    seat.position.y = 0.48;
    seat.castShadow = true;
    chair.add(seat);
    const backrest = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.6, 0.07, 4, 0.03), chairMat);
    backrest.position.set(0, 0.88, 0.24);
    backrest.castShadow = true;
    chair.add(backrest);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 12), legMat);
    post.position.y = 0.25;
    chair.add(post);
    chair.position.set(0, 0, 1.0);
    g.add(chair);
    if (withDetails) {
      const notebook = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.02, 0.2, 2, 0.004), new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.7 }));
      notebook.position.set(-0.7, 0.81, 0.2);
      notebook.rotation.y = 0.3;
      g.add(notebook);
      const phone = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.01, 0.15, 2, 0.004), new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.2, metalness: 0.7 }));
      phone.position.set(-0.3, 0.8, 0.28);
      phone.rotation.y = -0.4;
      g.add(phone);
    }
    return g;
  }

  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 1280;
  screenCanvas.height = 800;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  world.screen = { canvas: screenCanvas, texture: screenTex };
  const hubDesk = makeDesk(screenTex, true);
  hubDesk.position.set(7.4, 0, 3.2);
  hubDesk.rotation.y = -0.5;
  const glow = new THREE.PointLight(0x9fe6d8, 0.35, 3, 2);
  glow.position.set(0, 1.45, 0.4);
  hubDesk.add(glow);
  world.screenGlow = glow;
  scene.add(hubDesk);
  world.desk = hubDesk;

  [[-9.4, -5.2, 0.12], [-6.2, -5.6, -0.08], [-3.0, -5.2, 0.1], [0.2, -5.6, -0.12], [-8.0, -8.4, 0.05], [-4.6, -8.6, -0.06]].forEach(([x, z, ry]) => {
    const d = makeDesk(inboxTex, false);
    d.position.set(x, 0, z);
    d.rotation.y = ry;
    scene.add(d);
  });

  const plant = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 24), new THREE.MeshStandardMaterial({ color: 0xb06a45, roughness: 0.8 }));
  pot.position.y = 0.15;
  pot.castShadow = true;
  plant.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f7a4a, roughness: 0.55, side: THREE.DoubleSide });
  const r = seeded(3);
  for (let i = 0; i < 18; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), leafMat);
    leaf.scale.set(0.28, 1, 0.1);
    const a = r() * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.12, 0.55 + r() * 0.35, Math.sin(a) * 0.12);
    leaf.rotation.set((r() - 0.5) * 0.9, a, (r() - 0.5) * 0.7);
    leaf.castShadow = true;
    plant.add(leaf);
  }
  plant.position.set(9.0, 0, 2.2);
  scene.add(plant);
  const plant2 = plant.clone();
  plant2.scale.setScalar(1.6);
  plant2.position.set(-12.2, 0, -10.8);
  scene.add(plant2);

  const booth = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbfd6d0, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const bw = 4.4, bd = 3.4, bh = 2.8;
  [[0, bd / 2, bw, 0], [0, -bd / 2, bw, 0], [-bw / 2, 0, bd, Math.PI / 2], [bw / 2, 0, bd, Math.PI / 2]].forEach(([px, pz, w, ry]) => {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, bh), glassMat);
    pane.position.set(px, bh / 2, pz);
    pane.rotation.y = ry;
    booth.add(pane);
  });
  [[-bw / 2, -bd / 2], [bw / 2, -bd / 2], [-bw / 2, bd / 2], [bw / 2, bd / 2]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, bh, 0.07), steel);
    post.position.set(px, bh / 2, pz);
    post.castShadow = true;
    booth.add(post);
  });
  const roofFrame = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.08, 0.07, bd + 0.08), steel);
  roofFrame.position.y = bh;
  booth.add(roofFrame);
  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 40), new THREE.MeshPhysicalMaterial({ color: 0xece7da, roughness: 0.3, clearcoat: 0.5 }));
  table.position.y = 0.74;
  table.castShadow = true;
  table.receiveShadow = true;
  booth.add(table);
  const tpost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.72, 20), legMat);
  tpost.position.y = 0.37;
  booth.add(tpost);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const c = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.08, 0.5, 4, 0.03), chairMat);
    c.position.set(Math.cos(a) * 1.25, 0.48, Math.sin(a) * 1.25);
    c.rotation.y = -a + Math.PI / 2;
    c.castShadow = true;
    booth.add(c);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.46, 10), legMat);
    leg.position.set(c.position.x, 0.23, c.position.z);
    booth.add(leg);
  }
  const lap = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.02, 0.25, 2, 0.006), new THREE.MeshStandardMaterial({ color: 0xb9bcc0, metalness: 0.9, roughness: 0.3 }));
  lap.position.set(0.1, 0.78, 0.2);
  lap.rotation.y = 0.4;
  booth.add(lap);
  const pend = new THREE.PointLight(0xffe2b5, 6, 5, 2);
  pend.position.set(0, 2.5, 0);
  booth.add(pend);
  const status = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 20), new THREE.MeshStandardMaterial({ color: 0xe6a23a, emissive: 0xe6a23a, emissiveIntensity: 2.2 }));
  status.position.set(-bw / 2 + 0.1, bh + 0.25, bd / 2 - 0.1);
  booth.add(status);
  world.statusLight = status;
  booth.position.set(-6.5, 0, 6.5);
  booth.rotation.y = 0.25;
  scene.add(booth);

  const boardGroup = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 0.08), new THREE.MeshStandardMaterial({ color: 0xece7da, roughness: 0.6 }));
  board.position.set(0, 2.1, 0);
  board.castShadow = true;
  board.receiveShadow = true;
  boardGroup.add(board);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(5.34, 2.74, 0.06), new THREE.MeshStandardMaterial({ color: 0x23272a, metalness: 0.8, roughness: 0.4 }));
  frame.position.set(0, 2.1, -0.03);
  boardGroup.add(frame);
  const boardCanvas = document.createElement("canvas");
  boardCanvas.width = 1560;
  boardCanvas.height = 780;
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  boardTex.anisotropy = 8;
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.7, color: 0xc9c5b8 }));
  surface.position.set(0, 2.1, 0.042);
  boardGroup.add(surface);
  [-0.5, 1.8].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.5), steel);
    leg.position.set(lx, 0.5, -0.1);
    boardGroup.add(leg);
  });
  boardGroup.position.set(11.5, 0, -5.5);
  boardGroup.rotation.y = -0.62;
  scene.add(boardGroup);
  world.board = { group: boardGroup, canvas: boardCanvas, texture: boardTex };

  const pipeGroup = new THREE.Group();
  const pw = 14, ph = 5;
  const pframe = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.3, ph + 0.3, 0.1), new THREE.MeshStandardMaterial({ color: 0x15140f, metalness: 0.7, roughness: 0.4 }));
  pframe.position.set(0, 3.7, -0.06);
  pipeGroup.add(pframe);
  const pipeCanvas = document.createElement("canvas");
  pipeCanvas.width = 2240;
  pipeCanvas.height = 800;
  const pipeTex = new THREE.CanvasTexture(pipeCanvas);
  pipeTex.colorSpace = THREE.SRGBColorSpace;
  pipeTex.anisotropy = 8;
  const psurf = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: pipeTex, toneMapped: false }));
  psurf.position.set(0, 3.7, 0);
  pipeGroup.add(psurf);
  pipeGroup.position.set(0, 0, -12.75);
  scene.add(pipeGroup);
  world.pipeline = { group: pipeGroup, canvas: pipeCanvas, texture: pipeTex, cards: new Map() };
  const cardGeo = new RoundedBoxGeometry(2.4, 0.81, 0.08, 3, 0.04);
  DEALS.forEach((d, i) => {
    const cv = document.createElement("canvas");
    cv.width = 640;
    cv.height = 216;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.1 });
    const mesh = new THREE.Mesh(cardGeo, mat);
    const rowIndex = DEALS.filter((x, k) => x.col === d.col && k < i).length;
    const x = (252.4 + d.col * 428.8) / 160 - 7;
    const y = 4.57 - rowIndex * 0.94;
    mesh.position.set(x, y, 0.1);
    mesh.castShadow = true;
    pipeGroup.add(mesh);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xe6d18a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(3.6, 1.8, 1);
    halo.position.set(x, y, 0.04);
    pipeGroup.add(halo);
    world.pipeline.cards.set(d.id, { deal: d, mesh, canvas: cv, texture: tex, halo, baseZ: 0.1, z: 0.1, targetZ: 0.1, hot: false, sent: false, seed: i * 1.7 });
    paintCard(cv, d, {});
    tex.needsUpdate = true;
  });
  world.pipeline.setState = (state) => {
    const hl = state.highlight || [];
    const sent = state.sent || [];
    world.pipeline.cards.forEach((c, id) => {
      const hot = hl.includes(id);
      const done = sent.includes(id);
      c.hot = hot;
      c.targetZ = hot ? 0.75 : done ? 0.35 : 0.1;
      paintCard(c.canvas, c.deal, { hot, sent: done });
      c.texture.needsUpdate = true;
    });
  };
  world.pipeline.update = (dt, t) => {
    world.pipeline.cards.forEach((c) => {
      c.z += (c.targetZ - c.z) * Math.min(1, dt * 4);
      c.mesh.position.z = c.z + Math.sin(t * 0.8 + c.seed) * 0.012;
      c.mesh.material.emissiveIntensity = c.hot ? 0.95 + Math.sin(t * 3) * 0.15 : 0.5;
      c.halo.material.opacity += ((c.hot ? 0.5 + Math.sin(t * 3) * 0.12 : 0) - c.halo.material.opacity) * Math.min(1, dt * 5);
      c.halo.position.z = c.z - 0.06;
    });
  };



  const capProfile = [];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    capProfile.push(new THREE.Vector2(Math.cos(a) * 0.5, Math.sin(a) * 0.34));
  }
  const capGeo = new THREE.LatheGeometry(capProfile, 20);
  const stemGeo = new THREE.LatheGeometry([new THREE.Vector2(0.0, 0), new THREE.Vector2(0.17, 0), new THREE.Vector2(0.12, 0.2), new THREE.Vector2(0.1, 0.42), new THREE.Vector2(0.0, 0.44)], 14);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xe8e0cc, roughness: 0.75 });
  const spotGeo = new THREE.SphereGeometry(0.035, 8, 8);
  function mushroom(x, z, s, hex, rotY) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.castShadow = true;
    g.add(stem);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x1d2a22, emissive: hex, emissiveIntensity: 0.55, roughness: 0.45 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 0.4;
    cap.castShadow = true;
    g.add(cap);
    const spotMat = new THREE.MeshBasicMaterial({ color: hex, toneMapped: false });
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      const rr = 0.12 + (i % 3) * 0.1;
      const sp = new THREE.Mesh(spotGeo, spotMat);
      sp.position.set(Math.cos(a) * rr, 0.4 + Math.sqrt(Math.max(0, 0.34 * 0.34 * (1 - (rr / 0.5) * (rr / 0.5)))) + 0.005, Math.sin(a) * rr);
      g.add(sp);
    }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: hex, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(1.5);
    halo.position.y = 0.45;
    g.add(halo);
    g.scale.setScalar(s);
    g.position.set(x, 0, z);
    g.rotation.y = rotY || 0;
    scene.add(g);
    world.mushrooms.push({ g, halo, cap: capMat, s, phase: x * 1.3 + z });
  }
  const TEAL = 0x5eead4;
  const GOLD = 0xe6d18a;
  [[8.6, 1.4, 1.1, TEAL], [8.9, 1.7, 0.7, TEAL], [5.8, 5.6, 0.9, GOLD], [6.2, 5.9, 0.6, TEAL], [10.8, 4.4, 1.2, TEAL], [10.4, 4.8, 0.7, GOLD], [-1.2, 3.0, 1.0, TEAL], [-1.6, 3.2, 0.6, TEAL], [-10.8, 2.0, 1.3, TEAL], [-11.2, 2.5, 0.8, GOLD], [-3.2, -2.6, 0.9, TEAL], [3.6, -2.8, 1.0, GOLD], [3.9, -3.1, 0.6, TEAL], [-11.6, -6.5, 1.1, TEAL], [12.0, -9.0, 1.3, TEAL], [11.5, -9.4, 0.8, GOLD], [-2.4, 9.0, 1.0, TEAL], [1.6, 10.2, 0.8, GOLD]].forEach(([x, z, s, c], i) => mushroom(x, z, s, c, i));

  const count = 520;
  const dustGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const rr = seeded(99);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rr() - 0.5) * 24;
    pos[i * 3 + 1] = rr() * 8;
    pos[i * 3 + 2] = (rr() - 0.5) * 22;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const cols = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const warm = rr() > 0.6;
    cols[i * 3] = warm ? 1 : 0.37;
    cols[i * 3 + 1] = warm ? 0.85 : 0.92;
    cols[i * 3 + 2] = warm ? 0.55 : 0.83;
  }
  dustGeo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: glowTex(), vertexColors: true, size: 0.16, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);
  world.dust = dust;

  const shaftMat = new THREE.MeshBasicMaterial({ color: 0xffe9c2, transparent: true, opacity: 0.018, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  [[-4, -1], [3, 1], [9, -3]].forEach(([sx, sz]) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.2, 10, 24, 1, true), shaftMat);
    shaft.position.set(sx, 4.4, sz);
    shaft.rotation.z = 0.18;
    scene.add(shaft);
  });

  return world;
}
