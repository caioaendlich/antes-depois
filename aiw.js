// Recorte em segundo plano: o modelo roda aqui para a tela nunca travar.
// 14/11/2026: modelo principal MODNet (Apache-2.0, feito para retrato: cabelo com transparência fina e roupa inteira).
// Se ele quase não achar pessoa (ex.: foto de corpo sem rosto), o modelo antigo (RMBG) recorta no lugar.
importScripts('ort.wasm.min.js');
ort.env.wasm.wasmPaths = self.location.href.replace(/[^/]*$/, '');
ort.env.wasm.numThreads = 1;
let partes = null, modnet = null, rmbg = null, RES = 1024, rmbgSize = 0, rmbgChunks = 0;

async function loadRmbg() {
  if (rmbg) return rmbg;
  const buf = new Uint8Array(rmbgSize); let off = 0;
  for (let i = 0; i < rmbgChunks; i++) {
    const r = await fetch('m/' + i + '.wasm');
    if (!r.ok) throw new Error('Falha ao baixar o recorte (parte ' + (i + 1) + ').');
    const b = new Uint8Array(await r.arrayBuffer()); buf.set(b, off); off += b.length;
  }
  rmbg = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  return rmbg;
}
// média de área do quadrado RES para mw x mh (só reduz), em RGBA
function encolhe(px, mw, mh) {
  const out = new Float32Array(mw * mh * 3), fx = RES / mw, fy = RES / mh;
  for (let y = 0; y < mh; y++) { const y0 = y * fy, y1 = (y + 1) * fy;
    for (let x = 0; x < mw; x++) { const x0 = x * fx, x1 = (x + 1) * fx; let r = 0, g = 0, b = 0, ws = 0;
      for (let yy = Math.floor(y0); yy < Math.ceil(y1) && yy < RES; yy++) { const wy = Math.min(y1, yy + 1) - Math.max(y0, yy);
        for (let xx = Math.floor(x0); xx < Math.ceil(x1) && xx < RES; xx++) { const wgt = wy * (Math.min(x1, xx + 1) - Math.max(x0, xx)), i = (yy * RES + xx) * 4; r += px[i] * wgt; g += px[i + 1] * wgt; b += px[i + 2] * wgt; ws += wgt; } }
      const j = (y * mw + x) * 3; out[j] = r / ws; out[j + 1] = g / ws; out[j + 2] = b / ws; } }
  return out;
}
function tensorWH(rgb, mw, mh) {
  const n = mw * mh, inp = new Float32Array(3 * n);
  for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) inp[j + c * n] = (rgb[j * 3 + c] / 255 - 0.5) / 0.5;
  return new ort.Tensor('float32', inp, [1, 3, mh, mw]);
}
// bilinear de mw x mh de volta para RES x RES
function estica(a, mw, mh) {
  const out = new Float32Array(RES * RES), sx = mw / RES, sy = mh / RES;
  for (let y = 0; y < RES; y++) { const v = Math.min(mh - 1, Math.max(0, (y + .5) * sy - .5)), y0 = Math.floor(v), y1 = Math.min(mh - 1, y0 + 1), ty = v - y0;
    for (let x = 0; x < RES; x++) { const u = Math.min(mw - 1, Math.max(0, (x + .5) * sx - .5)), x0 = Math.floor(u), x1 = Math.min(mw - 1, x0 + 1), tx = u - x0;
      out[y * RES + x] = (a[y0 * mw + x0] * (1 - tx) + a[y0 * mw + x1] * tx) * (1 - ty) + (a[y1 * mw + x0] * (1 - tx) + a[y1 * mw + x1] * tx) * ty; } }
  return out;
}
function tensor(px, mean, std, scale) {
  const n = RES * RES, inp = new Float32Array(3 * n);
  for (let i = 0, j = 0; j < n; i += 4, j++)
    for (let c = 0; c < 3; c++) inp[j + c * n] = (px[i + c] / scale - mean) / std;
  return new ort.Tensor('float32', inp, [1, 3, RES, RES]);
}

onmessage = async e => {
  const d = e.data;
  try {
    if (d.type === 'load') {
      RES = d.res; rmbgSize = d.size; rmbgChunks = d.chunks;
      const r = await fetch('modnet.onnx');
      if (!r.ok) throw new Error('Falha ao baixar o recorte.');
      postMessage({ type: 'prog', p: 0.6 });
      modnet = await ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
      postMessage({ type: 'ready', kind: 'modnet' });
    } else if (d.type === 'partes') {
      // cabelo, rosto, pele do corpo e roupa (MediaPipe Selfie Multiclass, Apache 2.0, pesos em meia precisão)
      if (!partes) { const r = await fetch('partes.onnx'); if (!r.ok) throw new Error('Falha ao baixar a leitura do rosto.');
        partes = await ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); }
      const n = 256 * 256, inp = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) inp[i * 3 + c] = d.px[i * 4 + c] / 255;
      const y = (await partes.run({ [partes.inputNames[0]]: new ort.Tensor('float32', inp, [1, 256, 256, 3]) }))[partes.outputNames[0]].data, o = new Uint8Array(n * 6);
      for (let i = 0; i < n; i++) { let m = -1e9, s = 0; for (let c = 0; c < 6; c++) m = Math.max(m, y[i * 6 + c]); for (let c = 0; c < 6; c++) s += Math.exp(y[i * 6 + c] - m); for (let c = 0; c < 6; c++) o[i * 6 + c] = Math.round(255 * Math.exp(y[i * 6 + c] - m) / s); }
      postMessage({ type: 'out', id: d.id, data: o }, [o.buffer]);
    } else if (d.type === 'run') {
      const px = d.px;
      // 21/12/2026: a foto chegava achatada num quadrado de 1024 e o MODNet abria buracos em perfil (cabelo, orelha, pescoço).
      // Agora o modelo vê a foto na proporção real, com 1024 no lado maior; a máscara volta ao quadrado que o app já usa.
      const asp = d.asp > 0 ? d.asp : 1, mw = asp >= 1 ? RES : Math.max(256, Math.round(RES * asp / 32) * 32), mh = asp >= 1 ? Math.max(256, Math.round(RES / asp / 32) * 32) : RES;
      let o, kind = 'modnet', area = 0;
      if (mw === RES && mh === RES) o = new Float32Array((await modnet.run({ input: tensor(px, 0.5, 0.5, 255) })).output.data);
      else { const small = encolhe(px, mw, mh), res2 = await modnet.run({ input: tensorWH(small, mw, mh) }); o = estica(res2.output.data, mw, mh); }
      for (let i = 0; i < o.length; i++) if (o[i] > 0.5) area++;
      if (area < o.length * 0.03) {       // quase nada de pessoa: usa o modelo antigo
        const s = await loadRmbg();
        const r2 = await s.run({ input: tensor(px, 128 / 256, 1, 256) });
        o = new Float32Array(r2.output.data); kind = 'rmbg';
      }
      postMessage({ type: 'out', id: d.id, data: o, kind }, [o.buffer]);
    }
  } catch (err) { postMessage({ type: 'err', id: d.id, msg: (err && err.message) || String(err) }); }
};
