const assert=require("assert");
require("../gcode-import.js");
const parser=require("../bgcode-import.js");
const {deflateSync}=require("node:zlib");
function compressedMetadata(text){
  const raw=Buffer.from(text),body=deflateSync(raw);
  const bytes=new Uint8Array(24+body.length+4),view=new DataView(bytes.buffer);
  bytes.set([71,67,68,69]);view.setUint32(4,1,true);view.setUint16(8,1,true);
  view.setUint16(10,4,true);view.setUint16(12,1,true);
  view.setUint32(14,raw.length,true);view.setUint32(18,body.length,true);
  bytes.set(body,24);
  view.setUint32(bytes.length-4,parser.crc32(bytes.subarray(10,-4)),true);
  return bytes.buffer;
}
function fixture(text){
  const data=new TextEncoder().encode(text),buffer=new ArrayBuffer(10+8+2+data.length),view=new DataView(buffer);view.setUint32(0,0x45444347,true);view.setUint32(4,1,true);view.setUint16(8,0,true);view.setUint16(10,4,true);view.setUint16(12,0,true);view.setUint32(14,data.length,true);view.setUint16(18,0,true);new Uint8Array(buffer,20).set(data);return buffer;
}
function checksummedFixture(text){const plain=new Uint8Array(fixture(text)),bytes=new Uint8Array(plain.length+4);bytes.set(plain);const view=new DataView(bytes.buffer);view.setUint16(8,1,true);view.setUint32(plain.length,parser.crc32(bytes.subarray(10,plain.length)),true);return bytes.buffer;}
(async()=>{
  const result=await parser.parseBuffer(fixture("estimated printing time = 1h 30m\nfilament used [g] = 22.5\nfilament_type = PLA\nprinter_model = Original Prusa CORE One"),{name:"sample.bgcode"});
  assert.equal(result.binary,true);
  assert.equal(result.values.material.value,"PLA");
  assert.equal(result.values.filamentUsed.value,22.5);
  assert(Math.abs(result.values.printHours.value-1.5)<.001);
  assert.equal(result.values.printerName.value,"Original Prusa CORE One");
  const binary=compressedMetadata("filament_type = PLA;PETG\nfilament used [g] = 45;35\nestimated printing time = 2h 15m\n");
  const decoded=await parser.parseBuffer(binary,{name:"compressed.bgcode"});
  assert.deepStrictEqual(decoded.materialsDetected,["PLA","PETG"]);
  assert.equal(decoded.values.filamentUsed.value,80);
  assert.equal(decoded.values.printHours.value,2.25);
  await assert.rejects(()=>parser.parseBuffer(binary.slice(0,-1)),/outside the file/);
  assert(result.warnings.some(message=>message.includes("Toolpath geometry")));
  const checked=await parser.parseBuffer(checksummedFixture("filament_type = PLA"),{name:"checked.bgcode"});assert.equal(checked.values.material.value,"PLA");
  const corrupt=new Uint8Array(checksummedFixture("filament_type = PLA"));corrupt[corrupt.length-1]^=1;await assert.rejects(()=>parser.parseBuffer(corrupt.buffer),/checksum is invalid/);
  await assert.rejects(()=>parser.parseBuffer(new ArrayBuffer(10)),/magic number/);
  let read=false;await assert.rejects(()=>parser.parseFile({size:parser.limits.MAX_FILE_BYTES+1,arrayBuffer(){read=true;}}),/250 MB/);assert.equal(read,false);
  console.log("BGcode metadata parser tests passed.");
})().catch(error=>{console.error(error);process.exitCode=1;});
