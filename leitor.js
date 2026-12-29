// Linha de trabalho do Feixe: lê uma foto ou calcula a luz de um quadro fora da linha principal, com as mesmas contas de feixe.js (29/12/2026)
importScripts('partes.js', 'feixe.js');
onmessage = async e => {
  const { id, tipo, dados } = e.data;
  try { const r = await PrismaFeixe.contas[tipo](dados); postMessage({ id, r }, [...PrismaFeixe.memoria(r)]); }
  catch (x) { postMessage({ id, erro: (x && x.message) || String(x) }); }
};
