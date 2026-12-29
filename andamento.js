/* Andamento: a conta única da porcentagem de todo trabalho demorado do Prisma (Caio, 29/12/2026 03:45: uma espera só, com a etapa e a porcentagem).
   etapas: [{nome, n, s}] · n = quantos passos · s = segundos que cada passo costuma levar. O peso de cada etapa sai daí.
   A porcentagem nunca volta, anda devagar dentro do passo em curso e só passa dele quando ele termina de verdade. */
(function (root) {
  function novo(etapas, agora = () => performance.now()) {
    const E = etapas.map(e => ({ nome: e.nome, n: Math.max(0, e.n | 0), s: e.s || 1, feitos: 0 }));
    let i = 0, t0 = agora(), parte = null, maior = 0, nota = '';
    const pula = () => { while (i < E.length - 1 && E[i].feitos >= E[i].n) i++; }, peso = e => e.n * e.s; pula();
    return {
      // começa a etapa com esse nome; as anteriores ficam feitas. n e s podem chegar só agora, quando já se sabe quanto falta
      etapa(nome, n, s) { const k = E.findIndex(e => e.nome === nome); if (k < 0) return; for (let j = 0; j < k; j++) E[j].feitos = E[j].n; i = k; if (n != null) E[k].n = Math.max(E[k].feitos, n | 0); if (s) E[k].s = s; nota = ''; parte = null; t0 = agora(); },
      // quanto uma etapa que ainda vem deve ter, quando já dá para saber
      preve(nome, n) { const e = E.find(q => q.nome === nome); if (e) e.n = Math.max(e.feitos, n | 0); },
      feito(q = 1) { const e = E[i]; e.feitos = Math.min(e.n, e.feitos + q); parte = null; t0 = agora(); },
      parcial(q) { parte = Math.max(0, Math.min(1, q)); },
      nota(t) { nota = t || ''; },
      acaba() { E.forEach(e => { e.feitos = e.n; }); i = E.length - 1; nota = ''; },
      get texto() { return E[i].nome; },
      get detalhe() { return nota || (E[i].n > 1 ? Math.min(E[i].n, E[i].feitos + 1) + ' de ' + E[i].n : ''); },
      valor() {
        const total = E.reduce((a, e) => a + peso(e), 0) || 1, e = E[i];
        const dentro = e.feitos >= e.n ? 0 : parte != null ? parte : .9 * (1 - Math.exp(-(agora() - t0) / (e.s * 850)));
        const v = (E.slice(0, i).reduce((a, q) => a + peso(q), 0) + (e.feitos + dentro) * e.s) / total;
        return maior = Math.max(maior, Math.min(1, v));
      }
    };
  }
  const api = { novo };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.PrismaAndamento = api;
})(typeof self !== 'undefined' ? self : this);
