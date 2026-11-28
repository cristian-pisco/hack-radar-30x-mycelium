import * as THREE from "three";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

const TEAL = new THREE.Color(0x5eead4);
const MOSS = new THREE.Color(0xa8b59a);

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export class Network {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);
    this.glow = glowTexture();
    this.nodes = new Map();
    this.threads = [];
    this.clock = 0;
  }

  addNode(id, position, label, kind) {
    const holder = new THREE.Group();
    holder.position.copy(position);
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0x0b0a07, emissive: MOSS, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.2 })
    );
    holder.add(core);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: TEAL, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(1.1);
    holder.add(halo);
    const el = document.createElement("div");
    el.className = "node-label";
    el.dataset.kind = kind || "source";
    el.innerHTML = `<span class="dot"></span><span class="t">${label}</span><span class="n"></span>`;
    const css = new CSS2DObject(el);
    css.position.set(0, 0.32, 0);
    holder.add(css);
    this.group.add(holder);
    holder.visible = false;
    this.nodes.set(id, { id, holder, core, halo, el, base: position.clone(), shown: false, flash: 0 });
    return holder;
  }

  setCount(id, text) {
    const n = this.nodes.get(id);
    if (n) n.el.querySelector(".n").textContent = text;
  }

  show(id, on = true) {
    const n = this.nodes.get(id);
    if (!n) return;
    n.shown = on;
    n.holder.visible = on;
    n.el.classList.toggle("on", on);
  }

  connect(fromId, toId, opts = {}) {
    const a = this.nodes.get(fromId);
    const b = this.nodes.get(toId);
    const mid = a.base.clone().lerp(b.base, 0.5);
    mid.y += opts.lift ?? 0.9;
    mid.x += opts.sway ?? 0;
    const curve = new THREE.CatmullRomCurve3([a.base.clone(), mid, b.base.clone()]);
    const tube = new THREE.TubeGeometry(curve, 64, opts.radius ?? 0.012, 6, false);
    const mat = new THREE.MeshBasicMaterial({ color: opts.color ?? MOSS, transparent: true, opacity: 0.9, toneMapped: false });
    const mesh = new THREE.Mesh(tube, mat);
    const total = tube.index.count;
    tube.setDrawRange(0, 0);
    this.group.add(mesh);
    const pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow, color: TEAL, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    pulse.scale.setScalar(0.38);
    this.group.add(pulse);
    const th = { from: fromId, to: toId, curve, mesh, tube, total, grow: 0, target: 0, pulse, pulseT: -1, pulseSpeed: 0.55, loop: false };
    this.threads.push(th);
    return th;
  }

  growAll(ids, delay = 0.18) {
    ids.forEach((th, i) => {
      setTimeout(() => {
        th.target = 1;
        const n = this.nodes.get(th.to);
        if (n) this.show(th.to, true);
      }, i * delay * 1000);
    });
  }

  retract(th) {
    th.target = 0;
  }

  firePulse(th, loop = false) {
    th.pulseT = 0;
    th.loop = loop;
  }

  flash(id) {
    const n = this.nodes.get(id);
    if (n) n.flash = 1;
  }

  clear() {
    this.threads.forEach((th) => {
      th.target = 0;
      th.pulseT = -1;
      th.loop = false;
    });
    this.nodes.forEach((n) => this.show(n.id, false));
  }

  update(dt) {
    this.clock += dt;
    this.threads.forEach((th) => {
      th.grow += (th.target - th.grow) * Math.min(1, dt * 2.4);
      const count = Math.floor((th.grow * th.total) / 3) * 3;
      th.tube.setDrawRange(0, count);
      th.mesh.visible = th.grow > 0.01;
      if (th.pulseT >= 0) {
        th.pulseT += dt * th.pulseSpeed;
        if (th.pulseT >= 1) {
          if (th.loop) th.pulseT = 0;
          else {
            th.pulseT = -1;
            this.flash(th.to);
          }
        }
        if (th.pulseT >= 0) {
          th.pulse.position.copy(th.curve.getPoint(Math.min(1, th.pulseT) * Math.min(1, th.grow)));
          th.pulse.material.opacity = Math.sin(Math.min(1, th.pulseT) * Math.PI) * 0.95;
        } else th.pulse.material.opacity = 0;
      } else th.pulse.material.opacity = 0;
    });
    this.nodes.forEach((n) => {
      if (!n.shown) return;
      n.flash = Math.max(0, n.flash - dt * 1.4);
      n.halo.material.opacity = n.flash * 0.9;
      n.core.material.emissiveIntensity = 0.9 + n.flash * 2.4;
      n.holder.position.y = n.base.y + Math.sin(this.clock * 1.2 + n.base.x) * 0.04;
    });
  }
}
