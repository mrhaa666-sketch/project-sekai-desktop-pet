// 手写的舞步库。每个舞步是“拍子 → 抽象姿势”的函数，跟着 BPM 走，能循环、能左右镜像。
// 抽象姿势（AP）的单位：
//   手的位置 hand:[x, y, z] 以肩关节为原点、以手臂全长为 1；x 往身体外侧为正（左右手各自的外侧），y 向上，z 向前
//   center / foot 的位移以腿长为 1；foot 的 x 往外侧为正
//   角度都是度：pitch 前倾为正，yaw 往她的左边转为正，roll 往她的右边歪为正
// 字段：root{yaw,x,z} center{x,y,z} hips{p,y,r} spine{p,y,r} head{p,y,r} shrug{L,R}
//       L/R{hand, swivel, palm, wrist{bend,side,twist}, fingers} footL/footR{x,y,z,yaw} face

const TAU = Math.PI * 2;
const sm = (t) => t * t * (3 - 2 * t);                    // smoothstep
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ph = (b, period) => ((b % period) + period) % period;
// 每拍落下一次的弹动（拍点上最低）
const dip = (b, k = 0.022) => -k * (0.5 + 0.5 * Math.cos(TAU * b));
const pulse = (b, at, w = 0.16) => Math.exp(-(((b - at) / w) ** 2));

// 两个姿势之间插值（数字线性插值，字符串在中间切换；手型字符串变成 [a, b, w] 交给舞台去混合）
export function mix(a, b, t) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t);
  if (Array.isArray(a) && Array.isArray(b) && typeof a[0] === 'number') return a.map((v, i) => lerp(v, b[i] ?? v, t));
  if (typeof a === 'string' || typeof b === 'string' || Array.isArray(a) || Array.isArray(b)) {
    if (a === b) return a;
    const sa = Array.isArray(a) ? a[0] : a, sb = Array.isArray(b) ? b[1] : b;
    return t <= 0 ? a : t >= 1 ? b : [sa, sb, t];
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mix(a[k], b[k], t);
    return o;
  }
  return t < 0.5 ? a : b;
}
// 关键帧：[[拍, 姿势], ...]，相邻两帧之间用 smoothstep
export function keys(b, list) {
  if (b <= list[0][0]) return list[0][1];
  for (let i = 0; i < list.length - 1; i++) {
    const [t0, p0] = list[i], [t1, p1] = list[i + 1];
    if (b <= t1) return mix(p0, p1, sm(cl((b - t0) / (t1 - t0 || 1))));
  }
  return list[list.length - 1][1];
}
const merge = (...ps) => ps.reduce((o, p) => mergeDeep(o, p), {});
function mergeDeep(a, b) {
  const o = { ...a };
  for (const [k, v] of Object.entries(b || {})) o[k] = v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? mergeDeep(a[k], v) : v;
  return o;
}

// 常用的手的位置
export const H = {
  down: [0.2, -0.96, 0.1],          // 自然垂下
  hip: [0.1, -0.55, -0.06],         // 叉腰
  chest: [-0.12, -0.25, 0.42],      // 胸前
  clap: [-0.19, -0.27, 0.5],        // 拍手（两手在身体中线碰到）
  heart: [-0.07, -0.2, 0.5],        // 比心（指尖碰在一起）
  up: [0.22, 0.86, 0.18],           // 举高
  side: [0.95, -0.1, 0.12],         // 平举到旁边
  front: [0.05, -0.05, 0.9],        // 往前伸
  cheek: [-0.12, 0.33, 0.34],       // 脸旁（比 V）
  heartChest: [-0.21, -0.27, 0.24], // 手按胸口
};
const HIP = { hand: H.hip, swivel: 55, wrist: { bend: -25 }, fingers: 'cup' };
const DOWN = { hand: H.down, swivel: 0, fingers: 'relax' };

export const NEUTRAL = { L: DOWN, R: DOWN, footL: { x: 0, y: 0, z: 0 }, footR: { x: 0, y: 0, z: 0 } };

