import * as THREE from "three";

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.3, "rgba(255,255,255,0.5)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class Hyphae {
  constructor(scene, origin) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.origin = origin.clone();
    this.branches = [];
    this.level = 0;
    this.shown = 0;
    this.clock = 0;
    this.glow = glowTexture();
    const r = rng(2026);
    const walk = (start, dir, depth, dist) => {
      const pts = [start.clone()];
      let p = start.clone();
      let d = dir.clone();
      const steps = depth === 0 ? 20 + Math.floor(r() * 8) : 6 + Math.floor(r() * 9);
      for (let i = 0; i < steps; i++) {
        d.applyAxisAngle(new THREE.Vector3(0, 1, 0), (r() - 0.5) * 0.7);
        p = p.clone().addScaledVector(d, 0.42 + r() * 0.18);
        p.y = 0.03 + Math.sin(dist + i * 0.7) * 0.012;
        pts.push(p.clone());
        if (depth < 3 && i > 2 && r() < 0.2 - depth * 0.04) {
          const side = d.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), (r() > 0.5 ? 1 : -1) * (0.6 + r() * 0.6));
          walk(p, side, depth + 1, dist + i * 0.45);
        }
        if (Math.abs(p.x) > 16 || p.z > 15 || p.z < -12) break;
      }
      if (pts.length < 3) return;
      const curve = new THREE.CatmullRomCurve3(pts);
      const radius = [0.022, 0.014, 0.009, 0.006][depth];
      const geo = new THREE.TubeGeometry(curve, pts.length * 6, radius, 5, false);
      const mat = new THREE.MeshBasicMaterial({ color: depth === 0 ? 0xa8b59a : 0x5eead4, transparent: true, opacity: depth === 0 ? 0.8 : 0.6, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      geo.setDrawRange(0, 0);
      this.group.add(mesh);
      const pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: 0x5eead4, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      pulse.scale.setScalar(0.5);
      this.group.add(pulse);
      this.branches.push({ mesh, geo, curve, total: geo.index.count, grow: 0, start: start.distanceTo(origin) + depth * 0.5, depth, pulse, t: r() * 2, speed: 0.12 + r() * 0.16 });
    };
    const roots = 11;
    for (let i = 0; i < roots; i++) {
      const a = (i / roots) * Math.PI * 2 + r() * 0.3;
      walk(origin, new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), 0, 0);
    }
    this.maxStart = Math.max(...this.branches.map((b) => b.start));
  }

  setLevel(v) {
    this.level = v;
  }

  update(dt) {
    this.clock += dt;
    const reach = this.level * (this.maxStart + 2);
    this.branches.forEach((b) => {
      const target = b.start <= reach ? 1 : 0;
      b.grow += (target - b.grow) * Math.min(1, dt * (target ? 0.9 : 1.6));
      b.geo.setDrawRange(0, Math.floor((b.grow * b.total) / 3) * 3);
      b.mesh.visible = b.grow > 0.01;
      if (b.grow > 0.4) {
        b.t = (b.t + dt * b.speed) % 1.4;
        const u = Math.min(1, b.t) * b.grow;
        b.pulse.position.copy(b.curve.getPoint(u));
        b.pulse.position.y += 0.05;
        b.pulse.material.opacity = b.t < 1 ? Math.sin(Math.min(1, b.t) * Math.PI) * 0.8 : 0;
      } else b.pulse.material.opacity = 0;
    });
  }
}
