/* Mask-only refinement. Never modifies photograph RGB or the original model output. */
(function(root){
/* Caio 25/12/2026 22:16: o modelo já separa cada fio; quem tapava as alças do cabelo era a limpeza daqui.
   zonas diz, ponto a ponto do quadrado da máscara, onde é cabelo (fio) e onde a cor é a do fundo em volta (vao). */
function zonasDoCabelo(raw, N, rgba, partes, w, h) {
  const P = 256, L = Math.max(w, h), qx = (1 - w / L) / 2, qy = (1 - h / L) / 2, qw = w / L, qh = h / L;
  // cabelo e um palmo em volta dele, sem entrar na pele
  const cab = new Float32Array(P * P), tmp = new Float32Array(P * P), R = 7;
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { let v = 0; for (let k = -R; k <= R; k++) { const i = x + k; if (i >= 0 && i < P) v = Math.max(v, partes[(y * P + i) * 6 + 1]); } tmp[y * P + x] = v; }
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { let v = 0; for (let k = -R; k <= R; k++) { const j = y + k; if (j >= 0 && j < P) v = Math.max(v, tmp[j * P + x]); }
    const o = (y * P + x) * 6, pele = partes[o + 2] + partes[o + 3] + partes[o + 4]; cab[y * P + x] = v * Math.max(0, 1 - pele / 150); }
  const fio = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) { const v = Math.max(0, Math.min(P - 1.001, (qy + (y + .5) / N * qh) * P - .5)), j = v | 0, fy = v - j;
    for (let x = 0; x < N; x++) { const u = Math.max(0, Math.min(P - 1.001, (qx + (x + .5) / N * qw) * P - .5)), i = u | 0, fx = u - i, o = j * P + i;
      fio[y * N + x] = (cab[o] * (1 - fx) + cab[o + 1] * fx) * (1 - fy) + (cab[o + P] * (1 - fx) + cab[o + P + 1] * fx) * fy; } }
  // cor do fundo por perto (média só de onde o modelo tem certeza de que é fundo), em meia resolução
  const M = N >> 1, n = M * M, soma = new Float32Array(n * 4), cor = new Float32Array(n * 3);
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const i = y * M + x, o = (y * 2 * N + x * 2) * 4, s = o + 4, t = o + N * 4, z = t + 4;
    for (let c = 0; c < 3; c++) cor[i * 3 + c] = (rgba[o + c] + rgba[s + c] + rgba[t + c] + rgba[z + c]) / 4;
    const q = y * 2 * N + x * 2; if (raw[q] < 8 && raw[q + 1] < 8 && raw[q + N] < 8 && raw[q + N + 1] < 8) { soma[i * 4] = cor[i * 3]; soma[i * 4 + 1] = cor[i * 3 + 1]; soma[i * 4 + 2] = cor[i * 3 + 2]; soma[i * 4 + 3] = 1; } }
  const caixa = r => { const a = new Float32Array(n * 4), b = new Float32Array(n * 4);
    for (let y = 0; y < M; y++) { const s = [0, 0, 0, 0]; for (let x = -r; x < M; x++) for (let c = 0; c < 4; c++) { if (x + r < M) s[c] += soma[(y * M + x + r) * 4 + c]; if (x - r - 1 >= 0) s[c] -= soma[(y * M + x - r - 1) * 4 + c]; if (x >= 0) a[(y * M + x) * 4 + c] = s[c]; } }
    for (let x = 0; x < M; x++) { const s = [0, 0, 0, 0]; for (let y = -r; y < M; y++) for (let c = 0; c < 4; c++) { if (y + r < M) s[c] += a[((y + r) * M + x) * 4 + c]; if (y - r - 1 >= 0) s[c] -= a[((y - r - 1) * M + x) * 4 + c]; if (y >= 0) b[(y * M + x) * 4 + c] = s[c]; } }
    return b; };
  const perto = caixa(Math.round(M * .05)), longe = caixa(Math.round(M * .16)), vao = new Uint8Array(N * N), parede = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const B = perto[i * 4 + 3] > 12 ? perto : longe, k = B[i * 4 + 3]; if (k < 12) continue;
    parede[i * 4] = B[i * 4] / k; parede[i * 4 + 1] = B[i * 4 + 1] / k; parede[i * 4 + 2] = B[i * 4 + 2] / k; parede[i * 4 + 3] = 255;
    // fundo pode estar mais claro ou escuro atrás da cabeça: brilho pesa menos que o tom
    const r = B[i * 4] / k, g = B[i * 4 + 1] / k, b = B[i * 4 + 2] / k, dr = cor[i * 3] - r, dg = cor[i * 3 + 1] - g, db = cor[i * 3 + 2] - b, dl = dr * .3 + dg * .59 + db * .11;
    const tom = Math.hypot(dr - dl, dg - dl, db - dl), d = Math.hypot(dl * .55, tom * 1.6), v = Math.max(0, Math.min(255, 255 * (1 - (d - 14) / 26)));
    const x = (i % M) * 2, y = ((i / M) | 0) * 2, q = y * N + x; vao[q] = vao[q + 1] = vao[q + N] = vao[q + N + 1] = v; }
  // cor do cabelo cheio por perto, para medir quanto de parede atravessa cada fio
  soma.fill(0); let tot = 0; const med = [0, 0, 0];
  for (let i = 0; i < n; i++) { const q = ((i / M) | 0) * 2 * N + (i % M) * 2; if (raw[q] > 250 && fio[q] > 120 && vao[q] < 40) { for (let c = 0; c < 3; c++) { soma[i * 4 + c] = cor[i * 3 + c]; med[c] += cor[i * 3 + c]; } soma[i * 4 + 3] = 1; tot++; } }
  const cheio = caixa(Math.round(M * .045)), cabelo = new Uint8Array(n * 4);
  if (tot > 60) for (let i = 0; i < n; i++) { const k = cheio[i * 4 + 3]; for (let c = 0; c < 3; c++) cabelo[i * 4 + c] = k > 8 ? cheio[i * 4 + c] / k : med[c] / tot; cabelo[i * 4 + 3] = 255; }
  return { fio, vao, parede, cabelo, M };
}
/* Na beirada do cabelo, a transparência não pode ser maior que a medida pela cor: ponto com cor de parede é parede.
   Só vale perto da borda, para o brilho no miolo do cabelo não virar furo. */
