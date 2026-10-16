// Bakes the Mixamo FBX clips in assets/animations/ into compact joint tracks in src/js/anim-data-N.js (kungfu-combat).
//
//   node tools/bake-anims.mjs              bakes every clip
//   node tools/bake-anims.mjs --list       prints each clip's frames, travel and facing without writing
//
// Dev-only: the `three` package's FBXLoader reads the files here, and only numbers reach src/. Each clip is sampled at
// 30 fps; the mesh (six clips carry the X Bot skin) is ignored. Per frame it keeps ANIM_JOINTS' world positions in cm,
// plus Nose, a point NOSE cm along the head bone's forward axis (local +z), so the runtime can read the head's turn,
// turned into the critter's axes (+x forward, +y up, +z the right side). A clip whose first frame faces backward is turned
// round, so every clip starts facing +x (a fighting stance keeps its own slant).
// Root motion: the hips' ground travel is its own channel (root). A clip that travels (more than TRAVEL cm, start to
// end) has it taken out of every frame, so it plays in place; one that does not keeps its hips' sway.
// Each clip also records its rest (T-pose) landmarks [hips, shoulders, head, head top, ankle] in cm, which the runtime
// retarget (src/js/anim.js) maps onto each critter.
// Storage: one byte per value, quantised per clip and axis (about 1 cm for a standing clip), base64. Clips are packed
// into files under BUDGET bytes, named anim-data-1.js, -2.js…; old ones are removed. tools/build.mjs picks them up.
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { ROOT } from './build.mjs';

const SRC_DIR = path.join(ROOT, 'assets', 'animations'), OUT_DIR = path.join(ROOT, 'src', 'js');
const FPS = 30, NOSE = 10, TRAVEL = 10, BUDGET = 36 * 1024, BACKWARD = Math.PI * .75;
// Must match ANIM_J in src/js/anim.js.
const JOINTS = ['Hips', 'Spine2', 'Neck', 'Head', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot', 'Nose'];
// Clips that loop in the Lab and the player by default.
const LOOPS = new Set(['fighting_idle', 'walking_boxing', 'walking', 'crouched_walking', 'running', 'crouching']);

const slug = f => f.replace(/\.fbx$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const r1 = v => Math.round(v * 10) / 10;

function load(file) {
  const buf = fs.readFileSync(file);
  const obj = new FBXLoader().parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '');
  const bones = {};
  obj.traverse(o => { if (o.isBone) bones[o.name.replace(/^mixamorig\d*:?/, '')] = o; });
  for (const j of [...JOINTS.filter(j => j !== 'Nose'), 'HeadTop_End']) if (!bones[j]) throw new Error(`${path.basename(file)}: no bone ${j}`);
  // Two takes in the X Bot files: the animation and an empty "Take 001".
  const clip = obj.animations.reduce((a, b) => (b.duration > a.duration ? b : a));
  return { obj, bones, clip };
}

function bake(file) {
  const { obj, bones, clip } = load(file), v = new THREE.Vector3(), q = new THREE.Quaternion(),
    at = n => n === 'Nose' ? bones.Head.getWorldPosition(v).add(new THREE.Vector3(0, 0, NOSE).applyQuaternion(bones.Head.getWorldQuaternion(q))).toArray()
      : bones[n].getWorldPosition(v).toArray();
  obj.updateMatrixWorld(true);
  const rest = [at('Hips')[1], at('LeftArm')[1], at('Head')[1], at('HeadTop_End')[1], at('LeftFoot')[1]];
  const mixer = new THREE.AnimationMixer(obj);
  const act = mixer.clipAction(clip);
  act.setLoop(THREE.LoopOnce, 1); act.clampWhenFinished = true; act.play();
  const n = Math.max(1, Math.round(clip.duration * FPS) + 1), frames = [];
  for (let f = 0; f < n; f++) {
    mixer.setTime(Math.min(f / FPS, clip.duration));
    obj.updateMatrixWorld(true);
    frames.push(JOINTS.map(at));
  }
  // Facing at frame 0: up × right, right = the right hip minus the left. Mixamo clips face +z; a fighting stance slants
  // its hips up to about 90°, so only a clip facing backward (past BACKWARD) is turned round.
  const f0 = frames[0], L = f0[JOINTS.indexOf('LeftUpLeg')], R = f0[JOINTS.indexOf('RightUpLeg')];
  const rx = R[0] - L[0], rz = R[2] - L[2], yaw = Math.atan2(rz, -rx);
  const quarter = Math.abs(yaw) > BACKWARD ? 2 : 0, a = -quarter * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
  // Mixamo +z forward, -x right → critter +x forward, +z right, after turning the clip by a about y.
  const axes = p => { const x = c * p[0] + s * p[2], z = -s * p[0] + c * p[2]; return [z, p[1], -x]; };
  const H0 = axes(f0[0]), root = frames.map(fr => { const h = axes(fr[0]); return [h[0] - H0[0], h[2] - H0[2]]; });
  const end = root[n - 1], travel = Math.hypot(end[0], end[1]) > TRAVEL;
  const pose = frames.map((fr, i) => fr.map(p => {
    const q = axes(p), o = travel ? root[i] : [0, 0];
    return [q[0] - H0[0] - o[0], q[1], q[2] - H0[2] - o[1]];
  }));
  return { name: slug(path.basename(file)), n, travel, quarter, rest: rest.map(r1), pose, root };
}

// Quantises a clip: per axis [lo, step] for the joints, then for the root; bytes per frame: joints×3, then root x, z.
function pack(b) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], rlo = [1e9, 1e9], rhi = [-1e9, -1e9];
  for (const fr of b.pose) for (const p of fr) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
  for (const r of b.root) for (let k = 0; k < 2; k++) { rlo[k] = Math.min(rlo[k], r[k]); rhi[k] = Math.max(rhi[k], r[k]); }
  const q2 = v => Math.round(v * 100) / 100, L = lo.map(q2), S = lo.map((l, k) => q2(Math.max(.01, (hi[k] - l) / 255) + .005)),
    RL = rlo.map(q2), RS = rlo.map((l, k) => q2(Math.max(.01, (rhi[k] - l) / 255) + .005));
  const bytes = Buffer.alloc(b.n * (JOINTS.length * 3 + 2)), byte = (v, l, st) => Math.max(0, Math.min(255, Math.round((v - l) / st)));
  let i = 0, err = 0;
  for (let f = 0; f < b.n; f++) {
    for (const p of b.pose[f]) for (let k = 0; k < 3; k++) { const q = byte(p[k], L[k], S[k]); bytes[i++] = q; err = Math.max(err, Math.abs(L[k] + q * S[k] - p[k])); }
    for (let k = 0; k < 2; k++) bytes[i++] = byte(b.root[f][k], RL[k], RS[k]);
  }
  return { line: `{n:'${b.name}',f:${b.n},loop:${LOOPS.has(b.name) ? 1 : 0},travel:${b.travel ? 1 : 0},rest:[${b.rest}],q:[${[...L, ...S, ...RL, ...RS]}],d:'${bytes.toString('base64')}'}`, err };
}

