const assert=require("assert");
const codec=require("../share-codec.js");
const sample={v:1,config:{part:"decorative",material:"PLA",printer:{name:"Test Ω 打印机"},x:20,y:30,z:40}};
const encoded=codec.encode(sample);
assert(!/[+/=]/.test(encoded),"Encoding must be URL safe");
assert.deepStrictEqual(codec.decode(encoded),sample);
assert.throws(()=>codec.decode("not-valid!!!"));
console.log("share codec: ok");