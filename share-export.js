(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const tr=(s,v={})=>window.PrintWattI18n?window.PrintWattI18n.t(s,v):s;
  const app=window.PrintWattApp;
  const codec=window.PrintWattShareCodec;
  if(!app||!codec)return;
  let last=app.getLastAudit();

  function status(message){
    const host=$("reportStatus");if(host)host.textContent=message;
    const toast=$("appStatus");if(toast){toast.textContent=message;toast.classList.add("show");clearTimeout(status.timer);status.timer=setTimeout(()=>toast.classList.remove("show"),2600);}
  }
  function safeName(){return `printwatt-report-${new Date().toISOString().slice(0,10)}`;}
  function reportText(a){
    if(!a)return "";
    const lines=["PrintWatt v0.6 — 3D Printing Energy Audit",`Created: ${a.createdAt}`,""];
    a.plans.forEach(p=>{
      lines.push(`${p.label}: ${p.material.name} · ${p.printer.name}`);
      lines.push(`  Energy: ${p.total.toFixed(2)} kWh`);
      lines.push(`  Time: ${p.hours.toFixed(2)} h`);
      lines.push(`  Material: ${Math.round(p.grams)} g`);
      lines.push(`  Power: ${p.power} W (${p.powerSource})`);
      lines.push(`  Nozzle / layer: ${p.nozzle} / ${p.layer.toFixed(2)} mm`);
      lines.push(`  Infill: ${p.infill}%`);
      lines.push("");
    });
    lines.push("Recommended now:");
    a.result.rules.forEach(r=>lines.push(`- ${r.title}: ${r.text} [${r.confidence}; ${r.evidence}]\n  Why: ${r.why}\n  Risk: ${r.risk}`));
    lines.push("","Smart Suggestions:");
    a.result.ideas.forEach(r=>lines.push(`- ${r.title}: ${r.text} [${r.confidence}; ${r.evidence}]\n  Why: ${r.why}\n  Risk: ${r.risk}`));
    lines.push("","Protected constraints:");
    a.result.keep.forEach(x=>lines.push(`- ${x}`));
    lines.push("","Important: estimates are decision aids. Verify safety, strength, material suitability and machine limits.");
    return lines.join("\n");
  }
  function download(contents,type,filename){
    const url=URL.createObjectURL(new Blob([contents],{type}));
    const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function copyText(text){
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return;}
    const area=document.createElement("textarea");area.value=text;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();
    if(!document.execCommand("copy"))throw new Error("Copy failed.");area.remove();
  }
  function payload(){
    return {v:1,createdAt:new Date().toISOString(),config:app.compactStateForSharing(),autoAnalyze:true};
  }
  function shareUrl(){
    const url=new URL(location.href);url.pathname=url.pathname.replace(/[^/]*$/,"index.html");url.search="";url.hash="pw="+codec.encode(payload());return url.toString();
  }
  async function share(){
    if(!last){status("Analyze a print first.");return;}
    const url=shareUrl();
    try{
      if(navigator.share)await navigator.share({title:"PrintWatt analysis",text:"Open this PrintWatt configuration and compare the print plans.",url});
      else{await copyText(url);status("Share link copied.");}
    }catch(e){if(e&&e.name!=="AbortError"){await copyText(url);status("Share link copied.");}}
  }
  window.addEventListener("printwatt:audit",e=>{last=e.detail;});
  $("copyReport")?.addEventListener("click",async()=>{if(!last)return status("Analyze a print first.");await copyText(reportText(last));status("Report copied.");});
  $("downloadReport")?.addEventListener("click",()=>{if(!last)return status("Analyze a print first.");download(reportText(last),"text/plain;charset=utf-8",safeName()+".txt");status("Report downloaded.");});
  $("downloadData")?.addEventListener("click",()=>{if(!last)return status("Analyze a print first.");download(JSON.stringify(last,null,2),"application/json",safeName()+".json");status("Data downloaded.");});
  $("printReport")?.addEventListener("click",()=>{if(!last)return status("Analyze a print first.");window.print();});
  $("shareAnalysis")?.addEventListener("click",share);

  function loadShared(){
    const match=location.hash.match(/^#pw=(.+)$/);if(!match)return;
    try{
      const data=codec.decode(match[1]);if(data.v!==1||!data.config)throw new Error("Unsupported shared configuration.");
      app.applySharedConfiguration(data.config);status("Shared configuration loaded.");
      if(data.autoAnalyze)setTimeout(()=>app.requestAnalysis(),50);
    }catch(e){status("The shared configuration could not be loaded.");console.warn(e);}
  }
  window.PrintWattSharing={reportText,shareUrl,payload};
  loadShared();
})();
