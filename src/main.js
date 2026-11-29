import "@fontsource-variable/inter-tight";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./style.css";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { buildWorld } from "./world.js";
import { Network } from "./network.js";
import { Hyphae } from "./hyphae.js";
import { paintScreen, paintBoard, paintPipeline, loadAvatars } from "./paint.js";
import { buildSteps } from "./story.js";

const BASE = import.meta.env.BASE_URL;
const stage = document.getElementById("stage");
const labelsEl = document.getElementById("labels");
const panel = document.getElementById("panel");
const dotsEl = document.getElementById("dots");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const toastEl = document.getElementById("toast");

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
stage.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer({ element: labelsEl });

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0a07);
scene.fog = new THREE.FogExp2(0x0b0a07, 0.028);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.4;

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
camera.position.set(0.5, 5, 15);

scene.add(new THREE.HemisphereLight(0xdfe6f2, 0x3a3026, 0.5));
const key = new THREE.SpotLight(0xffe2b5, 260, 40, 0.5, 0.65, 1.6);
key.position.set(-4, 11, -1);
key.target.position.set(-3, 0, -4);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0004;
key.shadow.radius = 5;
scene.add(key, key.target);
const fill = new THREE.SpotLight(0xffe9c8, 190, 40, 0.5, 0.7, 1.6);
fill.position.set(7, 11, 1);
fill.target.position.set(7, 0, 2);
fill.castShadow = true;
fill.shadow.mapSize.set(2048, 2048);
fill.shadow.bias = -0.0004;
fill.shadow.radius = 5;
scene.add(fill, fill.target);
const rack = new THREE.SpotLight(0xfff0d6, 120, 40, 0.8, 0.8, 1.6);
rack.position.set(0, 11, -6);
rack.target.position.set(0, 2, -12.7);
rack.castShadow = true;
rack.shadow.mapSize.set(2048, 2048);
rack.shadow.bias = -0.0005;
scene.add(rack, rack.target);

const world = buildWorld(scene);
const network = new Network(scene);
const hyphae = new Hyphae(scene, new THREE.Vector3(7.2, 0, 3.4));

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.62, 0.75, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const state = { step: 0, avatars: {}, ctx: {}, screen: { view: "empty" }, board: { captured: false }, pipeline: { highlight: [], sent: [] } };

function repaint() {
  paintScreen(world.screen.canvas, state.screen, state.avatars);
  world.screen.texture.needsUpdate = true;
  paintBoard(world.board.canvas, state.board);
  world.board.texture.needsUpdate = true;
  paintPipeline(world.pipeline.canvas, state.pipeline);
  world.pipeline.setState(state.pipeline);
  world.pipeline.texture.needsUpdate = true;
}

const api = {
  scene,
  world,
  network,
  panel,
  setScreen(s) {
    state.screen = { ...state.screen, ...s };
    repaint();
  },
  setPipeline(p) {
    state.pipeline = { ...state.pipeline, ...p };
    repaint();
  },
  setBoard(b) {
    state.board = { ...state.board, ...b };
    repaint();
  },
  toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(api._t);
    api._t = setTimeout(() => toastEl.classList.remove("on"), 3200);
  },
  ctx: state.ctx,
  base: BASE,
  go: (i) => goTo(i),
};

const steps = buildSteps(api);

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  composer.setSize(w, h);
  labelRenderer.setSize(w, h);
  camera.aspect = w / h;
  const shift = w > 900 ? 220 : 0;
  camera.setViewOffset(w, h, shift, 0, w, h);
  camera.updateProjectionMatrix();
  bloom.setSize(w, h);
}
window.addEventListener("resize", resize);
resize();

const camGoal = { pos: new THREE.Vector3(0.5, 5, 15), target: new THREE.Vector3(2, 2.2, -1) };
const camNow = { pos: camGoal.pos.clone(), target: camGoal.target.clone() };
const mouse = { x: 0, y: 0 };
window.addEventListener("pointermove", (e) => {
  mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
  mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

function buildDots() {
  dotsEl.innerHTML = "";
  steps.forEach((s, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", s.name);
    b.title = s.name;
    b.addEventListener("click", () => goTo(i));
    dotsEl.appendChild(b);
  });
}

const LEVELS = [0.18, 0.18, 0.5, 0.65, 0.8, 0.9, 0.95, 1.2];

function goTo(i) {
  i = Math.max(0, Math.min(steps.length - 1, i));
  const prev = steps[state.step];
  if (prev && prev.leave) prev.leave();
  state.step = i;
  const s = steps[i];
  camGoal.pos.set(...s.cam.pos);
  camGoal.target.set(...s.cam.target);
  [...dotsEl.children].forEach((d, k) => d.classList.toggle("on", k === i));
  prevBtn.disabled = i === 0;
  nextBtn.disabled = i === steps.length - 1;
  panel.scrollTop = 0;
  hyphae.setLevel(LEVELS[i] ?? 0.6);
  s.enter();
  history.replaceState(null, "", `#${i + 1}`);
}

prevBtn.addEventListener("click", () => goTo(state.step - 1));
nextBtn.addEventListener("click", () => goTo(state.step + 1));
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.key === "ArrowRight") goTo(state.step + 1);
  if (e.key === "ArrowLeft") goTo(state.step - 1);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  camNow.pos.lerp(camGoal.pos, 1 - Math.exp(-dt * 1.8));
  camNow.target.lerp(camGoal.target, 1 - Math.exp(-dt * 1.8));
  camera.position.set(camNow.pos.x + mouse.x * 0.18 + Math.sin(now / 5200) * 0.35, camNow.pos.y - mouse.y * 0.1 + Math.sin(now / 7300) * 0.1, camNow.pos.z);
  camera.lookAt(camNow.target);
  network.update(dt);
  hyphae.update(dt);
  world.pipeline.update(dt, now / 1000);
  world.mushrooms.forEach((m) => {
    const k = 1 + Math.sin(now / 1000 * 1.1 + m.phase) * 0.05;
    m.g.scale.setScalar(m.s * k);
    m.halo.material.opacity = 0.42 + Math.sin(now / 1000 * 1.6 + m.phase) * 0.14;
  });
  const t = now / 1000;
  const arr = world.dust.geometry.attributes.position;
  for (let k = 0; k < arr.count; k++) {
    arr.setY(k, (arr.getY(k) + dt * 0.04 * (1 + (k % 5) * 0.2)) % 8);
    arr.setX(k, arr.getX(k) + Math.sin(t * 0.3 + k) * 0.0008);
  }
  arr.needsUpdate = true;
  world.screenGlow.intensity = 0.45 + Math.sin(t * 1.4) * 0.05;
  composer.render();
  labelRenderer.render(scene, camera);
  requestAnimationFrame(frame);
}

async function start() {
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load("600 20px 'Inter Tight Variable'"),
    document.fonts.load("400 20px 'Inter Variable'"),
    document.fonts.load("400 20px 'JetBrains Mono'"),
  ]);
  state.avatars = await loadAvatars(["bolete", "truffle", "reishi", "muscaria"]);
  repaint();
  buildDots();
  const initial = parseInt(location.hash.slice(1), 10);
  goTo(Number.isFinite(initial) ? initial - 1 : 0);
  camNow.pos.copy(camGoal.pos);
  camNow.target.copy(camGoal.target);
  requestAnimationFrame(frame);
  setTimeout(() => document.getElementById("loading").classList.add("done"), 600);
}

window.__app = { goTo, state, api, steps, snap() { camNow.pos.copy(camGoal.pos); camNow.target.copy(camGoal.target); } };
start();
