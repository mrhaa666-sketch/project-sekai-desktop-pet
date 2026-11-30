// 骨骼操作：把“抽象姿势”（手放在哪、身体转多少、脚踩在哪）换算成 MMD 骨骼的旋转和位置。
// 约定（按这个模型的静止姿势量出来的）：+X 是她的左边，+Y 向上，+Z 是她面朝的方向。
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180;
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _v = V(), _v2 = V();

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// 欧拉角（度）→ 四元数：pitch 前倾为正（绕 +X），yaw 向她的左边转为正（绕 +Y），roll 向她的右边歪为正（绕 +Z）
export function qFromPYR(p = 0, y = 0, r = 0, out = new THREE.Quaternion()) {
  const e = new THREE.Euler(p * D2R, y * D2R, r * D2R, 'YXZ');
  return out.setFromEuler(e);
}

// 用“主方向 + 次方向”建立一个坐标系（列向量：a, b, a×b）
function frame(a, b, out = new THREE.Quaternion()) {
  const x = a.clone().normalize();
  const y = b.clone().sub(x.clone().multiplyScalar(b.dot(x))).normalize();
  const z = V().crossVectors(x, y);
  _m.makeBasis(x, y, z);
  return out.setFromRotationMatrix(_m);
}

// 把 q 分成“绕 axis 的扭转”和“其余的摆动”：q = swing * twist
function swingTwist(q, axis) {
  const p = V(q.x, q.y, q.z);
  const proj = axis.clone().multiplyScalar(p.dot(axis));
  const twist = new THREE.Quaternion(proj.x, proj.y, proj.z, q.w);
  if (twist.lengthSq() < 1e-12) twist.set(0, 0, 0, 1); else twist.normalize();
  const swing = q.clone().multiply(twist.clone().invert());
  return { swing, twist };
}

// 手型：每根手指三个关节弯曲多少度（食指、中指、无名指、小指），拇指另算
export const HANDS = {
  relax: { f: [[12, 18, 12], [14, 20, 14], [16, 22, 15], [18, 24, 16]], t: [8, 10, 8] },
  open: { f: [[3, 3, 2], [3, 3, 2], [3, 3, 2], [4, 4, 3]], t: [0, 0, 0] },
  fist: { f: [[80, 95, 60], [82, 95, 60], [84, 95, 60], [86, 95, 60]], t: [25, 35, 30] },
  point: { f: [[2, 2, 2], [82, 95, 60], [84, 95, 60], [86, 95, 60]], t: [25, 35, 30] },
  peace: { f: [[2, 2, 2], [2, 2, 2], [84, 95, 60], [86, 95, 60]], t: [28, 38, 30] },
  heart: { f: [[38, 42, 30], [40, 45, 32], [44, 48, 34], [48, 50, 36]], t: [5, 12, 10] },
  thumb: { f: [[82, 95, 60], [84, 95, 60], [86, 95, 60], [88, 95, 60]], t: [-8, -5, 0] },
  cup: { f: [[25, 30, 20], [25, 30, 20], [25, 30, 20], [25, 30, 20]], t: [10, 15, 10] },
};
const FINGERS = ['人指', '中指', '薬指', '小指'];

