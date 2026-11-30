// 3D 舞台：载入 MMD 模型，把舞步 / AI 写的姿势 / 导入的 vmd 动作按时间放出来，
// 每一帧做防穿模修正，再交给 IK、付与和物理（头发、裙子），最后画出来。
import * as THREE from 'three';
import { MMDLoader } from 'three/examples/jsm/loaders/MMDLoader.js';
import { CCDIKSolver } from 'three/examples/jsm/animation/CCDIKSolver.js';
import { MMDPhysics } from 'three/examples/jsm/animation/MMDPhysics.js';
import { OutlineEffect } from 'three/examples/jsm/effects/OutlineEffect.js';
import { Rig, V, D2R, qFromPYR, clamp, HANDS } from './rig.js';
import { Colliders } from './collide.js';
import { MOVES, evalMove, mix, H, NEUTRAL, keys } from './moves.js';
import { analyzeBeats } from './beats.js';

const sm = (t) => t * t * (3 - 2 * t);

// MMD 的“付与”（扭转骨分担一部分旋转等），和 three 的 MMDAnimationHelper 里的写法一样
class GrantSolver {
  constructor(mesh, grants = []) { this.mesh = mesh; this.grants = grants; this._q = new THREE.Quaternion(); }
  update() {
    const bones = this.mesh.skeleton.bones;
    for (const g of this.grants) {
      if (g.isLocal || !g.affectRotation) continue;
      const bone = bones[g.index], parent = bones[g.parentIndex];
      this._q.set(0, 0, 0, 1).slerp(parent.quaternion, g.ratio);
      bone.quaternion.multiply(this._q);
    }
  }
}

// 表情：桌宠用的名字 → 这个模型的表情变形（morph）
const FACE_MORPHS = {
  neutral: {},
  smile: { '口角上げ': 0.55, 'にこり': 0.3 },
  happy: { '笑い': 0.75, '口角上げ': 0.6, 'あ': 0.15 },
  closed_happy: { '笑い': 1, '口角上げ': 0.7 },
  wink: { 'ウィンク': 1, '口角上げ': 0.6 },
  wink_r: { 'ウィンク右': 1, '口角上げ': 0.6 },
  cool: { '真面目': 0.55, '口角上げ': 0.2 },
  shy: { '照れ': 1, '口角上げ': 0.4, '困る': 0.3 },
  surprised: { 'びっくり': 0.8, 'お': 0.45 },
};
export const FACE_NAMES = Object.keys(FACE_MORPHS);
const EYE_CLOSED = new Set(['closed_happy', 'wink', 'wink_r']);

// AI 写的“自定义姿势”（好懂的写法）→ 抽象姿势
const HAND_SPOTS = { down: H.down, hip: H.hip, chest: H.chest, clap: H.clap, heart: H.heart, up: H.up, side: H.side, front: H.front, cheek: H.cheek, heart_chest: H.heartChest };
export function poseToAP(p = {}) {
  const hand = (v, fb) => Array.isArray(v) && v.length === 3 ? v.map((x, i) => clamp(Number(x) || 0, i === 0 ? -0.5 : -1, 1)) : HAND_SPOTS[v] || fb;
  const fingers = (v) => HANDS[v] ? v : 'relax';
  const side = (k) => {
    const h = hand(p[k + '_hand'], H.down);
    const o = { hand: h, fingers: fingers(p[k + '_fingers']), swivel: h === H.hip ? 55 : 15 };
    if (h === H.hip) { o.wrist = { bend: -25 }; o.fingers = p[k + '_fingers'] ? o.fingers : 'cup'; }
    if (h === H.cheek) { o.palm = 90; o.swivel = 35; }
    if (h === H.clap || h === H.heart) o.palm = 60;
    if (h === H.up || h === H.side) o.palm = 50;
    return o;
  };
  const step = p.step === 'left' ? 1 : p.step === 'right' ? -1 : 0;
  return {
    L: side('left'), R: side('right'),
    spine: { p: clamp(+p.bend || 0, -15, 35), r: clamp(+p.lean || 0, -15, 15), y: clamp(+p.turn || 0, -40, 40) },
    hips: { r: clamp(-(+p.lean || 0) * 0.6, -10, 10) },
    head: { r: clamp(+p.head_tilt || 0, -20, 20), y: clamp(+p.head_turn || 0, -45, 45), p: clamp(-(+p.look_up || 0), -25, 25) },
    center: { x: 0.03 * step, y: p.crouch ? -0.04 : 0 },
    footL: { x: step > 0 ? 0.1 : 0 }, footR: { x: step < 0 ? 0.1 : 0 },
    face: FACE_MORPHS[p.face] ? p.face : undefined,
  };
}

