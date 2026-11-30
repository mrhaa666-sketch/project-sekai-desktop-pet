// 从音乐里估计 BPM 和第一拍的位置（本地计算）：
// 先算“起音强度”（每一小段的频谱比上一段多出来的能量），再看它多久重复一次。
export function analyzeBeats(buffer) {
  const sr = buffer.sampleRate, n = buffer.length;
  const ch0 = buffer.getChannelData(0), ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : ch0;
  // 降采样到约 11 kHz 的单声道
  const step = Math.max(1, Math.round(sr / 11025)), rate = sr / step;
  const len = Math.floor(n / step);
  const x = new Float32Array(len);
  for (let i = 0; i < len; i++) { const j = i * step; x[i] = (ch0[j] + ch1[j]) * 0.5; }
  // 起音强度：每 hop 个采样算一次分频段能量的正向变化
  const hop = 256, win = 512, frames = Math.floor((len - win) / hop);
  if (frames < 50) return { bpm: 120, offset: 0 };
  const bands = [[0, 4], [4, 12], [12, 40], [40, 128]];
  const prev = new Float32Array(bands.length);
  const onset = new Float32Array(frames);
  const re = new Float32Array(win), im = new Float32Array(win);
  const hann = new Float32Array(win); for (let i = 0; i < win; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / win);
  for (let f = 0; f < frames; f++) {
    const o = f * hop;
    for (let i = 0; i < win; i++) { re[i] = x[o + i] * hann[i]; im[i] = 0; }
    fft(re, im);
    let s = 0;
    for (let b = 0; b < bands.length; b++) {
      let e = 0; for (let k = bands[b][0]; k < bands[b][1]; k++) e += Math.sqrt(re[k] * re[k] + im[k] * im[k]);
      e = Math.log1p(e);
      s += Math.max(0, e - prev[b]); prev[b] = e;
    }
    onset[f] = s;
  }
  // 去掉缓慢变化的部分
  const m = new Float32Array(frames);
  for (let f = 0; f < frames; f++) { let a = 0, c = 0; for (let k = Math.max(0, f - 8); k < Math.min(frames, f + 9); k++) { a += onset[k]; c++; } m[f] = Math.max(0, onset[f] - a / c); }
  const fps = rate / hop;
  // 自相关：70–180 BPM，偏好 120 左右
  let best = 0, bestBpm = 120;
  for (let bpm = 70; bpm <= 180; bpm += 0.5) {
    const lag = fps * 60 / bpm;
    let s = 0;
    for (let f = 0; f + lag * 2 < frames; f++) {
      const a = m[f];
      if (!a) continue;
      s += a * (interp(m, f + lag) + 0.5 * interp(m, f + 2 * lag));
    }
    const w = Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.6) ** 2);
    if (s * w > best) { best = s * w; bestBpm = bpm; }
  }
  // 第一拍：在一拍的长度里找相位，让拍点上的起音最强
  const period = fps * 60 / bestBpm;
  let bp = 0, bs = -1;
  for (let p = 0; p < period; p += 0.5) {
    let s = 0; for (let t = p; t < frames; t += period) s += interp(m, t);
    if (s > bs) { bs = s; bp = p; }
  }
  return { bpm: Math.round(bestBpm * 2) / 2, offset: bp / fps };
}

function interp(a, t) { const i = Math.floor(t), f = t - i; return i + 1 < a.length ? a[i] * (1 - f) + a[i + 1] * f : 0; }

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const a = i + j, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}