export class Rig {
  constructor(mesh) {
    this.mesh = mesh;
    const B = this.B = {};
    for (const b of mesh.skeleton.bones) B[b.name] = b;
    this.rest = new Map();
    for (const b of mesh.skeleton.bones) this.rest.set(b, { p: b.position.clone(), q: b.quaternion.clone() });
    mesh.updateMatrixWorld(true);
    const wp = (n) => { const v = V(); B[n].getWorldPosition(v); return v; };
    this.wp = wp;
    this.L = wp('左足').distanceTo(wp('左ひざ')) + wp('左ひざ').distanceTo(wp('左足首'));   // 腿长
    this.hipY = wp('センター').y;
    this.arms = {};
    for (const [side, sgn] of [['左', 1], ['右', -1]]) {
      const S = wp(side + '腕'), E = wp(side + 'ひじ'), W = wp(side + '手首');
      const tip = B[side + '中指先'] ? wp(side + '中指先') : W.clone();
      const a = S.distanceTo(E), b = E.distanceTo(W);
      const u0 = E.clone().sub(S).normalize(), v0 = W.clone().sub(E).normalize();
      const F = V(0, 0, 1);
      const n0 = V().crossVectors(u0, F).normalize();
      // 手指：每节手指的弯曲轴（手指方向 × 手心方向）
      const fingers = [];
      const palmN = V(0, -1, 0);
      for (let i = 0; i < 4; i++) {
        const chain = [1, 2, 3].map((k) => B[side + FINGERS[i] + '１２３'[k - 1]]).filter(Boolean);
        const axes = chain.map((bn, k) => {
          const p0 = V(); bn.getWorldPosition(p0);
          const nxt = k + 1 < chain.length ? chain[k + 1] : (B[side + FINGERS[i] + '先'] || null);
          const p1 = V(); if (nxt) nxt.getWorldPosition(p1); else p1.copy(p0).add(v0);
          return V().crossVectors(p1.sub(p0).normalize(), palmN).normalize();
        });
        fingers.push({ chain, axes });
      }
      const thumbChain = ['０', '１', '２'].map((k) => B[side + '親指' + k]).filter(Boolean);
      const thumbAxes = thumbChain.map((bn, k) => {
        const p0 = V(); bn.getWorldPosition(p0);
        const nxt = k + 1 < thumbChain.length ? thumbChain[k + 1] : B[side + '親指先'];
        const p1 = V(); if (nxt) nxt.getWorldPosition(p1); else p1.copy(p0).add(v0);
        const d = p1.sub(p0).normalize();
        // 拇指往手心中间收：轴取 (拇指方向 × 指向中指根部的方向) 的法向
        const mid = wp(side + '中指１').sub(p0).normalize();
        const ax = V().crossVectors(d, mid);
        return ax.lengthSq() > 1e-6 ? ax.normalize() : V(0, 0, sgn);
      });
      this.arms[side] = {
        side, sgn, a, b, u0, v0, n0, A: a + b, handLen: W.distanceTo(tip),
        upper: B[side + '腕'], twistU: B[side + '腕捩'], elbow: B[side + 'ひじ'], twistF: B[side + '手捩'], wrist: B[side + '手首'], tipBone: B[side + '中指先'] || B[side + '手首'],
        shoulder: B[side + '肩'], fingers, thumb: { chain: thumbChain, axes: thumbAxes },
        restS: S, restE: E, restW: W,
      };
    }
    this.feet = {};
    for (const [side, sgn] of [['左', 1], ['右', -1]]) {
      const ik = B[side + '足ＩＫ'];
      this.feet[side] = { sgn, ik, rest: ik.position.clone() };
    }
  }

  resetPose() {
    for (const [b, r] of this.rest) { b.position.copy(r.p); b.quaternion.copy(r.q); }
  }

  // 一根骨头在“模型空间”里的旋转（不含模型本身的摆放）
  modelQuat(bone, out = new THREE.Quaternion()) {
    out.set(0, 0, 0, 1);
    const chain = [];
    for (let b = bone; b && b !== this.mesh; b = b.parent) chain.push(b);
    for (let i = chain.length - 1; i >= 0; i--) out.multiply(chain[i].quaternion);
    return out;
  }
  modelPos(bone, out = V()) {
    bone.updateWorldMatrix(true, false);
    out.setFromMatrixPosition(bone.matrixWorld);
    return this.mesh.worldToLocal(out);
  }

  // 设定一根骨头在模型空间里的旋转（换算成相对父骨头的局部旋转）
  setModelQuat(bone, qModel) {
    const parentQ = this.modelQuat(bone.parent, _q2);
    bone.quaternion.copy(parentQ.invert().multiply(qModel));
  }

