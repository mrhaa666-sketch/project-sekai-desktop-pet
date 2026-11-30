// 防穿模：用模型自带的“跟随骨骼的刚体”（身体、头、腿、手臂的胶囊和球）当碰撞体，
// 每一帧检查手臂、腿有没有插进身体或另一条腿里；插进去了就把肘往外转、把手往外推，再重新解一次手臂。
import * as THREE from 'three';
import { V, clamp } from './rig.js';

const _a = V(), _b = V(), _c = V(), _d = V();

// 两条线段之间的最近点（返回距离，以及两边的最近点）
export function segSeg(p1, q1, p2, q2, outA, outB) {
  const d1 = _a.copy(q1).sub(p1), d2 = _b.copy(q2).sub(p2), r = _c.copy(p1).sub(p2);
  const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
  let s, t;
  if (a <= 1e-9 && e <= 1e-9) { s = t = 0; }
  else if (a <= 1e-9) { s = 0; t = clamp(f / e, 0, 1); }
  else {
    const c = d1.dot(r);
    if (e <= 1e-9) { t = 0; s = clamp(-c / a, 0, 1); }
    else {
      const b = d1.dot(d2), den = a * e - b * b;
      s = den !== 0 ? clamp((b * f - c * e) / den, 0, 1) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
    }
  }
  outA.copy(p1).addScaledVector(d1, s);
  outB.copy(p2).addScaledVector(d2, t);
  return outA.distanceTo(outB);
}

export class Colliders {
  constructor(rig) {
    this.rig = rig;
    const mesh = rig.mesh, bones = mesh.skeleton.bones;
    const rbs = (mesh.geometry.userData.MMD && mesh.geometry.userData.MMD.rigidBodies) || [];
    this.list = [];
    for (const r of rbs) {
      if (r.type !== 0) continue;                       // 只用跟随骨骼的那些（物理摆动的头发、裙子不算）
      const bone = bones[r.boneIndex];
      if (!bone || r.shapeType === 1) continue;          // 方盒很少见，跳过
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r.rotation[0], r.rotation[1], r.rotation[2]));
      const axis = V(0, 1, 0).applyQuaternion(q);
      const half = r.shapeType === 2 ? r.height / 2 : 0;
      // 刚体位置是相对骨头静止位置的偏移（静止时骨头没有旋转）
      const off = V(r.position[0], r.position[1], r.position[2]);
      const name = bone.name;
      const side = name.startsWith('左') ? '左' : name.startsWith('右') ? '右' : '';
      const part = /腕|ひじ|手首|肩/.test(name) ? 'arm' : /足|ひざ/.test(name) ? 'leg' : /頭|首/.test(name) ? 'head' : 'body';
      this.list.push({ name: r.name, bone, off, axis, half, r: r.width * 0.92, side, part, boneName: name, P: V(), Q: V() });
    }
    this.stats = { checks: 0, fixes: 0, maxDepth: 0 };
  }

  // 按骨骼现在的姿势更新每个碰撞体的位置
  update() {
    const rig = this.rig;
    rig.mesh.updateMatrixWorld(true);
    const q = new THREE.Quaternion();
    for (const c of this.list) {
      const center = rig.modelPos(c.bone, V());
      rig.modelQuat(c.bone, q);
      const o = c.off.clone().applyQuaternion(q);
      center.add(o);
      const ax = c.axis.clone().applyQuaternion(q);
      c.P.copy(center).addScaledVector(ax, -c.half);
      c.Q.copy(center).addScaledVector(ax, c.half);
    }
  }

  // 一条手臂（3 段：上臂后半、前臂、手）插进别处多深；返回 { depth, total, normal, seg }
  armDepth(side, st, ignoreOwnHand = true) {
    const other = side === '左' ? '右' : '左';
    const segs = [
      { p: st.S.clone().lerp(st.E, 0.45), q: st.E, r: 0.42, seg: 'upper' },
      { p: st.E, q: st.W, r: 0.40, seg: 'fore' },
      { p: st.W, q: st.H, r: 0.36, seg: 'hand' },
    ];
    let worst = { depth: 0, total: 0, normal: V(), seg: '' };
    const pa = V(), pb = V();
    for (const c of this.list) {
      if (c.side === side && c.part === 'arm') continue;                       // 自己这条手臂
      if (c.side === other && c.part === 'arm' && /手首/.test(c.boneName)) continue;   // 另一只手（拍手、比心时会碰到）
      if (c.side === other && c.part === 'arm' && /肩/.test(c.boneName)) continue;
      for (const s of segs) {
        // 上臂靠近肩膀的地方本来就贴着身体，胸口两侧的碰撞体只拿来管前臂和手
        if (s.seg === 'upper' && c.part === 'body' && /上半身2/.test(c.name)) continue;
        // 手可以碰到另一条手臂（交叉、比心时手搭在另一只手的前臂上），只管前臂和上臂不互相插进去
        if (s.seg === 'hand' && c.side === other && c.part === 'arm') continue;
        const dist = segSeg(s.p, s.q, c.P, c.Q, pa, pb);
        const depth = c.r + s.r - dist;
        if (depth > 0) {
          worst.total += depth;
          if (depth > worst.depth) {
            const n = pa.clone().sub(pb);
            if (n.lengthSq() < 1e-8) n.set(this.rig.arms[side].sgn, 0, 0.3);
            worst = { depth, total: worst.total, normal: n.normalize(), seg: s.seg, col: c.name };
          }
        }
      }
    }
    return worst;
  }

  // 腿：在下半身的坐标里，左膝、左脚踝要一直在右膝、右脚踝的左边，并且留出一点空隙（不让两条腿交叉、互相插进去）
  legCross() {
    const B = this.rig.B, rig = this.rig;
    const q = rig.modelQuat(B['下半身'], new THREE.Quaternion()).invert();
    const loc = (n) => rig.modelPos(B[n], V()).sub(rig.modelPos(B['下半身'], V())).applyQuaternion(q);
    const kneeGap = loc('左ひざ').x - loc('右ひざ').x, ankleGap = loc('左足首').x - loc('右足首').x;
    const need = this.rig.legGapMin || 0.9;
    return Math.max(0, need - kneeGap, need - ankleGap);
  }
}
