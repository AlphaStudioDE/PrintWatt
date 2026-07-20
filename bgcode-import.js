(function(global){
  "use strict";
  const MAX_FILE_BYTES=250*1024*1024,MAX_BLOCKS=10000,MAX_BLOCK_BYTES=100*1024*1024,MAX_TOTAL_BYTES=200*1024*1024,MAX_RATIO=200;
  const decoder=new TextDecoder("utf-8");
  function crc32(bytes){let value=0xffffffff;for(const byte of bytes){value^=byte;for(let bit=0;bit<8;bit++)value=(value>>>1)^((value&1)?0xedb88320:0);}return (value^0xffffffff)>>>0;}
  function abort(options){if(options&&options.signal&&options.signal.aborted){const error=new Error("Binary G-code import cancelled.");error.name="AbortError";throw error;}}
  async function inflate(bytes,maxBytes){
    if(typeof DecompressionStream==="undefined")throw new Error("This browser cannot decompress deflated BGcode metadata.");
    const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),chunks=[];let total=0;
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>maxBytes){await reader.cancel();throw new Error("A BGcode block exceeds the decompression safety limit.");}chunks.push(value);}
    const out=new Uint8Array(total);let offset=0;chunks.forEach(chunk=>{out.set(chunk,offset);offset+=chunk.byteLength;});return out;
  }
  function parameterBytes(type){if([0,1,2,3,4].includes(type))return 2;if(type===5)return 6;return null;}
  async function parseBuffer(buffer,fileInfo={},onProgress,options={}){
    if(buffer.byteLength>MAX_FILE_BYTES)throw new Error("The BGcode file exceeds the 250 MB safety limit.");
    if(buffer.byteLength<10)throw new Error("The BGcode header is truncated.");
    const view=new DataView(buffer);if(view.getUint32(0,true)!==0x45444347)throw new Error("The BGcode magic number is invalid.");
    const version=view.getUint32(4,true),checksum=view.getUint16(8,true);if(version!==1)throw new Error(`Unsupported BGcode version ${version}.`);if(![0,1].includes(checksum))throw new Error("Unsupported BGcode checksum type.");
    let offset=10,blocks=0,totalDeclared=0;const metadata=[],warnings=[];
    while(offset<view.byteLength){abort(options);if(++blocks>MAX_BLOCKS)throw new Error("The BGcode file contains too many blocks.");if(offset+8>view.byteLength)throw new Error("A BGcode block header is truncated.");const blockStart=offset;
      const type=view.getUint16(offset,true),compression=view.getUint16(offset+2,true),uncompressedSize=view.getUint32(offset+4,true);offset+=8;let storedSize=uncompressedSize;
      if(compression!==0){if(offset+4>view.byteLength)throw new Error("A compressed BGcode block header is truncated.");storedSize=view.getUint32(offset,true);offset+=4;}
      if(uncompressedSize>MAX_BLOCK_BYTES||storedSize>MAX_BLOCK_BYTES)throw new Error("A BGcode block exceeds the 100 MB safety limit.");totalDeclared+=uncompressedSize;if(totalDeclared>MAX_TOTAL_BYTES)throw new Error("Expanded BGcode data exceeds the 200 MB safety limit.");if(storedSize&&uncompressedSize/storedSize>MAX_RATIO)throw new Error("A BGcode compression ratio exceeds the safety limit.");
      const params=parameterBytes(type);if(params===null)throw new Error(`Unsupported BGcode block type ${type}.`);if(offset+params+storedSize+(checksum===1?4:0)>view.byteLength)throw new Error("A BGcode block points outside the file.");
      const encoding=view.getUint16(offset,true);offset+=params;const raw=new Uint8Array(buffer,offset,storedSize);offset+=storedSize;if(checksum===1){const expected=view.getUint32(offset,true),actual=crc32(new Uint8Array(buffer,blockStart,offset-blockStart));if(actual!==expected)throw new Error("A BGcode block checksum is invalid.");offset+=4;}
      if([0,2,3,4].includes(type)){
        if(encoding!==0){warnings.push(`Skipped BGcode metadata block ${type} with unsupported encoding ${encoding}.`);continue;}
        let bytes;if(compression===0)bytes=new Uint8Array(raw);else if(compression===1)bytes=await inflate(raw,uncompressedSize||MAX_BLOCK_BYTES);else{warnings.push(`Skipped BGcode metadata block ${type} with unsupported compression ${compression}.`);continue;}
        if(uncompressedSize&&bytes.byteLength!==uncompressedSize)throw new Error("A BGcode metadata block size does not match its header.");metadata.push(decoder.decode(bytes));
      }
      if(onProgress)onProgress(offset/view.byteLength);
    }
    const comments=metadata.join("\n").split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>line.startsWith(";")?line:`; ${line}`).join("\n");
    if(!global.PrintWattGcode||!global.PrintWattGcode.parseText)throw new Error("The text G-code metadata parser is unavailable.");
    const result=global.PrintWattGcode.parseText(comments,{name:fileInfo.name||"Binary G-code",size:fileInfo.size??buffer.byteLength});result.slicer=result.slicer==="Unknown slicer"?"Prusa BGcode":result.slicer;result.binary=true;result.lineCount=metadata.join("\n").split(/\r?\n/).length;result.warnings=[...warnings,"Binary G-code metadata was read from official BGcode blocks. Toolpath geometry remains intentionally unexpanded.",...result.warnings.filter(message=>!message.includes("slicer was not identified"))];return result;
  }
  async function parseFile(file,onProgress,options={}){if(file.size>MAX_FILE_BYTES)throw new Error("The BGcode file exceeds the 250 MB safety limit.");abort(options);const buffer=await file.arrayBuffer();abort(options);return parseBuffer(buffer,{name:file.name,size:file.size},onProgress,options);}
  const api={parseBuffer,parseFile,crc32,limits:{MAX_FILE_BYTES,MAX_BLOCKS,MAX_BLOCK_BYTES,MAX_TOTAL_BYTES,MAX_RATIO}};global.PrintWattBgcode=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
