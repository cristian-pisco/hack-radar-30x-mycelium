import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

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

function corrugated() {
  const color = canvasTexture(512, (g, s) => {
    for (let x = 0; x < s; x += 32) {
      const grad = g.createLinearGradient(x, 0, x + 32, 0);
      grad.addColorStop(0, "#3a3d3a");
      grad.addColorStop(0.5, "#5a5e58");
      grad.addColorStop(1, "#33362f");
      g.fillStyle = grad;
      g.fillRect(x, 0, 32, s);
    }
    const r = seeded(9);
    for (let i = 0; i < 3000; i++) {
      g.fillStyle = `rgba(0,0,0,${r() * 0.07})`;
      g.fillRect(r() * s, r() * s, 1, 2 + r() * 40);
    }
  }, [6, 2]);
  color.colorSpace = THREE.SRGBColorSpace;
  return color;
}

function burlap(label) {
  const t = canvasTexture(512, (g, s) => {
    g.fillStyle = "#b99a6b";
    g.fillRect(0, 0, s, s);
    const r = seeded(label.length * 17);
    for (let y = 0; y < s; y += 3) {
      g.fillStyle = `rgba(80,55,25,${0.1 + r() * 0.15})`;
      g.fillRect(0, y, s, 1);
    }
    for (let x = 0; x < s; x += 3) {
      g.fillStyle = `rgba(255,235,190,${0.05 + r() * 0.12})`;
      g.fillRect(x, 0, 1, s);
    }
    g.fillStyle = "rgba(38,30,20,0.9)";
    g.font = "700 62px 'Inter Tight Variable', sans-serif";
    g.textAlign = "center";
    g.fillText(label, s / 2, s * 0.42);
    g.font = "500 30px 'Inter Variable', sans-serif";
    g.fillText("ANDINA ALIMENTOS", s / 2, s * 0.55);
    g.fillRect(s * 0.28, s * 0.6, s * 0.44, 3);
    g.font = "500 26px 'JetBrains Mono', monospace";
    g.fillText("60 KG", s / 2, s * 0.72);
  });
  t.colorSpace = THREE.SRGBColorSpace;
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

export function buildWorld(scene) {
  const world = { nodes: {}, racks: [], pulseTargets: [], dust: null, steam: null, truckLight: null, boardSlots: [] };

  const { color, rough, bump } = concreteMaps();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshPhysicalMaterial({ map: color, roughnessMap: rough, bumpMap: bump, bumpScale: 0.6, roughness: 0.62, metalness: 0.0, clearcoat: 0.25, clearcoatRoughness: 0.5 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const laneMat = new THREE.MeshStandardMaterial({ color: 0xd6c06a, roughness: 0.7 });
  [-3.2, 3.2].forEach((x) => {
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 24), laneMat);
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(x, 0.004, -2);
    scene.add(lane);
  });

  const wallTex = corrugated();
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.55, metalness: 0.55 });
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

  const steel = new THREE.MeshStandardMaterial({ color: 0x23272a, roughness: 0.45, metalness: 0.85 });
  for (let i = -3; i <= 3; i++) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(28, 0.28, 0.22), steel);
    beam.position.set(0, 9.2, i * 4 - 2);
    beam.castShadow = true;
    scene.add(beam);
  }
  [-12, -6, 0, 6, 12].forEach((x) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.4, 0.4), steel);
    col.position.set(x, 4.7, -12.6);
    col.castShadow = true;
    scene.add(col);
  });

  const woodMap = woodTexture();
  const palletMat = new THREE.MeshStandardMaterial({ map: woodMap, roughness: 0.85 });
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x3b4a36, roughness: 0.4, metalness: 0.6 });
  const beamMat = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.4, metalness: 0.6 });
  const sackGeo = new RoundedBoxGeometry(0.62, 0.22, 0.4, 5, 0.09);
  const labels = ["CAFÉ", "HARINA", "AZÚCAR", "CACAO"];
  const sackMats = labels.map((l) => new THREE.MeshStandardMaterial({ map: burlap(l), roughness: 0.95, metalness: 0 }));

  function rack(x, z, label, index, levels) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const w = 3.4, d = 1.3, h = 4.4;
    [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
      const up = new THREE.Mesh(new THREE.BoxGeometry(0.08, h, 0.08), rackMat);
      up.position.set(px, h / 2, pz);
      up.castShadow = true;
      g.add(up);
    });
    const slots = [];
    for (let l = 0; l < 3; l++) {
      const y = 0.25 + l * 1.4;
      [-d / 2, d / 2].forEach((pz) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.12, 0.07), beamMat);
        b.position.set(0, y, pz);
        b.castShadow = true;
        g.add(b);
      });
      const pal = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.1, d * 0.9), palletMat);
      pal.position.set(0, y + 0.09, 0);
      pal.receiveShadow = true;
      g.add(pal);
      const count = levels[l];
      const mat = sackMats[index % sackMats.length];
      const sacks = [];
      for (let ix = 0; ix < 5; ix++) {
        for (let iz = 0; iz < 3; iz++) {
          for (let iy = 0; iy < 4; iy++) {
            const n = ix * 3 * 4 + iz * 4 + iy;
            if (n >= count) continue;
            const s = new THREE.Mesh(sackGeo, mat.clone());
            s.position.set(-1.24 + ix * 0.62 + (iy % 2) * 0.05, y + 0.25 + iy * 0.22, -0.4 + iz * 0.4);
            s.rotation.y = (Math.sin(ix * 7 + iz * 3 + iy) * 0.05);
            s.castShadow = true;
            s.receiveShadow = true;
            g.add(s);
            sacks.push(s);
          }
        }
      }
      slots.push({ y, sacks });
    }
    scene.add(g);
    world.racks.push({ group: g, slots, label, x, z });
    return g;
  }

  rack(-9.2, -9.2, "CAFÉ", 0, [60, 60, 52]);
  rack(-5.4, -9.2, "HARINA", 1, [60, 48, 60]);
  rack(-1.6, -9.2, "AZÚCAR", 2, [58, 60, 14]);
  rack(2.2, -9.2, "CACAO", 3, [60, 22, 18]);
  rack(6.0, -9.2, "CAFÉ", 0, [60, 60, 60]);
  rack(9.8, -9.2, "HARINA", 1, [60, 60, 40]);

  const deskGroup = new THREE.Group();
  deskGroup.position.set(7.4, 0, 3.2);
  deskGroup.rotation.y = -0.5;
  const deskMat = new THREE.MeshPhysicalMaterial({ color: 0x7d6246, roughness: 0.5, clearcoat: 0.35 });
  const top = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.06, 0.95, 4, 0.02), deskMat);
  top.position.y = 0.76;
  top.castShadow = true;
  top.receiveShadow = true;
  deskGroup.add(top);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1e2022, roughness: 0.35, metalness: 0.9 });
  [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.76, 0.05), legMat);
    leg.position.set(lx, 0.38, lz);
    leg.castShadow = true;
    deskGroup.add(leg);
  });

  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 1280;
  screenCanvas.height = 800;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  world.screen = { canvas: screenCanvas, texture: screenTex };
  const monitor = new THREE.Group();
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.7, 0.04, 3, 0.012), new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.3, metalness: 0.8 }));
  monitor.add(bezel);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.66), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  face.position.z = 0.022;
  monitor.add(face);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 16), legMat);
  stand.position.set(0, -0.45, -0.02);
  monitor.add(stand);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.015, 32), legMat);
  base.position.set(0, -0.6, -0.02);
  monitor.add(base);
  monitor.position.set(0, 1.45, -0.15);
  deskGroup.add(monitor);

  const glow = new THREE.PointLight(0x9fe6d8, 0.35, 3, 2);
  glow.position.set(0, 1.45, 0.4);
  deskGroup.add(glow);
  world.screenGlow = glow;

  const kb = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.015, 0.14, 3, 0.006), new THREE.MeshStandardMaterial({ color: 0x25282a, roughness: 0.5 }));
  kb.position.set(0, 0.8, 0.22);
  deskGroup.add(kb);

  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 24), new THREE.MeshPhysicalMaterial({ color: 0xf1ede4, roughness: 0.25, clearcoat: 0.8 }));
  mug.position.set(0.7, 0.835, 0.15);
  mug.castShadow = true;
  deskGroup.add(mug);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.038, 24), new THREE.MeshStandardMaterial({ color: 0x2a170c, roughness: 0.2 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.set(0.7, 0.878, 0.15);
  deskGroup.add(coffee);

  const chair = new THREE.Group();
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.08, 0.52, 4, 0.03), new THREE.MeshStandardMaterial({ color: 0x1f2a24, roughness: 0.8 }));
  seat.position.y = 0.48;
  seat.castShadow = true;
  chair.add(seat);
  const backrest = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.6, 0.07, 4, 0.03), new THREE.MeshStandardMaterial({ color: 0x1f2a24, roughness: 0.8 }));
  backrest.position.set(0, 0.88, 0.24);
  backrest.castShadow = true;
  chair.add(backrest);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 12), legMat);
  post.position.y = 0.25;
  chair.add(post);
  chair.position.set(0, 0, 1.0);
  deskGroup.add(chair);
  scene.add(deskGroup);
  world.desk = deskGroup;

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

  const truck = new THREE.Group();
  const cargoMat = new THREE.MeshPhysicalMaterial({ color: 0xe9e6dd, roughness: 0.35, metalness: 0.2, clearcoat: 0.5 });
  const cargo = new THREE.Mesh(new RoundedBoxGeometry(6.4, 3.0, 2.5, 4, 0.06), cargoMat);
  cargo.position.set(0, 2.1, 0);
  cargo.castShadow = true;
  cargo.receiveShadow = true;
  truck.add(cargo);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.7, 2.1, 2.4, 4, 0.2), new THREE.MeshPhysicalMaterial({ color: 0x3b4a36, roughness: 0.3, metalness: 0.4, clearcoat: 0.8 }));
  cab.position.set(4.1, 1.55, 0);
  cab.castShadow = true;
  truck.add(cab);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshPhysicalMaterial({ color: 0x0c1518, roughness: 0.05, metalness: 0.9, clearcoat: 1 }));
  glass.position.set(4.96, 1.9, 0);
  glass.rotation.y = Math.PI / 2;
  truck.add(glass);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f0f10, roughness: 0.9 });
  [[-2, 1.2], [-2, -1.2], [3.8, 1.2], [3.8, -1.2]].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 28), wheelMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.55, wz);
    wheel.castShadow = true;
    truck.add(wheel);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.42, 20), new THREE.MeshStandardMaterial({ color: 0xa8abb0, roughness: 0.25, metalness: 1 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(wx, 0.55, wz);
    truck.add(rim);
  });
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.35), new THREE.MeshStandardMaterial({ color: 0x556746, roughness: 0.4 }));
  stripe.position.set(0, 1.5, 1.26);
  truck.add(stripe);
  const status = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 20), new THREE.MeshStandardMaterial({ color: 0xe6a23a, emissive: 0xe6a23a, emissiveIntensity: 2.2 }));
  status.position.set(-3.1, 3.4, 1.3);
  truck.add(status);
  world.truckLight = status;
  truck.position.set(-6.5, 0, 6.5);
  truck.rotation.y = 0.25;
  scene.add(truck);
  world.truck = truck;

  const boardGroup = new THREE.Group();
  const boardMat = new THREE.MeshStandardMaterial({ color: 0xece7da, roughness: 0.6 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 0.08), boardMat);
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
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.55 }));
  surface.position.set(0, 2.1, 0.042);
  boardGroup.add(surface);
  boardGroup.position.set(7.2, 0, -5.2);
  boardGroup.rotation.y = -0.38;
  scene.add(boardGroup);
  world.board = { group: boardGroup, canvas: boardCanvas, texture: boardTex };

  const crates = new THREE.Group();
  const crateMat = new THREE.MeshStandardMaterial({ map: woodMap, roughness: 0.9 });
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.5, 0.5, 3, 0.02), crateMat);
    c.position.set((i % 3) * 0.72, 0.25 + Math.floor(i / 3) * 0.5, (i % 2) * 0.05);
    c.castShadow = true;
    crates.add(c);
  }
  crates.position.set(4.2, 0, 3.8);
  scene.add(crates);

  const count = 700;
  const dustGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const rr = seeded(99);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rr() - 0.5) * 24;
    pos[i * 3 + 1] = rr() * 8;
    pos[i * 3 + 2] = (rr() - 0.5) * 22;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xfff1d6, size: 0.035, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);
  world.dust = dust;

  const shaftMat = new THREE.MeshBasicMaterial({ color: 0xffe9c2, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  [[-4, -1], [3, 1], [9, -3]].forEach(([sx, sz]) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 2.2, 10, 24, 1, true), shaftMat);
    shaft.position.set(sx, 4.4, sz);
    shaft.rotation.z = 0.18;
    scene.add(shaft);
  });

  return world;
}
