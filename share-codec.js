(function(global){
  "use strict";
  function bytesToBase64Url(bytes){
    let binary="";const chunk=0x8000;
    for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,i+chunk));
    return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }
  function base64UrlToBytes(value){
    const base=value.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((value.length+3)%4);
    const binary=atob(base);const out=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)out[i]=binary.charCodeAt(i);
    return out;
  }
  function encode(value){return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(value)));}
  function decode(value){
    if(!value||value.length>12000)throw new Error("Shared configuration is empty or too large.");
    const parsed=JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
    if(!parsed||typeof parsed!=="object")throw new Error("Shared configuration is invalid.");
    return parsed;
  }
  const api={encode,decode};
  global.PrintWattShareCodec=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