function main() {
  const list = process.argv.includes('--list');
  const files = fs.readdirSync(SRC_DIR).filter(f => /\.fbx$/i.test(f)).sort((a, b) => slug(a).localeCompare(slug(b)));
  const lines = [];
  for (const f of files) {
    const b = bake(path.join(SRC_DIR, f)), end = b.root[b.n - 1], p = pack(b);
    console.log(`bake: ${b.name.padEnd(30)} ${String(b.n).padStart(4)} frames  travel ${Math.round(Math.hypot(...end))} cm${b.travel ? ' (in place)' : ''}  turned ${b.quarter * 90}°  max error ${p.err.toFixed(2)} cm`);
    lines.push(p.line);
  }
  if (list) return;
  const head = n => `// Baked Mixamo joint tracks, part ${n}. Written by tools/bake-anims.mjs from assets/animations/: do not edit or read;\n// the format is in that script's header and src/js/anim.js decodes it.\n`;
  const out = [];
  for (const l of lines) {
    const cur = out[out.length - 1];
    if (!cur || cur.size + l.length > BUDGET) out.push({ size: l.length, lines: [l] });
    else { cur.lines.push(l); cur.size += l.length; }
  }
  for (const f of fs.readdirSync(OUT_DIR)) if (/^anim-data-\d+\.js$/.test(f)) fs.rmSync(path.join(OUT_DIR, f));
  out.forEach((o, i) => {
    const file = path.join(OUT_DIR, `anim-data-${i + 1}.js`);
    fs.writeFileSync(file, head(i + 1) + `ANIM_RAW.push(\n${o.lines.join(',\n')});\n`);
    console.log(`bake: wrote src/js/anim-data-${i + 1}.js (${(fs.statSync(file).size / 1024).toFixed(1)} KB, ${o.lines.length} clips)`);
  });
}

main();