export const MOVES = {
  stand: {
    beats: 4, desc: '站着轻轻呼吸（不跳舞时、开场和结尾用）', f: (b) => ({
      center: { y: -0.004 * (1 + Math.sin(TAU * b / 4)) }, spine: { p: 1 + 0.8 * Math.sin(TAU * b / 4) }, head: { p: 2, r: 1.5 * Math.sin(TAU * b / 8) },
      L: { ...DOWN, hand: [0.22, -0.95, 0.1] }, R: { ...DOWN, hand: [0.22, -0.95, 0.1] }, face: 'smile',
    }),
  },
  groove: {
    beats: 2, desc: '原地跟着节奏弹动、轻轻左右摇（最基础的律动，可以多用来衔接）', f: (b) => {
      const s = Math.sin(Math.PI * b);
      return {
        center: { x: 0.03 * s, y: dip(b) }, hips: { r: -5 * s }, spine: { r: 3 * s, p: 3 }, head: { r: 4 * s, p: 4 * pulse(ph(b, 1), 0, 0.25) },
        L: { hand: [0.24, -0.82, 0.3 + 0.08 * s], swivel: 10, fingers: 'relax' }, R: { hand: [0.24, -0.82, 0.3 - 0.08 * s], swivel: 10, fingers: 'relax' },
      };
    },
  },
  step_touch: {
    beats: 4, desc: '左右踏步并脚，并脚时拍手（很像偶像舞的基础步）', f: (b) => {
      const w = Math.sin(Math.PI * b / 2);                     // 重心：正 = 她的左边
      const travelL = Math.max(0, Math.cos(Math.PI * b / 2)), travelR = Math.max(0, -Math.cos(Math.PI * b / 2));
      const c = Math.max(pulse(b, 1), pulse(b, 3));
      const open = [0.12, -0.5, 0.42];
      return {
        center: { x: 0.06 * w, y: dip(b, 0.025) }, hips: { r: -6 * w, y: 4 * w }, spine: { r: 4 * w, p: 4 }, head: { r: 5 * w, y: -6 * w },
        footL: { x: 0.12 * Math.max(0, w) - 0.03 * Math.max(0, -w), y: 0.05 * travelL * (1 - Math.abs(w)) * 2, z: 0 },
        footR: { x: 0.12 * Math.max(0, -w) - 0.03 * Math.max(0, w), y: 0.05 * travelR * (1 - Math.abs(w)) * 2, z: 0 },
        L: { hand: mix(open, H.clap, c), swivel: 15, palm: 70 * c, fingers: c > 0.5 ? 'open' : 'relax' },
        R: { hand: mix(open, H.clap, c), swivel: 15, palm: 70 * c, fingers: c > 0.5 ? 'open' : 'relax' },
        face: 'happy',
      };
    },
  },
  clap_bounce: {
    beats: 2, desc: '弹动着每拍拍一次手（热场、副歌前）', f: (b) => {
      const c = Math.max(pulse(ph(b, 1), 0), pulse(ph(b, 1), 1));
      const open = [0.1, -0.42, 0.45];
      return {
        center: { y: dip(b, 0.03) }, spine: { p: 5 + 3 * c }, head: { p: 4 * c },
        L: { hand: mix(open, H.clap, c), swivel: 12, palm: 70 * c, fingers: 'open' }, R: { hand: mix(open, H.clap, c), swivel: 12, palm: 70 * c, fingers: 'open' },
        face: 'happy',
      };
    },
  },
  wave_hi: {
    beats: 4, desc: '右手举到头旁边挥手打招呼，左手叉腰', f: (b) => {
      const s = Math.sin(TAU * b);
      return {
        center: { x: -0.02, y: dip(b, 0.015) }, hips: { r: 4 }, spine: { r: -4, y: -5 }, head: { r: -6 + 2 * s, y: -5 },
        R: { hand: [0.42, 0.3, 0.3], swivel: 20, palm: 85, wrist: { side: 28 * s }, fingers: 'open' },
        L: HIP, face: 'smile',
      };
    },
  },
  point_up: {
    beats: 4, desc: '右手指向斜上方，再从身前指到斜下方（迪斯科风，很有气势）', f: (b) => {
      const up = { R: { hand: [0.42, 0.82, 0.28], swivel: 10, fingers: 'point', palm: 30 }, hips: { r: 7 }, spine: { r: -5, y: -8 }, head: { p: -12, y: -10 }, center: { x: -0.035 } };
      const down = { R: { hand: [-0.12, -0.62, 0.62], swivel: 20, fingers: 'point', palm: 30 }, hips: { r: -6 }, spine: { r: 5, y: 10, p: 8 }, head: { p: 12, y: 8 }, center: { x: 0.03 } };
      const p = keys(b, [[0, up], [1.4, up], [2, down], [3.4, down], [4, up]]);
      return merge(p, { center: { y: dip(b, 0.025) }, L: HIP, footR: { x: 0.05 * (0.5 - 0.5 * Math.cos(Math.PI * b / 2)) }, face: 'cool' });
    },
  },
  arm_wave: {
    beats: 4, desc: '双手举过头顶跟着节奏左右摇（演唱会里大家一起挥手）', f: (b) => {
      const s = Math.sin(Math.PI * b / 2);
      return {
        center: { x: 0.04 * s, y: dip(b, 0.015) }, hips: { r: -5 * s }, spine: { r: 8 * s }, head: { r: 6 * s, p: -8 },
        L: { hand: [0.2 - 0.18 * s, 0.82, 0.16], swivel: -10, palm: 60, fingers: 'open' },
        R: { hand: [0.2 + 0.18 * s, 0.82, 0.16], swivel: -10, palm: 60, fingers: 'open' },
        face: 'happy',
      };
    },
  },
  hip_sway: {
    beats: 4, desc: '双手叉腰，左右扭胯', f: (b) => {
      const s = Math.sin(Math.PI * b / 2);
      return {
        center: { x: 0.05 * s, y: dip(b, 0.02) - 0.01 }, hips: { r: -9 * s, y: 6 * s }, spine: { r: 6 * s }, head: { r: 4 * s, y: -4 * s },
        L: HIP, R: HIP, footL: { x: 0.04 }, footR: { x: 0.04 }, face: 'wink',
      };
    },
  },
  heart: {
    beats: 4, desc: '双手在胸前比一个心，跟着拍子往前送', f: (b) => {
      const open = { L: { hand: [0.1, -0.5, 0.35], swivel: 15 }, R: { hand: [0.1, -0.5, 0.35], swivel: 15 } };
      const hrt = { L: { hand: H.heart, swivel: 20, palm: 40, wrist: { bend: 20 }, fingers: 'heart' }, R: { hand: H.heart, swivel: 20, palm: 40, wrist: { bend: 20 }, fingers: 'heart' } };
      const p = keys(b, [[0, open], [0.8, hrt], [3.2, hrt], [4, open]]);
      const push = 0.06 * pulse(ph(b, 1), 0.5, 0.25) * (b > 0.8 && b < 3.2 ? 1 : 0);
      if (p.L.hand) { p.L = { ...p.L, hand: [p.L.hand[0], p.L.hand[1], p.L.hand[2] + push] }; p.R = { ...p.R, hand: [p.R.hand[0], p.R.hand[1], p.R.hand[2] + push] }; }
      return merge(p, { center: { y: dip(b, 0.015) }, spine: { p: 6 }, head: { r: 8, p: 5 }, face: 'shy' });
    },
  },
  peace: {
    beats: 4, desc: '在眼睛旁边比 V、眨一只眼（偶像的招牌动作）', f: (b) => {
      const rest = { R: { hand: [0.1, -0.5, 0.35], swivel: 15 } };
      const v = { R: { hand: H.cheek, swivel: 35, palm: 90, wrist: { bend: 10 }, fingers: 'peace' } };
      const p = keys(b, [[0, rest], [0.7, v], [3.3, v], [4, rest]]);
      return merge(p, { center: { x: -0.02, y: dip(b, 0.012) }, hips: { r: 5 }, spine: { r: -6, p: 4 }, head: { r: -10 }, L: HIP, face: 'wink_r' });
    },
  },
  kick: {
    beats: 4, desc: '左右脚轮流往前小踢，手一前一后打拳', f: (b) => {
      const kl = pulse(b, 1, 0.3), kr = pulse(b, 3, 0.3);
      return {
        center: { y: dip(b, 0.02), z: -0.01 }, spine: { p: 4, y: 8 * (kr - kl) }, head: { y: 4 * (kr - kl) },
        footL: { z: 0.17 * kl, y: 0.11 * kl, x: 0.01 }, footR: { z: 0.17 * kr, y: 0.11 * kr, x: 0.01 },
        L: { hand: mix([0.15, -0.45, 0.25], [0.0, -0.25, 0.75], kr), swivel: 20, fingers: 'fist' },
        R: { hand: mix([0.15, -0.45, 0.25], [0.0, -0.25, 0.75], kl), swivel: 20, fingers: 'fist' },
        face: 'happy',
      };
    },
  },
  spin: {
    beats: 4, desc: '原地转一圈（裙子会飘起来），转完正面停住', f: (b) => {
      const t = cl((b - 0.4) / 3.0);
      const open = [0.55, -0.55, 0.1];
      return {
        root: { yaw: 360 * sm(t) }, center: { y: -0.012 - 0.02 * Math.sin(Math.PI * t) },
        L: { hand: mix(H.down, open, Math.sin(Math.PI * t)), swivel: 5, fingers: 'open' }, R: { hand: mix(H.down, open, Math.sin(Math.PI * t)), swivel: 5, fingers: 'open' },
        head: { p: -4 * Math.sin(Math.PI * t) }, face: 'closed_happy',
      };
    },
  },
  jump: {
    beats: 2, desc: '小小地跳一下，双手握拳举起（高潮、欢呼）', f: (b) => {
      // 0.0–0.6 下蹲，0.6–1.4 起跳落下，1.4–2 起身
      const crouch = b < 0.7 ? sm(b / 0.7) : b < 1.4 ? 0 : sm(1 - (b - 1.4) / 0.6) * 0.6;
      const air = b >= 0.7 && b <= 1.4 ? Math.sin(Math.PI * (b - 0.7) / 0.7) : 0;
      const arms = cl(air * 1.5 + (b > 1.4 ? 1 - (b - 1.4) / 0.6 : 0) * 0.6);
      return {
        center: { y: -0.07 * crouch + 0.06 * air }, spine: { p: 10 * crouch - 6 * air }, head: { p: -8 * air },
        footL: { y: 0.06 * air, x: 0.02 }, footR: { y: 0.06 * air, x: 0.02 },
        L: { hand: mix([0.1, -0.6, 0.3], [0.28, 0.8, 0.2], arms), swivel: 10, fingers: 'fist' }, R: { hand: mix([0.1, -0.6, 0.3], [0.28, 0.8, 0.2], arms), swivel: 10, fingers: 'fist' },
        face: 'happy',
      };
    },
  },
  shimmy: {
    beats: 2, desc: '双手握拳在胸前，肩膀左右交替抖动', f: (b) => {
      const s = Math.sin(TAU * b);
      return {
        center: { y: dip(b, 0.015) }, spine: { y: 7 * s, p: 6 }, shrug: { L: 6 * Math.max(0, s), R: 6 * Math.max(0, -s) }, head: { r: -3 * s },
        L: { hand: [-0.02, -0.33, 0.42], swivel: 25, fingers: 'fist' }, R: { hand: [-0.02, -0.33, 0.42], swivel: 25, fingers: 'fist' },
        face: 'happy',
      };
    },
  },
  cross_open: {
    beats: 4, desc: '双臂在胸前交叉，再向两边大大地打开', f: (b) => {
      const cross = { L: { hand: [-0.3, -0.2, 0.55], swivel: 25, fingers: 'open' }, R: { hand: [-0.3, -0.32, 0.4], swivel: 25, fingers: 'open' }, spine: { p: 8 }, head: { p: 10 } };
      const open = { L: { hand: [0.92, 0.1, 0.22], swivel: 0, palm: 60, fingers: 'open' }, R: { hand: [0.92, 0.1, 0.22], swivel: 0, palm: 60, fingers: 'open' }, spine: { p: -4 }, head: { p: -10 } };
      return merge(keys(b, [[0, cross], [1.5, cross], [2.1, open], [3.6, open], [4, cross]]), { center: { y: dip(b, 0.015) }, face: 'cool' });
    },
  },
  bow: {
    beats: 4, desc: '双手放在身前，鞠一躬（结尾、谢幕）', f: (b) => {
      const up = { spine: { p: 2 }, head: { p: 0 }, center: { z: 0 } };
      const down = { spine: { p: 32 }, head: { p: 14 }, center: { z: -0.03 } };
      return merge(keys(b, [[0, up], [1.2, down], [2.6, down], [3.8, up]]), {
        L: { hand: [-0.12, -0.86, 0.34], swivel: 20, palm: 20, fingers: 'open', space: 'hips' }, R: { hand: [-0.12, -0.88, 0.28], swivel: 20, palm: 20, fingers: 'open', space: 'hips' }, face: 'closed_happy',
      });
    },
  },
  idol_finish: {
    beats: 4, desc: '收尾定格：右手高高指向天空，左手叉腰，眨眼', f: (b) => {
      const a = sm(cl(b / 0.8));
      return {
        center: { x: -0.025 * a, y: -0.01 * a }, hips: { r: 6 * a }, spine: { r: -6 * a, p: -2 }, head: { r: -8 * a, p: -6 * a },
        R: { hand: mix([0.1, -0.5, 0.35], [0.3, 0.9, 0.24], a), swivel: 5, palm: 30, fingers: a > 0.5 ? 'point' : 'relax' }, L: HIP,
        footR: { x: 0.05 * a, z: 0.02 * a }, face: 'wink_r',
      };
    },
  },
  sway_slow: {
    beats: 4, desc: '慢歌：手按在胸口，另一只手慢慢往前伸，身体缓缓摇', f: (b) => {
      const s = Math.sin(Math.PI * b / 2);
      return {
        center: { x: 0.03 * s, y: -0.008 }, hips: { r: -4 * s }, spine: { r: 3 * s, p: 3 }, head: { r: 6 * s, p: 4 },
        L: { hand: H.heartChest, swivel: 30, palm: 10, fingers: 'open' },
        R: { hand: [0.3 + 0.1 * s, -0.25 + 0.1 * s, 0.75], swivel: 15, palm: 70, fingers: 'open' },
        face: 'smile',
      };
    },
  },
  side_reach: {
    beats: 4, desc: '身体侧弯，右手往斜上方伸，再换左手（舒展）', f: (b) => {
      const r = { R: { hand: [0.75, 0.55, 0.12], swivel: 0, palm: 60, fingers: 'open' }, L: { hand: [-0.05, -0.4, 0.3], swivel: 15 }, spine: { r: -10 }, hips: { r: 6 }, center: { x: 0.03 }, head: { r: -8 } };
      const l = { L: { hand: [0.75, 0.55, 0.12], swivel: 0, palm: 60, fingers: 'open' }, R: { hand: [-0.05, -0.4, 0.3], swivel: 15 }, spine: { r: 10 }, hips: { r: -6 }, center: { x: -0.03 }, head: { r: 8 } };
      return merge(keys(b, [[0, r], [1.5, r], [2, l], [3.5, l], [4, r]]), { center: { y: dip(b, 0.012) }, face: 'smile' });
    },
  },
  jazz_hands: {
    beats: 2, desc: '双手张开在肩膀前抖动（俏皮、“锵锵～”）', f: (b) => {
      const s = Math.sin(TAU * b * 2);
      return {
        center: { y: dip(b, 0.02) }, spine: { p: 5 }, head: { r: 5 * Math.sin(Math.PI * b) },
        L: { hand: [0.32, 0.05, 0.42], swivel: 10, palm: 95, wrist: { twist: 20 * s }, fingers: 'open' },
        R: { hand: [0.32, 0.05, 0.42], swivel: 10, palm: 95, wrist: { twist: -20 * s }, fingers: 'open' },
        face: 'happy',
      };
    },
  },
};

// 左右镜像
export function mirrorAP(p) {
  const neg = (o, ks) => { if (!o) return o; const r = { ...o }; for (const k of ks) if (typeof r[k] === 'number') r[k] = -r[k]; return r; };
  const face = p.face === 'wink' ? 'wink_r' : p.face === 'wink_r' ? 'wink' : p.face;
  return {
    ...p, L: p.R, R: p.L, footL: p.footR, footR: p.footL,
    shrug: p.shrug ? { L: p.shrug.R, R: p.shrug.L } : undefined,
    root: neg(p.root, ['yaw', 'x']), center: neg(p.center, ['x']), hips: neg(p.hips, ['y', 'r']), spine: neg(p.spine, ['y', 'r']), head: neg(p.head, ['y', 'r']), face,
  };
}

export function evalMove(name, b, { mirror = false } = {}) {
  const m = MOVES[name] || MOVES.groove;
  let p = m.f(ph(b, m.beats));
  p = merge(NEUTRAL, p);
  return mirror ? mirrorAP(p) : p;
}
