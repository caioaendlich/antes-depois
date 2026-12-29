/* Escolha automática do par antes/depois mais compatível (Caio, 14/11/2026).
   Usa os quatro pontos do rosto que o Prisma já guarda em cada foto (exocantos, ponta do nariz, lábio inferior):
   o par bom tem o mesmo giro (yaw), a mesma inclinação para cima ou para baixo, enquadramento parecido e luz parecida. */
(function (root) {
  const POSE_YAW = { 'Frente': 0, '45° D': 35, '45° E': -35, 'Perfil D': 75, 'Perfil E': -75 };

  function features(s) {
    const pyr = s && s.pyr, p = pyr && pyr.pts;
    if (!p || p.length !== 4) return null;
    const w = pyr.w || s.w || 1, h = pyr.h || s.h || 1;
    const P = q => [q.x * w, q.y * h];
    const [a, b, n, l] = p.map(P);
    const e = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const d = Math.hypot(l[0] - e[0], l[1] - e[1]);
    if (!(d > 0)) return null;
    const u = [(l[0] - e[0]) / d, (l[1] - e[1]) / d], v = [-u[1], u[0]];
    const ne = [n[0] - e[0], n[1] - e[1]];
    const yaw = typeof s.yaw === 'number' && isFinite(s.yaw) ? s.yaw : (typeof p.yaw === 'number' ? p.yaw : null);
    return {
      yaw,
      nx: (ne[0] * v[0] + ne[1] * v[1]) / d,           // nariz para o lado: acompanha o giro
      ny: (ne[0] * u[0] + ne[1] * u[1]) / d,           // nariz mais alto ou mais baixo: inclinação da cabeça
      span: Math.hypot(b[0] - a[0], b[1] - a[1]) / d,  // distância entre os olhos sobre olhos-lábio
      roll: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI,
      size: d / Math.max(w, h),                        // tamanho do rosto na foto (distância da câmera)
      lum: typeof s._lum === 'number' ? s._lum : null
    };
  }

  function wrap180(x) { x = ((x + 180) % 360 + 360) % 360 - 180; return x; }

  // custo menor = par mais parecido. Cada termo vale ~1 quando a diferença já é visível na montagem.
  function cost(fa, fd) {
    const parts = {};
    parts.yaw = fa.yaw != null && fd.yaw != null ? Math.pow((fa.yaw - fd.yaw) / 6, 2) : Math.pow((fa.nx - fd.nx) / 0.08, 2);
    parts.pitch = Math.pow((fa.ny - fd.ny) / 0.07, 2);
    parts.span = 0.5 * Math.pow((fa.span - fd.span) / 0.12, 2);
    parts.roll = 0.15 * Math.pow(Math.max(0, Math.abs(wrap180(fa.roll - fd.roll)) - 4) / 6, 2); // o editor já endireita até 12°
    parts.size = 0.35 * Math.pow(Math.log(fa.size / fd.size) / 0.35, 2);
    parts.lum = fa.lum != null && fd.lum != null ? 0.35 * Math.pow((fa.lum - fd.lum) / 0.12, 2) : 0;
    let total = 0; for (const k in parts) total += parts[k];
    return { total, parts };
  }

  // A, D: listas de fotos (shots). pose: 'Frente', '45° D'... (opcional). Devolve o melhor par e o ranking.
  function bestPair(A, D, pose) {
    const fa = A.map(features), fd = D.map(features);
    const target = pose != null && POSE_YAW[pose] != null ? POSE_YAW[pose] : null;
    const ranked = [];
    for (let i = 0; i < A.length; i++) {
      if (!fa[i]) continue;
      for (let j = 0; j < D.length; j++) {
        if (!fd[j]) continue;
        const c = cost(fa[i], fd[j]);
        // fora do ângulo pedido pesa, mas não elimina: se só existir outro ângulo, ainda sai um par
        let off = 0;
        if (target != null) for (const f of [fa[i], fd[j]]) if (f.yaw != null) off += Math.pow(Math.max(0, Math.abs(f.yaw - target) - 15) / 10, 2);
        const yawDiff = fa[i].yaw != null && fd[j].yaw != null ? Math.abs(fa[i].yaw - fd[j].yaw) : null;
        ranked.push({ i, j, a: A[i], d: D[j], score: c.total + off, cost: c.total, parts: c.parts, yawDiff });
      }
    }
    ranked.sort((x, y) => x.score - y.score);
    return { best: ranked[0] || null, ranked, missing: { A: fa.filter(f => !f).length, D: fd.filter(f => !f).length } };
  }


  // Posição das duas cabeças, recalibrada em 14/11/2026 nas 12 montagens finais que Caio enviou (9:16, 1080×1920):
  // - olhos dos dois na mesma altura, ~912 px (0,475 da altura);
  // - os dois rostos juntos ocupam ~975 px de largura, centralizados;
  // - folga entre os contornos (em distâncias olhos-lábio) depende de quanto o nariz está virado:
  //   de frente +0,25 (sem encostar, a orelha de trás aparece); em 45° (nariz desviado ~0,3) praticamente encostam (-0,03);
  //   de perfil (nariz desviado >=0,55) o da frente entra 0,46 sobre a bochecha do de trás (montagens de 06/11);
  // - fica na frente o rosto cujo nariz aponta para o outro (de frente: o depois).
  // Conferido nas 12 montagens: erro médio de 18 px na altura dos olhos, 3% no tamanho, 2% na distância entre os rostos.
  // side: { ax, ay, oy, k0, r0, col, pts: [[x,y]...] contorno e pontos do rosto (px da foto), eye: [x,y], nose: [x,y], yaw }
  const LAYOUT = { W: 1080, eyeY: 912, span: 975, gaps: [[0.02, 0.25], [0.30, -0.03], [0.55, -0.46]], faceD: 0.165 * 1080, sMin: 0.6, sMax: 2.8 };
  function gapFor(turn, gaps) {
    if (turn <= gaps[0][0]) return gaps[0][1];
    for (let i = 1; i < gaps.length; i++) if (turn <= gaps[i][0]) {
      const [t0, g0] = gaps[i - 1], [t1, g1] = gaps[i]; return g0 + (g1 - g0) * (turn - t0) / (t1 - t0);
    }
    return gaps[gaps.length - 1][1];
  }
  // quanto o nariz sai do meio dos olhos, em distâncias olhos-lábio (0 = de frente)
  function noseTurn(side, faceD) { const d = faceD / side.k0; return d > 0 ? Math.abs(side.nose[0] - side.eye[0]) / d : 0; }
  function autoLayout(A, D, cfg) {
    const C = Object.assign({}, LAYOUT, cfg || {});
    const turn = (noseTurn(A, C.faceD) + noseTurn(D, C.faceD)) / 2;
    const dir = Math.sign(A.nose[0] - A.eye[0]) + Math.sign(D.nose[0] - D.eye[0]);
    const front = turn < 0.08 || dir === 0 ? 'D' : dir < 0 ? 'D' : 'A';
    const g = gapFor(turn, C.gaps);
    const xs = (side, s) => {
      const k = side.k0 * s, r = side.r0 * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
      return side.pts.map(([px, py]) => side.col + k * (c * (px - side.ax) - sn * (py - side.ay)));
    };
    const min = a => Math.min.apply(null, a), max = a => Math.max.apply(null, a);
    let s = 1, dxA = 0, dxD = 0;
    for (let pass = 0; pass < 6; pass++) {
      const d = C.faceD * s, xa = xs(A, s), xd = xs(D, s);
      // borda esquerda do depois = borda direita do antes + folga (negativa = sobreposição); vale para qualquer lado na frente
      dxD = max(xa) + g * d - min(xd);
      const L = Math.min(min(xa), min(xd) + dxD), R = Math.max(max(xa), max(xd) + dxD);
      const shift = C.W / 2 - (L + R) / 2; dxA = shift; dxD += shift;
      if (pass < 5) s = Math.max(C.sMin, Math.min(C.sMax, s * C.span / Math.max(1, R - L)));
    }
    return { A: { s, dx: dxA, dy: C.eyeY - A.oy, r: 0 }, D: { s, dx: dxD, dy: C.eyeY - D.oy, r: 0 }, front, gap: g, turn };
  }

  function grade(cost) { return cost < 1.5 ? 'muito compatível' : cost < 5 ? 'compatível' : cost < 12 ? 'razoável' : 'pouco compatível'; }

  // Revisão opcional. Nunca confundir semelhança fotográfica com resultado clínico.
  function eyeOpening(lm, w, h) {
    if (!lm || lm.length < 388) return null;
    const dist = (i,j) => Math.hypot((lm[i][0]-lm[j][0])*w,(lm[i][1]-lm[j][1])*h);
    const v = (dist(159,145)/dist(33,133) + dist(386,374)/dist(362,263))/2;
    return Number.isFinite(v) ? v : null;
  }
  function reviewPairs(ranked, zoomGroup) {
    const choices = [];
    for (const r of ranked) {
      const {a,d,parts} = r;
      if (a.id === d.id || !Number.isFinite(r.score)) continue;
      const warnings = [];
      const dated = [a,d].every(s => Number.isFinite(s.capturedAt));
      const reversed = dated && a.capturedAt > d.capturedAt;
      if (reversed) warnings.push('Depois anterior ao Antes. Corrija os grupos.');
      else if (!dated) warnings.push('Data incompleta');
      else if (a.capturedAt === d.capturedAt || (a.captureDay && a.captureDay === d.captureDay)) warnings.push('Mesmo dia');
      if ([a,d].some(s => zoomGroup(s) === 9)) warnings.push('Zoom presumido');
      if (![a,d].every(s => Number.isFinite(s._lum))) warnings.push('Luz sem medida');
      else if (Math.abs(a._lum-d._lum) >= .12) warnings.push('Brilho diferente');
      if (![a,d].every(s => Number.isFinite(s.eyeOpening))) warnings.push('Confira os olhos');
      else if (Math.abs(a.eyeOpening-d.eyeOpening) >= .03 || Math.min(a.eyeOpening,d.eyeOpening) < .12) warnings.push('Confira a abertura dos olhos');
      if (r.yawDiff == null) warnings.push('Giro estimado');
      if (parts.yaw >= 1) warnings.push('Giro diferente');
      if (parts.pitch >= 1) warnings.push('Queixo em outra altura');
      if (parts.roll >= 1) warnings.push('Cabeça inclinada');
      if (parts.size >= 1) warnings.push('Escala diferente');
      if (r.score >= 5) warnings.push('Confira a pose');
      choices.push({...r, warnings, reversed, priority: reversed ? 2 : warnings.length ? 1 : 0});
    }
    return choices.sort((a,b) => a.priority-b.priority || a.score-b.score);
  }
  // Montagem completa (Caio, 29/12/2026 03:45): entre todas as duplas do ângulo, a mais parecida em giro, queixo, tamanho e luz,
  // sem Depois mais velho que o Antes e fugindo de olho fechado e de foto tremida. _nit: nitidez do rosto, comparada só com as fotos do mesmo grupo.
  const mediana = v => { const L = v.filter(Number.isFinite).sort((a, b) => a - b); return L.length ? L[L.length >> 1] : null; };
  function defeitos(a, d, na, nd, perfil) {   // de perfil a medida do olho não vale
    let p = 0; const ea = a.eyeOpening, ed = d.eyeOpening;
    if (!perfil && Number.isFinite(ea) && Number.isFinite(ed)) { p += Math.min(4, .6 * Math.pow((ea - ed) / .05, 2)); if (Math.min(ea, ed) < .10) p += 5; }
    for (const [s, m] of [[a, na], [d, nd]]) if (m && Number.isFinite(s._nit)) p += Math.min(5, Math.pow(Math.max(0, .75 - s._nit / m) / .16, 2));
    return p;
  }
  function melhores(A, D, pose) {
    const na = mediana(A.map(s => s._nit)), nd = mediana(D.map(s => s._nit)), inverte = r => Number.isFinite(r.a.capturedAt) && Number.isFinite(r.d.capturedAt) && r.a.capturedAt > r.d.capturedAt;
    return bestPair(A, D, pose).ranked.filter(r => r.a.id !== r.d.id && Number.isFinite(r.score) && !inverte(r)).map(r => ({ ...r, nota: r.score + defeitos(r.a, r.d, na, nd, /^Perfil/.test(pose || '')) })).sort((x, y) => x.nota - y.nota);
  }
  const api = { eyeOpening, reviewPairs, melhores, features, cost, bestPair, grade, autoLayout, LAYOUT, POSE_YAW };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.PairMatch = api;
})(typeof self !== 'undefined' ? self : this);
