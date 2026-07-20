(function(global){
  "use strict";
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function normalize(paths,materials){
    const byId=new Map((materials||[]).map(material=>[material.id,material]));
    return (Array.isArray(paths)?paths:[]).slice(0,8).map((path,index)=>{
      const material=byId.get(path.materialId||path.material&&path.material.id);if(!material)return null;
      return {id:String(path.id||`path-${index+1}`).slice(0,50),material,grams:clamp(Number(path.grams)||0,0,100000),spools:clamp(Math.round(Number(path.spools)||0),0,8),dryerHours:clamp(Number(path.dryerHours)||0,0,240),storedDry:path.storedDry===true,wet:path.wet===true};
    }).filter(Boolean);
  }
  function extraDryEnergy(state,plan){
    const paths=Array.isArray(state.materialPaths)?state.materialPaths.slice(1):[];
    return paths.reduce((total,path)=>{
      if(path.spools<=0||path.dryerHours<=0)return total;
      if(plan&&plan.key==="maximum"&&path.storedDry&&!path.wet)return total;
      const chambers=Math.min(Number(state.dryerMaxChambers)||1,Math.max(1,Math.ceil(path.spools/(Number(state.dryerSpoolsPerChamber)||1))));
      return total+(Number(state.dryerPower)||0)/1000*path.dryerHours*chambers;
    },0);
  }
  const api={normalize,extraDryEnergy};
  global.PrintWattMaterialPaths=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
