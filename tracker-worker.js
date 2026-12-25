// Finds the body in each camera frame, off the main thread. Nothing leaves this device.
let P = null, cv = null, make = null, own = null, eyes = null;
// average colour of each person's shirt: helps to tell two players apart. Only six numbers per person leave this function
function shirts(frame, ls) {
  try { const W = 160, H = Math.round(160 * frame.height / frame.width); cv = cv || new OffscreenCanvas(W, H); cv.width = W; cv.height = H; const k = cv.getContext('2d', { willReadFrequently: true }); k.drawImage(frame, 0, 0, W, H); const d = k.getImageData(0, 0, W, H).data;
    const px = (x, y, s) => { const p = Math.floor(x * W), q = Math.floor(y * H); if (p < 0 || q < 0 || p >= W || q >= H) return; const o = (q * W + p) * 4; s[0] += d[o]; s[1] += d[o + 1]; s[2] += d[o + 2]; s[3]++; };
    return ls.map(l => { const a = l[11], b = l[12], c = l[23], e = l[24], s = [0, 0, 0, 0], m = [0, 0, 0, 0]; for (const u of [.02, .08, .14, .20, .80, .86, .92, .98]) for (const w of [.10, .17, .24, .31, .38]) px((a.x + (b.x - a.x) * u) * (1 - w) + (c.x + (e.x - c.x) * u) * w, (a.y + (b.y - a.y) * u) * (1 - w) + (c.y + (e.y - c.y) * u) * w, s); for (const [i, j] of [[11, 13], [12, 14]]) for (const u of [.15, .25, .35, .45, .55, .65, .75]) px(l[i].x + (l[j].x - l[i].x) * u, l[i].y + (l[j].y - l[i].y) * u, m); if (s[3] < 10) return null; const S = [0, 1, 2].map(i => s[i] / s[3] / 255), A = m[3] > 4 ? [0, 1, 2].map(i => m[i] / m[3] / 255) : S; return [...S, ...A]; });
  } catch { return null; }
}
// one player's side of the picture. The size stays the same and the other side is blank, so the tracker keeps its lock when the dividing line moves
let hc = null; function half(f, [a, b]) { const W = f.width, H = f.height; if (!hc || hc.width !== W || hc.height !== H) hc = new OffscreenCanvas(W, H); const k = hc.getContext('2d'); k.fillStyle = '#777'; k.fillRect(0, 0, W, H); const x = Math.round(a * W), n = Math.round((b - a) * W); k.drawImage(f, x, 0, n, H, x, 0, n, H); return hc; }
onmessage = async e => {
  const d = e.data;
  if (d.init) { try {
    const m = await import(d.init + 'vision_bundle.mjs'), get = async n => { const r = await fetch(d.init + n); if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); };
    const [w, t] = await Promise.all([get(d.wasm), get(d.model)]), files = { wasmLoaderPath: d.init + 'vision_wasm_internal.js', wasmBinaryPath: URL.createObjectURL(new Blob([w], { type: 'application/wasm' })) };
    const mk = g => m.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: new Uint8Array(t.slice(0)), delegate: g }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: .5, minTrackingConfidence: .5 });
    eyes = async () => { const k = await import(d.init + 'face-model.js'); return m.FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: Uint8Array.from(atob(k.data), c => c.charCodeAt(0)), delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 1 }); };
    make = mk; P = await mk('CPU'); postMessage({ ready: 1 });
  } catch (x) { postMessage({ error: String(x && x.message || x) }); } return; }
  if (d.photo) { let l = null; try { if (typeof eyes === 'function') eyes = eyes(); const r = (await eyes).detect(d.photo); l = r.faceLandmarks[0] || null; } catch (x) { console.warn('face ' + (x && x.message || x)); } d.photo.close(); postMessage({ face: l, id: d.id }); return; }
  if (d.n) { try { await P.setOptions({ numPoses: d.n }); } catch { } return; }
  if (d.frame) { let r = null; try { if (d.box && !own) own = await make('CPU'); r = d.box ? own.detectForVideo(half(d.frame, d.box), d.t) : P.detectForVideo(d.frame, d.t); } catch { } const co = d.pair && r && r.landmarks.length ? shirts(d.frame, r.landmarks) : null; d.frame.close(); postMessage({ co, box: d.box, t: d.t, t0: d.t0, lm: r && r.landmarks || null, w: r && r.worldLandmarks || null }); }
};