  // 两节骨的手臂：肩 S、手腕目标 T、肘的朝向 pole（模型空间），swivel 是绕 S→T 再转的角度
  solveArm(side, T, pole, swivelDeg = 0, palm = 0) {
    const arm = this.arms[side];
    this.mesh.updateMatrixWorld(true);
    const S = this.modelPos(arm.upper, V());
    const toT = T.clone().sub(S);
    let d = toT.length();
    const dir = d > 1e-6 ? toT.divideScalar(d) : arm.u0.clone();
    d = clamp(d, Math.abs(arm.a - arm.b) + 0.05, arm.A * 0.995);
    const cosA = clamp((arm.a * arm.a + d * d - arm.b * arm.b) / (2 * arm.a * d), -1, 1);
    const sinA = Math.sqrt(1 - cosA * cosA);
    let perp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
    if (perp.lengthSq() < 1e-8) perp = V(0, -1, 0).sub(dir.clone().multiplyScalar(-dir.y));
    perp.normalize();
    if (swivelDeg) perp.applyAxisAngle(dir, swivelDeg * D2R * arm.sgn);
    const E = S.clone().add(dir.clone().multiplyScalar(arm.a * cosA)).add(perp.clone().multiplyScalar(arm.a * sinA));
    const Wp = S.clone().add(dir.clone().multiplyScalar(d));
    const u = E.clone().sub(S).normalize(), v = Wp.clone().sub(E).normalize();
    let n = V().crossVectors(u, v);
    if (n.lengthSq() < 1e-8) n = V().crossVectors(u, V(0, 0, 1));
    n.normalize();
    // 肘只能往前弯：如果弯曲平面法线和“自然方向”相反，就翻过来（肘的位置不变，只是手臂的扭转取自然的那一种）
    const Qu = frame(u, n).multiply(frame(arm.u0, arm.n0).invert());
    const Qf = frame(v, n).multiply(frame(arm.v0, arm.n0).invert());
    if (palm) Qf.premultiply(_q.setFromAxisAngle(v, palm * D2R * arm.sgn));
    // 上臂：摆动给“腕”，扭转给“腕捩”
    const parentQ = this.modelQuat(arm.upper.parent, new THREE.Quaternion());
    const localU = parentQ.clone().invert().multiply(Qu);
    const st = swingTwist(localU, arm.u0);
    arm.upper.quaternion.copy(st.swing);
    if (arm.twistU) arm.twistU.quaternion.copy(st.twist); else arm.upper.quaternion.copy(localU);
    // 前臂：相对上臂（腕捩之后）的旋转，摆动给“ひじ”，扭转给“手捩”
    const localF = Qu.clone().invert().multiply(Qf);
    const sf = swingTwist(localF, arm.v0);
    arm.elbow.quaternion.copy(sf.swing);
    if (arm.twistF) arm.twistF.quaternion.copy(sf.twist); else arm.elbow.quaternion.copy(localF);
    return { S, E, W: Wp, dir, perp };
  }

  setWrist(side, w = {}) {
    const arm = this.arms[side];
    const q = new THREE.Quaternion();
    if (w.bend) q.multiply(_q.setFromAxisAngle(arm.n0, (w.bend || 0) * D2R));
    if (w.side) q.multiply(_q.setFromAxisAngle(V().crossVectors(arm.v0, arm.n0).normalize(), (w.side || 0) * D2R * arm.sgn));
    if (w.twist) q.multiply(_q.setFromAxisAngle(arm.v0, (w.twist || 0) * D2R * arm.sgn));
    arm.wrist.quaternion.copy(q);
  }

  setHand(side, shape = 'relax', k = 1) {
    const arm = this.arms[side];
    const h = typeof shape === 'string' ? (HANDS[shape] || HANDS.relax) : shape;
    arm.fingers.forEach((fg, i) => fg.chain.forEach((bn, j) => bn.quaternion.setFromAxisAngle(fg.axes[j], (h.f[i][j] || 0) * D2R * k)));
    arm.thumb.chain.forEach((bn, j) => bn.quaternion.setFromAxisAngle(arm.thumb.axes[j], (h.t[j] || 0) * D2R * k));
  }

  // 现在的手腕、肘、指尖位置（模型空间）
  armState(side) {
    const arm = this.arms[side];
    this.mesh.updateMatrixWorld(true);
    return {
      S: this.modelPos(arm.upper, V()), E: this.modelPos(arm.elbow, V()), W: this.modelPos(arm.wrist, V()), H: this.modelPos(arm.tipBone, V()),
    };
  }

  // 上半身（胸）在模型空间里的旋转：手的位置按这个方向来算，转身时手跟着转
  torsoQuat(out = new THREE.Quaternion()) {
    return this.modelQuat(this.B['上半身2'] || this.B['上半身'], out);
  }
}

export { V, D2R, frame, swingTwist };