function tiraParede(alpha, rgb, w, h, z, N) {
  const out = alpha.slice(), raio = Math.max(3, Math.round(Math.max(w, h) * .009)), pre = new Float32Array(Math.max(w, h) + 1), t = new Float32Array(w * h), m = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) pre[x + 1] = pre[x] + alpha[y * w + x]; for (let x = 0; x < w; x++) { const a = Math.max(0, x - raio), b = Math.min(w, x + raio + 1); t[y * w + x] = (pre[b] - pre[a]) / (b - a); } }
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) pre[y + 1] = pre[y] + t[y * w + x]; for (let y = 0; y < h; y++) { const a = Math.max(0, y - raio), b = Math.min(h, y + raio + 1); m[y * w + x] = (pre[b] - pre[a]) / (b - a) / 255; } }
  const S = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }, M = z.M;
  for (let y = 0; y < h; y++) { const ny = Math.min(N - 1, ((y + .5) * N / h) | 0), my = Math.min(M - 1, ny >> 1);
    for (let x = 0; x < w; x++) { const i = y * w + x; if (!alpha[i]) continue; const nx = Math.min(N - 1, ((x + .5) * N / w) | 0), q = z.fio[ny * N + nx] / 255 * (1 - S((m[i] - .93) / .06)); if (q < .02) continue;
      const k = (my * M + Math.min(M - 1, nx >> 1)) * 4; if (!z.parede[k + 3] || !z.cabelo[k + 3]) continue;
      let dd = 0, dp = 0; for (let c = 0; c < 3; c++) { const v = z.cabelo[k + c] - z.parede[k + c]; dd += v * v; dp += v * (rgb[i * 4 + c] - z.parede[k + c]); }
      const nitido = S((Math.sqrt(dd) - 45) / 45); if (!nitido) continue;   // cabelo da cor da parede: fica o que o modelo viu
      const lim = Math.max(0, Math.min(1, (dp / dd - .10) * 1.45)) * 255; if (lim < out[i]) out[i] = out[i] + (lim - out[i]) * q * nitido; } }
  return out;
}
function cleanMask(m, N, zonas) {
  const n = N * N, lab = new Int32Array(n), q = new Int32Array(n), on = i => m[i] > 127;
  const areas = [0]; let nl = 0;
  const grow = (i, test, id) => {
    let h = 0, t = 0, border = false; q[t++] = i; lab[i] = id;
    while (h < t) {
      const j = q[h++], x = j % N, y = (j / N) | 0;
      if (x === 0 || y === 0 || x === N - 1 || y === N - 1) border = true;
      if (x > 0 && !lab[j - 1] && test(j - 1)) { lab[j - 1] = id; q[t++] = j - 1; }
      if (x < N - 1 && !lab[j + 1] && test(j + 1)) { lab[j + 1] = id; q[t++] = j + 1; }
      if (y > 0 && !lab[j - N] && test(j - N)) { lab[j - N] = id; q[t++] = j - N; }
      if (y < N - 1 && !lab[j + N] && test(j + N)) { lab[j + N] = id; q[t++] = j + N; }
    }
    return { a: t, border };
  };
  for (let i = 0; i < n; i++) if (!lab[i] && on(i)) areas.push(grow(i, on, ++nl).a);
  if (!nl) return m;
  const big = areas.reduce((max, area) => Math.max(max,area),0), K = new Uint8Array(n);
  const main = areas.indexOf(big);
  for (let i = 0; i < n; i++) if (lab[i] === main) K[i] = 1;
  lab.fill(0); let id = 0;
  for (let i = 0; i < n; i++) if (!K[i] && !lab[i]) {
    const r = grow(i, j => !K[j], ++id);
    if (!r.border && r.a <= Math.max(4, Math.round(n * 0.006)))   /* Caio 06/12/2026: ilhas sem recorte dentro da pessoa (pessoa "malhada") são preenchidas */ {
      // no cabelo, a ilha com a cor do fundo é parede vista por dentro da alça: fica aberta
      if (zonas) { let f = 0, v = 0; for (let k = 0; k < r.a; k++) { f += zonas.fio[q[k]]; v += zonas.vao[q[k]]; } if (f / r.a > 70 && v / r.a > 25) continue; }
      for (let k = 0; k < r.a; k++) K[q[k]] = 2;
    }
  }
  // Keep only a narrow soft fringe near the connected subject, not distant hair fragments.
  const R = Math.max(2, Math.round(N / 256)), D1 = new Uint8Array(n), D2 = new Uint8Array(n), pre = new Int32Array(N + 1);
  for (let y = 0; y < N; y++) { const o = y * N; for (let x = 0; x < N; x++) pre[x + 1] = pre[x] + (K[o + x] ? 1 : 0); for (let x = 0; x < N; x++) D1[o + x] = pre[Math.min(N, x + R + 1)] - pre[Math.max(0, x - R)] > 0 ? 1 : 0; }
  for (let x = 0; x < N; x++) { for (let y = 0; y < N; y++) pre[y + 1] = pre[y] + D1[y * N + x]; for (let y = 0; y < N; y++) D2[y * N + x] = pre[Math.min(N, y + R + 1)] - pre[Math.max(0, y - R)] > 0 ? 1 : 0; }
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = K[i] === 2 ? 255 : D2[i] ? m[i] : 0;
  if (zonas) {   // fio solto, ligado à cabeça por um rastro fraco, também é cabelo
    let h = 0, t = 0; lab.fill(0); for (let i = 0; i < n; i++) if (K[i]) { lab[i] = 1; q[t++] = i; }
    while (h < t) { const j = q[h++], x = j % N, y = (j / N) | 0; for (const p of [x > 0 ? j - 1 : -1, x < N - 1 ? j + 1 : -1, y > 0 ? j - N : -1, y < N - 1 ? j + N : -1]) if (p >= 0 && !lab[p] && m[p] > 22 && zonas.fio[p] > 70) { lab[p] = 1; q[t++] = p; out[p] = m[p]; } }
  }
  return out;
}
function refineEdges(alpha, rgb, w, h) {
 if(alpha.length!==w*h || rgb.length!==w*h*4)throw new Error('Dimensões de máscara incompatíveis');
 const out=alpha.slice();
 // Joint bilateral filtering only at uncertain edges. Solid interior/background stay exact.
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x,a=alpha[i];if(a===0||a===255)continue;
  const c=i*4;let sum=0,weights=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const j=i+dy*w+dx,k=j*4,dr=rgb[c]-rgb[k],dg=rgb[c+1]-rgb[k+1],db=rgb[c+2]-rgb[k+2];
   const weight=(dx===0&&dy===0?4:dx===0||dy===0?2:1)/(1+(dr*dr+dg*dg+db*db)/600);
   sum+=alpha[j]*weight;weights+=weight;
  }
  out[i]=Math.round(sum/weights);
 }
 return out;
}
const api={cleanMask,refineEdges,zonasDoCabelo,tiraParede};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MaskRefinement=api;
})(typeof self!=='undefined'?self:globalThis);