export class Stage {
  constructor(canvas, api) {
    this.canvas = canvas; this.api = api;
    this.items = []; this.t = 0; this.playing = false; this.idx = -1;
    this.bpm = 120; this.clipFix = true; this.stats = { fixes: 0, frames: 0, worst: 0 };
    this.faceNow = {}; this.faceTarget = 'smile'; this.blinkT = 2 + Math.random() * 3; this.blink = 0;
    this.corr = { 左: { sw: 0, push: V() }, 右: { sw: 0, push: V() } };
    this.music = null; this.mouth = 0;
    this.vmds = new Map();
    this.zoom = 1;
  }

  async init() {
    const api = this.api;
    // 物理（ammo.js），wasm 由主进程读好传进来（file:// 页面里不能用 fetch 读本地文件）
    const wasm = await api.readFile('ammo');
    window.Ammo = await window.AmmoFactory({ wasmBinary: wasm });
    const renderer = this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!api.keepBuffer });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.effect = new OutlineEffect(renderer, { defaultThickness: 0.0028, defaultColor: [0.35, 0.22, 0.18], defaultAlpha: 0.8 });
    const scene = this.scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const sun = new THREE.DirectionalLight(0xffffff, 1.35); sun.position.set(-0.6, 1, 1.2); scene.add(sun);
    this.camera = new THREE.PerspectiveCamera(26, 1, 1, 400);
    // 模型
    const buf = await api.readFile('model');
    const loader = new MMDLoader();
    const parser = loader._getParser();
    const data = parser.parsePmx(buf, true);
    const mesh = this.mesh = loader.meshBuilder.build(data, api.modelBase, () => {}, (e) => console.warn('贴图读取失败', e));
    scene.add(mesh);
    this.rig = new Rig(mesh);
    this.col = new Colliders(this.rig);
    this.ik = new CCDIKSolver(mesh, mesh.geometry.userData.MMD.iks);
    this.grant = new GrantSolver(mesh, mesh.geometry.userData.MMD.grants);
    this.physics = new MMDPhysics(mesh, mesh.geometry.userData.MMD.rigidBodies, mesh.geometry.userData.MMD.constraints, { unitStep: 1 / 65, maxStepNum: 3, gravity: new THREE.Vector3(0, -98, 0) });
    this.mixer = new THREE.AnimationMixer(mesh);
    // 只由“付与”驱动的骨头（扭转骨等）：每帧先回到静止，再让付与来算，避免过渡时叠加两次
    this.grantBones = [...new Set(mesh.geometry.userData.MMD.grants.map((g) => mesh.skeleton.bones[g.index]))];
    this.loader = loader; this.parser = parser;
    this.snapA = this.snapshot(); this.fromSnap = null;
    this.resize();
    this.poseFrame(0, 1 / 60);
    this.physics.warmup(60);
    this.last = performance.now();
    const loop = () => { this.raf = requestAnimationFrame(loop); this.frame(); };
    if (!api.manual) loop();
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // 让整个人（含举手、跳起）放得下：可见高度大约 25 个单位
    const visH = 25.5 / this.zoom;
    const dist = (visH / 2) / Math.tan(this.camera.fov * D2R / 2) / Math.min(1, this.camera.aspect / 0.62);
    this.camera.position.set(0, 10.6, dist);
    this.camera.lookAt(0, 10.4, 0);
    this.camera.updateProjectionMatrix();
  }

  /* ---------- 姿势快照：每根骨头的位置和旋转 ---------- */
  snapshot(out) {
    const bones = this.mesh.skeleton.bones, n = bones.length;
    out = out || new Float32Array(n * 7);
    for (let i = 0; i < n; i++) { const b = bones[i]; b.position.toArray(out, i * 7); b.quaternion.toArray(out, i * 7 + 3); }
    return out;
  }
  applySnap(s, from = null, w = 1) {
    const bones = this.mesh.skeleton.bones, q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), p = V(), p2 = V();
    for (let i = 0; i < bones.length; i++) {
      const b = bones[i];
      p.fromArray(s, i * 7); q.fromArray(s, i * 7 + 3);
      if (from && w < 1) { p2.fromArray(from, i * 7); q2.fromArray(from, i * 7 + 3); p.lerpVectors(p2, p, w); q2.slerp(q, w); q.copy(q2); }
      b.position.copy(p); b.quaternion.copy(q);
    }
  }

  /* ---------- 抽象姿势 → 骨骼 ---------- */
  applyAP(ap, amp = 1) {
    const rig = this.rig, B = rig.B, L = rig.L;
    rig.resetPose();
    const g = (o, k) => (o && typeof o[k] === 'number' ? o[k] : 0) * amp;
    // 整体（转身）：转“全ての親”，脚的 IK 也跟着转
    const root = B['全ての親'];
    if (ap.root && root) {
      root.quaternion.multiply(qFromPYR(0, ap.root.yaw || 0, 0));
      root.position.x += (ap.root.x || 0) * L; root.position.z += (ap.root.z || 0) * L;
    }
    const center = B['センター'];
    center.position.x += g(ap.center, 'x') * L;
    center.position.y += (ap.center && ap.center.y || 0) * L * Math.min(amp, 1.2);
    center.position.z += g(ap.center, 'z') * L;
    const rot = (bone, o, k = 1) => { if (bone && o) bone.quaternion.multiply(qFromPYR(g(o, 'p') * k, g(o, 'y') * k, g(o, 'r') * k)); };
    rot(B['下半身'], ap.hips);
    // 上半身的旋转按 4:3:3 分给三节，弯得更自然；下半身扭了多少，上半身先抵消一部分，转胯时肩膀不会跟着甩
    if (ap.hips) rot(B['上半身'], { p: 0, y: -(ap.hips.y || 0) * 0.6, r: -(ap.hips.r || 0) * 0.5 });
    rot(B['上半身'], ap.spine, 0.4); rot(B['上半身1'], ap.spine, 0.3); rot(B['上半身2'], ap.spine, 0.3);
    rot(B['首'], ap.head, 0.4); rot(B['頭'], ap.head, 0.6);
    if (ap.shrug) for (const s of ['左', '右']) { const v = ap.shrug[s === '左' ? 'L' : 'R'] || 0; if (v && B[s + '肩']) B[s + '肩'].quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -v * D2R * (s === '左' ? 1 : -1))); }
    // 脚：IK 目标（地板以下不去）
    for (const [s, k] of [['左', 'footL'], ['右', 'footR']]) {
      const f = ap[k] || {}, ft = rig.feet[s];
      ft.ik.position.set(ft.rest.x + ft.sgn * clamp(g(f, 'x'), -0.08, 0.3) * L, ft.rest.y + Math.max(0, g(f, 'y')) * L, ft.rest.z + clamp(g(f, 'z'), -0.2, 0.3) * L);
      if (f.yaw) ft.ik.quaternion.multiply(qFromPYR(0, f.yaw * ft.sgn, 0));
    }
    // 手臂
    this.mesh.updateMatrixWorld(true);
    const tq = rig.torsoQuat(new THREE.Quaternion());
    // space: 'hips' 时手的位置按腰的方向算（鞠躬、弯腰时手自然垂向地面，不跟着胸口一起往后甩）
    const hq = rig.modelQuat(B['上半身'].parent, new THREE.Quaternion());
    for (const [s, k] of [['左', 'L'], ['右', 'R']]) {
      const a = ap[k] || NEUTRAL[k], arm = rig.arms[s];
      let hv = a.hand || H.down;
      if (amp < 1) hv = mix(H.down, hv, amp);
      const S = rig.modelPos(arm.upper, V());
      const local = V(hv[0] * arm.sgn, hv[1], hv[2]).multiplyScalar(arm.A);
      const fq = a.space === 'hips' ? hq : tq;
      const T = S.clone().add(local.applyQuaternion(fq));
      const pole = V(0.55 * arm.sgn, -0.45, -0.7).applyQuaternion(fq);
      rig.solveArm(s, T, pole, a.swivel || 0, a.palm || 0);
      rig.setWrist(s, a.wrist || {});
      const f = a.fingers || 'relax';
      if (Array.isArray(f)) this.setHandMix(s, f[0], f[1], f[2]); else rig.setHand(s, f);
    }
    if (ap.face) this.faceTarget = ap.face;
  }
  setHandMix(s, a, b, w) {
    const A = HANDS[a] || HANDS.relax, Bh = HANDS[b] || HANDS.relax;
    const h = { f: A.f.map((r, i) => r.map((v, j) => v + (Bh.f[i][j] - v) * w)), t: A.t.map((v, j) => v + (Bh.t[j] - v) * w) };
    this.rig.setHand(s, h);
  }

  /* ---------- 防穿模：手臂 ---------- */
  fixArms(dt) {
    const rig = this.rig, col = this.col;
    col.update();
    for (const s of ['左', '右']) {
      const st = rig.armState(s);
      const raw = col.armDepth(s, st);
      const c = this.corr[s];
      const wristQ = rig.modelQuat(rig.arms[s].wrist, new THREE.Quaternion());
      const baseT = st.W.clone(), basePole = st.E.clone().sub(st.S);
      const tryCorr = (sw, push) => {
        rig.solveArm(s, baseT.clone().add(push), basePole, sw);
        rig.setModelQuat(rig.arms[s].wrist, wristQ);       // 手的朝向保持修正前的样子
        return col.armDepth(s, rig.armState(s));
      };
      let target = { sw: 0, push: V() };
      if (raw.depth > 0.015) {
        let best = null;
        const pushes = [V()];
        if (raw.seg === 'fore' || raw.seg === 'hand') pushes.push(raw.normal.clone().multiplyScalar(raw.depth * 1.1), raw.normal.clone().multiplyScalar(raw.depth * 1.6));
        for (const push of pushes) for (const sw of [0, 12, -12, 25, -25, 40, -40, 55]) {
          const d = tryCorr(sw, push);
          const score = d.total + 0.003 * Math.abs(sw) + 0.05 * push.length();
          if (!best || score < best.score) best = { score, sw, push, d };
          if (d.depth < 0.01 && sw === 0) break;
        }
        // 还没完全出来：顺着新的方向再推一次
        if (best.d.depth > 0.015) {
          const push2 = best.push.clone().add(best.d.normal.clone().multiplyScalar(best.d.depth * 1.2));
          const d2 = tryCorr(best.sw, push2);
          if (d2.total < best.d.total) best = { score: 0, sw: best.sw, push: push2, d: d2 };
        }
        target = best;
        this.stats.fixes++;
        this.stats.worst = Math.max(this.stats.worst, best.d.depth);
      }
      // 平滑：需要修正时马上到位（不让人看到插进去），不需要了再慢慢放开
      const k = target.sw === 0 && target.push.lengthSq() === 0 ? 1 - Math.exp(-dt * 8) : 1;
      const nsw = c.sw + (target.sw - c.sw) * k, npush = c.push.clone().lerp(target.push, k);
      if (Math.abs(nsw) > 0.2 || npush.lengthSq() > 1e-6) {
        const d = tryCorr(nsw, npush);
        if (d.depth > 0.015 && k < 1) { c.sw = target.sw; c.push.copy(target.push); tryCorr(c.sw, c.push); } else { c.sw = nsw; c.push.copy(npush); }
      } else {
        c.sw = 0; c.push.set(0, 0, 0);
        tryCorr(0, V());
      }
      col.update();
    }
  }

  // 两条腿交叉了：把脚的 IK 目标往两边分开，再解一次
  fixLegs() {
    const d = this.col.legCross();
    if (d <= 0) return;
    const rig = this.rig;
    for (const s of ['左', '右']) { const ft = rig.feet[s]; ft.ik.position.x += ft.sgn * (d / 2 + 0.05); }
    this.mesh.updateMatrixWorld(true);
    this.ik.update();
    this.stats.fixes++;
  }

  /* ---------- 播放 ---------- */
  // plan: { bpm, items: [{ move, beats, mirror, amp, face } | { pose, beats } | { vmd, from, to, speed }], music? }
  load(plan) {
    const bpm = clamp(+plan.bpm || this.music && this.music.bpm || 120, 60, 200);
    const spb = 60 / bpm;
    const items = [];
    let t = 0;
    for (const it of (plan.items || []).slice(0, 200)) {
      let dur, src;
      if (it.vmd && this.vmds.has(it.vmd)) {
        const clip = this.vmds.get(it.vmd);
        const from = clamp(+it.from || 0, 0, clip.duration), to = clamp(it.to === undefined ? clip.duration : +it.to, from + 0.2, clip.duration);
        const speed = clamp(+it.speed || 1, 0.5, 2);
        dur = (to - from) / speed; src = { kind: 'vmd', clip, from, speed, name: it.vmd };
      } else if (it.pose) {
        dur = clamp(+it.beats || 2, 1, 16) * spb; src = { kind: 'pose', ap: poseToAP(it.pose), bounce: it.pose.bounce !== false };
      } else {
        const name = MOVES[it.move] ? it.move : 'groove';
        dur = clamp(+it.beats || MOVES[name].beats, 1, 32) * spb;
        src = { kind: 'move', name, mirror: !!it.mirror, amp: clamp(it.amp === undefined ? 1 : +it.amp, 0.4, 1.3) };
      }
      items.push({ start: t, dur, src, face: FACE_MORPHS[it.face] ? it.face : null, sing: !!it.sing, label: it.vmd || it.move || '自定义姿势' });
      t += dur;
    }
    // 有音乐、舞比歌短：在最后一段之前用律动补齐
    const musicLen = this.music ? this.music.duration - (this.music.offset || 0) : 0;
    if (this.music && plan.withMusic !== false && musicLen > t + 1 && items.length) {
      const last = items.pop(); t = last.start;
      const gap = musicLen - t - last.dur;
      const beatsGap = Math.max(2, Math.round(gap / spb / 2) * 2);
      items.push({ start: t, dur: beatsGap * spb, src: { kind: 'move', name: 'groove', mirror: false, amp: 1 }, face: 'happy', label: 'groove' });
      t += beatsGap * spb; last.start = t; items.push(last); t += last.dur;
    }
    this.items = items; this.bpm = bpm; this.total = t; this.plan = plan;
    return { total: t, count: items.length };
  }

  play(useMusic = true) {
    if (!this.items.length) return;
    this.stop(false);
    this.playing = true; this.t = 0; this.idx = -1; this.stats = { fixes: 0, frames: 0, worst: 0 };
    this.fromSnap = this.snapshot(new Float32Array(this.snapA.length)); this.blendT = 0;
    if (useMusic && this.music && this.plan.withMusic !== false) {
      const ctx = this.audioCtx;
      const src = ctx.createBufferSource(); src.buffer = this.music.buffer;
      src.connect(this.analyser); this.analyser.connect(ctx.destination);
      this.musicStart = ctx.currentTime + 0.05; src.start(this.musicStart);
      this.musicSrc = src;
    } else this.musicStart = null;
    this.playStart = performance.now();
  }
  stop(toIdle = true) {
    if (this.musicSrc) { try { this.musicSrc.stop(); } catch (e) {} this.musicSrc = null; }
    if (this.playing && toIdle) { this.fromSnap = this.snapshot(new Float32Array(this.snapA.length)); this.blendT = 0; }
    this.playing = false; this.idx = -1;
  }

  /* ---------- 音乐 ---------- */
  async setMusic(arrayBuffer, name) {
    if (!this.audioCtx) { this.audioCtx = new AudioContext(); this.analyser = this.audioCtx.createAnalyser(); this.analyser.fftSize = 1024; }
    const buffer = await this.audioCtx.decodeAudioData(arrayBuffer.slice(0));
    const info = analyzeBeats(buffer);
    this.music = { buffer, name, duration: buffer.duration, bpm: info.bpm, offset: info.offset };
    return { name, duration: buffer.duration, bpm: info.bpm, offset: info.offset };
  }
  clearMusic() { this.stop(); this.music = null; }

  /* ---------- vmd ---------- */
  addVmd(id, arrayBuffer) {
    const vmd = this.parser.parseVmd(arrayBuffer, true);
    const clip = this.loader.animationBuilder.build(vmd, this.mesh);
    this.vmds.set(id, clip);
    return { id, duration: clip.duration };
  }
  sampleVmd(src, local) {
    const action = this.mixer.clipAction(src.clip);
    if (!action.isRunning()) { this.mixer.stopAllAction(); action.play(); }
    this.rig.resetPose();
    action.time = src.from + local * src.speed;
    this.mixer.update(0);
  }

  /* ---------- 每一帧 ---------- */
  poseFrame(time, dt) {
    let ap = null, it = null;
    if (this.playing) {
      let i = this.items.findIndex((x) => time >= x.start && time < x.start + x.dur);
      if (time < 0) i = -1;
      if (time >= this.total) i = -2;
      if (i === -2) { this.stop(); if (this.api.done) this.api.done(this.stats); }
      else if (i >= 0) {
        if (i !== this.idx) {
          if (this.idx !== -1 || this.blendT >= 0.35) { this.fromSnap = this.snapshot(new Float32Array(this.snapA.length)); this.blendT = 0; }
          this.idx = i;
          if (this.api.status) this.api.status({ index: i, label: this.items[i].label, t: time, total: this.total });
        }
        it = this.items[i];
      }
    }
    const spb = 60 / this.bpm;
    if (it) {
      const local = time - it.start;
      const src = it.src;
      if (src.kind === 'vmd') { this.sampleVmd(src, local); if (it.face) this.faceTarget = it.face; }
      else {
        if (this.mixer) this.mixer.stopAllAction();
        if (src.kind === 'move') ap = evalMove(src.name, local / spb, { mirror: src.mirror });
        else {
          ap = src.ap;
          if (src.bounce) { const g = evalMove('groove', local / spb); ap = { ...ap, center: { ...(ap.center || {}), y: (g.center.y || 0) * 0.6 + (ap.center && ap.center.y || 0) } }; }
          // 自定义姿势：从上一个姿势过渡过来
          const k = sm(clamp(local / Math.min(0.6, it.dur * 0.4), 0, 1));
          if (k < 1 && this._lastAP) ap = mix(this._lastAP, ap, k);
        }
        this.applyAP(ap, src.amp || 1);
        if (it.face) this.faceTarget = it.face;
      }
    } else {
      if (this.mixer) this.mixer.stopAllAction();
      ap = evalMove('stand', (performance.now() / 1000) / 0.9);
      this.applyAP(ap, 1);
    }
    if (ap && (!it || it.src.kind === 'move')) this._lastAP = ap;
    // 和上一段的衔接：从切换那一刻的姿势平滑过渡
    if (this.fromSnap) {
      this.blendT += dt;
      const w = sm(clamp(this.blendT / 0.45, 0, 1));
      if (w < 1) { const cur = this.snapshot(this.snapA); this.applySnap(cur, this.fromSnap, w); }
      else this.fromSnap = null;
    }
    for (const b of this.grantBones) b.quaternion.copy(this.rig.rest.get(b).q);
    // IK（腿）→ 腿交叉检查 → 手臂防穿模 → 付与 → 物理
    this.mesh.updateMatrixWorld(true);
    this.ik.update();
    if (this.clipFix) { this.col.update(); this.fixLegs(); this.fixArms(dt); }
    this.grant.update();
    this.mesh.updateMatrixWorld(true);
    this.physics.update(dt);
    this.stats.frames++;
    this.sing = it && it.sing;
  }

  updateFace(dt) {
    const mesh = this.mesh, dict = mesh.morphTargetDictionary, inf = mesh.morphTargetInfluences;
    const target = FACE_MORPHS[this.faceTarget] || {};
    const k = 1 - Math.exp(-dt * 10);
    const names = new Set([...Object.keys(this.faceNow), ...Object.keys(target)]);
    for (const n of names) {
      const v = (this.faceNow[n] || 0) + ((target[n] || 0) - (this.faceNow[n] || 0)) * k;
      this.faceNow[n] = v;
      if (dict[n] !== undefined) inf[dict[n]] = v;
    }
    // 眨眼
    this.blinkT -= dt;
    if (this.blinkT < 0) { this.blink = 0.14; this.blinkT = 2.2 + Math.random() * 3.5; }
    let b = 0;
    if (this.blink > 0) { this.blink -= dt; b = Math.sin(Math.PI * clamp(1 - this.blink / 0.14, 0, 1)); }
    if (dict['まばたき'] !== undefined) inf[dict['まばたき']] = EYE_CLOSED.has(this.faceTarget) ? 0 : b;
    // 跟着歌张嘴
    let m = 0;
    if (this.sing && this.analyser) {
      const arr = this._fa || (this._fa = new Uint8Array(this.analyser.frequencyBinCount));
      this.analyser.getByteFrequencyData(arr);
      let s = 0; for (let i = 6; i < 70; i++) s += arr[i];
      m = clamp((s / 64 / 255 - 0.25) * 2.2, 0, 0.7);
    }
    this.mouth += (m - this.mouth) * (1 - Math.exp(-dt * 18));
    if (dict['あ'] !== undefined) inf[dict['あ']] = Math.max(this.faceNow['あ'] || 0, this.mouth);
  }

  frame(fixedDt) {
    const now = performance.now();
    const dt = fixedDt || Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.playing && this.musicStart == null) this.t += dt;
    // 跟着音乐时，第 0 拍对齐歌里的第一拍；之前的一小段先站着
    const time = this.playing ? (this.musicStart != null ? this.audioCtx.currentTime - this.musicStart - (this.music.offset || 0) : this.t) : 0;
    this.poseFrame(time, dt);
    this.updateFace(dt);
    this.effect.render(this.scene, this.camera);
  }
}

window.StageApp = { Stage, MOVES, FACE_NAMES, poseToAP };
