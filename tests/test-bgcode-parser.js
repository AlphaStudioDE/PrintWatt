const assert=require("assert");
require("../gcode-import.js");
const parser=require("../bgcode-import.js");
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
  assert(result.warnings.some(message=>message.includes("Toolpath geometry")));
  const checked=await parser.parseBuffer(checksummedFixture("filament_type = PLA"),{name:"checked.bgcode"});assert.equal(checked.values.material.value,"PLA");
  const corrupt=new Uint8Array(checksummedFixture("filament_type = PLA"));corrupt[corrupt.length-1]^=1;await assert.rejects(()=>parser.parseBuffer(corrupt.buffer),/checksum is invalid/);
  await assert.rejects(()=>parser.parseBuffer(new ArrayBuffer(10)),/magic number/);
  let read=false;await assert.rejects(()=>parser.parseFile({size:parser.limits.MAX_FILE_BYTES+1,arrayBuffer(){read=true;}}),/250 MB/);assert.equal(read,false);
  console.log("BGcode metadata parser tests passed.");
})().catch(error=>{console.error(error);process.exitCode=1;});
