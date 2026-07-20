(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const tr=(s,v={})=>window.PrintWattI18n?window.PrintWattI18n.t(s,v):s;
  const app=window.PrintWattApp;
  const codec=window.PrintWattShareCodec;
  if(!app||!codec)return;
  let last=app.getLastAudit();

  function status(message){
    message=tr(message);
    const host=$("reportStatus");if(host)host.textContent=message;
    const toast=$("appStatus");if(toast){toast.textContent=message;toast.classList.add("show");clearTimeout(status.timer);status.timer=setTimeout(()=>toast.classList.remove("show"),2600);}
  }
  function safeName(){return `printwatt-report-${new Date().toISOString().slice(0,10)}`;}
  function reportText(a){
    if(!a)return "";
    const estimate=(p,value,unit,digits=2)=>{if(p.key==="current")return `${value.toFixed(digits)} ${unit}`;const margin=p.key==="maximum"?.2:.15;return `${(value*(1-margin)).toFixed(digits)}–${(value*(1+margin)).toFixed(digits)} ${unit}`;};
    const lines=[tr("PrintWatt v0.9.2 beta — 3D Printing Energy Audit"),`${tr("Created:")} ${a.createdAt}`,""];
    a.plans.forEach(p=>{
      lines.push(`${tr(p.label)}: ${p.material.name} · ${p.printer.name}`);
      lines.push(`  ${tr("Energy")}: ${estimate(p,p.total,"kWh")}`);
      lines.push(`  ${tr("Time")}: ${estimate(p,p.hours,"h")}`);
      lines.push(`  ${tr("Material")}: ${estimate(p,p.grams,"g",0)}`);
      lines.push(`  ${tr("Power")}: ${p.power} W (${tr(p.powerSource)})`);
      lines.push(`  ${tr("Nozzle / layer")}: ${p.nozzle} / ${p.layer.toFixed(2)} mm`);
      lines.push(`  ${tr("Infill")}: ${p.infill}%`);
      lines.push(`  ${tr("Walls")}: ${p.walls}`);
      lines.push(`  ${tr("Cost")}: ${p.cost.toFixed(2)} ${a.state.currency==="OTHER"?tr("your currency"):a.state.currency}`);
      lines.push("");
    });
    lines.push(`${tr("Recommended now")}:`);
    a.result.rules.forEach(r=>lines.push(`- ${tr(r.title)}: ${tr(r.text)} [${tr(r.confidence)}; ${tr(r.evidence)}]\n  ${tr("Why")}: ${tr(r.why)}\n  ${tr("Risk")}: ${tr(r.risk)}`));
    lines.push("",`${tr("Smart Suggestions")}:`);
    a.result.ideas.forEach(r=>lines.push(`- ${tr(r.title)}: ${tr(r.text)} [${tr(r.confidence)}; ${tr(r.evidence)}]\n  ${tr("Why")}: ${tr(r.why)}\n  ${tr("Risk")}: ${tr(r.risk)}`));
    lines.push("",`${tr("Protected constraints")}:`);
    a.result.keep.forEach(x=>lines.push(`- ${tr(x)}`));
    lines.push("",tr("Important: estimates are decision aids. Verify safety, strength, material suitability and machine limits."));
    return lines.join("\n");
  }
  function download(contents,type,filename){
    const url=URL.createObjectURL(new Blob([contents],{type}));
    const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function roundedRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function resultCard(a){
    if(!a)return null;const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=630;const ctx=canvas.getContext("2d");
    const current=a.plans[0],recommended=a.plans.find(plan=>plan.key==="safe")||a.plans[1]||current,saving=Math.max(0,current.total-recommended.total),percent=current.total>0?saving/current.total*100:0;
    const gradient=ctx.createLinearGradient(0,0,1200,630);gradient.addColorStop(0,"#071a15");gradient.addColorStop(1,"#0c2a20");ctx.fillStyle=gradient;ctx.fillRect(0,0,1200,630);
    ctx.fillStyle="#16c784";ctx.beginPath();ctx.arc(82,78,31,0,Math.PI*2);ctx.fill();ctx.fillStyle="#071a15";ctx.font="800 28px system-ui";ctx.textAlign="center";ctx.fillText("W",82,88);ctx.textAlign="left";
    ctx.fillStyle="#f4fbf8";ctx.font="800 34px system-ui";ctx.fillText("PrintWatt",130,90);ctx.fillStyle="#8fb9a9";ctx.font="600 20px system-ui";ctx.fillText(tr("3D printing energy audit"),130,122);
    ctx.fillStyle="#f4fbf8";ctx.font="800 54px system-ui";ctx.fillText(String(a.state.jobName||tr("Print plan")).slice(0,34),70,210);
    ctx.fillStyle="#a9c8bc";ctx.font="600 24px system-ui";ctx.fillText(`${recommended.material.name} · ${recommended.printer.name}`.slice(0,72),72,252);
    const metrics=[[tr("Estimated energy"),`${recommended.total.toFixed(2)} kWh`],[tr("Potential saving"),`${saving.toFixed(2)} kWh`],[tr("Estimated reduction"),`${percent.toFixed(0)}%`]];
    metrics.forEach(([label,value],index)=>{const x=70+index*360;ctx.fillStyle="rgba(255,255,255,.065)";roundedRect(ctx,x,310,320,150,22);ctx.fillStyle="#94b8aa";ctx.font="650 20px system-ui";ctx.fillText(label,x+25,352);ctx.fillStyle=index===1?"#45dfa2":"#f4fbf8";ctx.font="800 40px system-ui";ctx.fillText(value,x+25,414);});
    ctx.fillStyle="#8fb9a9";ctx.font="500 18px system-ui";ctx.fillText(tr("Estimate — verify safety, material and machine limits."),70,530);ctx.fillStyle="#45dfa2";ctx.font="700 20px system-ui";ctx.fillText("alphastudiode.github.io/PrintWatt",70,570);
    ctx.fillStyle="#6f9989";ctx.font="600 16px system-ui";ctx.textAlign="right";ctx.fillText("v0.9.2 beta",1130,570);ctx.textAlign="left";return canvas;
  }
  async function downloadResultCard(){
    if(!last){status("Analyze a print first.");return;}if(document.fonts&&document.fonts.ready)await document.fonts.ready;const canvas=resultCard(last);canvas.toBlob(blob=>{if(!blob)return status("Result card could not be created.");const url=URL.createObjectURL(blob),anchor=document.createElement("a");anchor.href=url;anchor.download=safeName()+".png";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status("Result card downloaded.");},"image/png");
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
      if(navigator.share){await navigator.share({title:tr("PrintWatt analysis"),text:tr("Open this PrintWatt configuration and compare the print plans."),url});status("Analysis shared.");}
      else{await copyText(url);status("Share link copied.");}
    }catch(e){if(e&&e.name!=="AbortError"){await copyText(url);status("Share link copied.");}}
  }
  window.addEventListener("printwatt:audit",e=>{last=e.detail;});
  $("copyReport")?.addEventListener("click",async()=>{if(!last)return status("Analyze a print first.");await copyText(reportText(last));status("Report copied.");});
  $("downloadReport")?.addEventListener("click",()=>{if(!last)return status("Analyze a print first.");download(reportText(last),"text/plain;charset=utf-8",safeName()+".txt");status("Report downloaded.");});
  $("downloadData")?.addEventListener("click",()=>{if(!last)return status("Analyze a print first.");download(JSON.stringify(last,null,2),"application/json",safeName()+".json");status("Data downloaded.");});
  $("downloadCard")?.addEventListener("click",downloadResultCard);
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
  window.PrintWattSharing={reportText,shareUrl,payload,resultCard};
  loadShared();
})();
