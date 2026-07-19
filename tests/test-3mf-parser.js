const fs = require('fs');
const assert = require('assert');
global.PrintWattGcode = require('../gcode-import.js');
const parser = require('../3mf-import.js');

async function run(name, expected) {
  const path = `${__dirname}/../samples/${name}`;
  const buf = fs.readFileSync(path);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const result = await parser.parseBuffer(ab, {name, size:buf.length});
  for (const [key, value] of Object.entries(expected)) {
    assert(result.values[key], `${name}: missing ${key}`);
    const actual = result.values[key].value;
    if (typeof value === 'number') assert(Math.abs(actual - value) < 0.02, `${name}: ${key} ${actual} != ${value}`);
    else assert.strictEqual(actual, value, `${name}: ${key}`);
  }
  assert.strictEqual(Math.round(result.values.sizeX.value), 10);
  assert.strictEqual(Math.round(result.values.sizeY.value), 20);
  assert.strictEqual(Math.round(result.values.sizeZ.value), 30);
  return result;
}

(async()=>{
  const prusa = await run('sample-prusaslicer.3mf', {material:'PLA', nozzle:0.4, layerHeight:0.2, walls:3, infill:15, nozzleTemp:215, bedTemp:60, printHours:1.333333, filamentUsed:22.4, brim:true});
  assert(/PrusaSlicer/.test(prusa.slicer));
  const orca = await run('sample-orca-bambu.3mf', {material:'PETG', nozzle:0.4, layerHeight:0.16, walls:4, infill:12, nozzleTemp:245, bedTemp:75, supports:true, adaptive:true, printHours:5420/3600, filamentUsed:31.8});
  assert(/Bambu Studio/.test(orca.slicer));
  assert.equal(parser.escapeHtml('<svg onload=alert(1)>'), '&lt;svg onload=alert(1)&gt;');
  assert.deepStrictEqual(parser.normalizeMaterialList('PLA; PETG; PLA'),['PLA','PETG']);
  let arrayBufferCalled=false;
  await assert.rejects(()=>parser.parseFile({name:'oversized.3mf',size:parser.limits.MAX_FILE_BYTES+1,arrayBuffer(){arrayBufferCalled=true;return new ArrayBuffer(0);}}),/100 MB safety limit/);
  assert.equal(arrayBufferCalled,false,'oversized file must be rejected before reading');
  const controller=new AbortController();controller.abort();
  await assert.rejects(()=>parser.parseFile({name:'cancelled.3mf',size:1,arrayBuffer(){throw new Error('must not read');}},null,{signal:controller.signal}),error=>error&&error.name==='AbortError');
  console.log('3MF parser tests passed');
})().catch(err=>{console.error(err);process.exit(1)});
