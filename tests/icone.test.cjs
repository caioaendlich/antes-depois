const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const file = name => fs.readFileSync(require.resolve('../'+name));
const html = file('index.html').toString();
const manifest = JSON.parse(file('manifest.webmanifest'));
const cache = file('sw.js').toString();

test('Prisma usa o ícone de 180 px no iPhone e conserva a referência anterior',()=>{
  const tag=html.match(/<link rel="apple-touch-icon"[^>]+>/)[0];
  assert.match(tag,/sizes="180x180"/);
  assert.match(tag,/href="apple-touch-icon.png"/);
  assert.ok(file('apple-touch-icon.png').equals(file('icon-180.png')));
});

test('Ícones de instalação e da aba estão no cache com dimensões corretas e sem transparência',()=>{
  assert.deepEqual(manifest.icons.map(i=>i.sizes),['192x192','512x512']);
  assert.ok(html.includes('href="'+manifest.icons[0].src+'"'));
  for(const {src,sizes} of [...manifest.icons,{src:'apple-touch-icon.png',sizes:'180x180'}]){
    const name=src.split('?')[0],png=file(name);
    assert.ok(cache.includes('"'+name+'"'));
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),sizes);
    assert.equal(png[25],2);
  }
});
