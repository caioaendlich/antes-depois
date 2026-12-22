const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const fonte = html.match(/function corDoVideo\([\s\S]*?\n}\n/)[0].replace('fabricante = navigator.vendor', "fabricante = ''");
const corDoVideo = new Function(fonte + 'return corDoVideo;')();
const meta = (transfer, fullRange) => ({ decoderConfig: { codec: 'avc1.64002a', codedWidth: 1080, codedHeight: 1920, description: new Uint8Array([1, 2]), colorSpace: { primaries: 'bt709', transfer, matrix: 'bt709', fullRange } } });
test('Safari: etiqueta passa a dizer BT.709 em faixa limitada', () => {
  const r = corDoVideo(meta('iec61966-2-1', true), 'Apple Computer, Inc.');
  assert.deepEqual(r.decoderConfig.colorSpace, { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false });
  assert.equal(r.decoderConfig.description.length, 2);
});
test('não mexe quando a etiqueta já está certa, em outro navegador ou sem dados', () => {
  const ok = meta('bt709', false), outro = meta('iec61966-2-1', true);
  assert.equal(corDoVideo(ok, 'Apple Computer, Inc.'), ok); assert.equal(corDoVideo(outro, 'Google Inc.'), outro); assert.equal(corDoVideo(undefined, 'Apple Computer, Inc.'), undefined);
});
