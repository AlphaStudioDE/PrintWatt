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
    const lines=[tr("PrintWatt v0.9.3 beta — 3D Printing Energy Audit"),`${tr("Created:")} ${a.createdAt}`,""];
    const hardware=app.hardwareSummary(a.state,a.plans[0]);
    if(hardware)lines.push(hardware,"");
    a.plans.forEach(p=>{
      lines.push(`${tr(p.label)}: ${p.material.name} · ${p.printer.name}`);
      lines.push(`  ${tr("Energy")}: ${estimate(p,p.total,"kWh")}`);
      lines.push(`  ${tr("Time")}: ${estimate(p,p.hours,"h")}`);
      lines.push(`  ${tr("Material")}: ${estimate(p,p.grams,"g",0)}`);
      lines.push(`  ${tr("Power")}: ${Math.round(p.power)} W (${app.sourceLabel(p.powerSource)})`);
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
    const lime="#c4fa67",white="#f4f5f1",grey="#b3c2b9";
    const draw=(text,x,y,max,size,weight,color)=>{
      ctx.fillStyle=color;
      ctx.font=weight+" "+size+"px Manrope, system-ui";
      ctx.fillText(text,x,y,max);
    };
    const number=(n,d=2)=>n.toLocaleString(document.documentElement.lang,{maximumFractionDigits:d,minimumFractionDigits:d});
    const logo=document.querySelector(".brand img");
    ctx.fillStyle="#111514";ctx.fillRect(0,0,1200,630);
    ctx.textAlign="left";
    if(logo?.naturalWidth)ctx.drawImage(logo,66,54,52,52);
    draw("PrintWatt",130,95,250,39,800,white);
    ctx.textAlign="right";
    draw(tr("3D printing energy audit"),1130,89,660,22,650,grey);
    ctx.textAlign="left";
    draw(String(a.state.jobName||tr("Print plan")).slice(0,60),70,207,1060,58,800,white);
    draw(recommended.material.name+" · "+recommended.printer.name,72,252,1056,24,600,grey);
    const metrics=[
      [tr("Estimated energy"),number(recommended.total)+" kWh"],
      [tr("Potential saving"),number(saving)+" kWh"],
      [tr("Estimated reduction"),number(percent,0)+"%"]
    ];
    metrics.forEach(([label,value],index)=>{
      const x=70+index*360;
      ctx.fillStyle="#202723";roundedRect(ctx,x,302,340,150,22);
      draw(label,x+25,350,290,21,650,grey);
      draw(value,x+25,414,290,42,800,index===1?lime:white);
    });
    const check=a.result.rules.some(rule=>!rule.dismissible&&rule.key!=="no-forced-change");
    const note=(check?tr("Check before printing")+" · ":"")+tr("Estimate — verify safety, material and machine limits.");
    draw(note,70,521,1060,20,600,check?"#ffcd94":grey);
    draw("alphastudiode.github.io/PrintWatt",70,572,870,20,700,lime);
    ctx.textAlign="right";
    draw("v0.9.3 beta",1130,572,160,17,600,grey);
    return canvas;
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
    if(last.state.materialPaths.some(path=>path.material.custom)){
      status("Custom filament profiles stay on this device. Download a report to share these results.");return;
    }
    try{
      const url=shareUrl();
      if(navigator.share){
        try{await navigator.share({title:tr("PrintWatt analysis"),text:tr("Open this PrintWatt configuration and compare the print plans."),url});status("Analysis shared.");return;}
        catch(error){if(error.name==="AbortError")return;}
      }
      await copyText(url);status("Share link copied.");
    }catch{status("Could not share the link. Download the report instead.");}
  }
  window.addEventListener("printwatt:audit",e=>{last=e.detail;});
  $("copyReport")?.addEventListener("click",async()=>{
    if(!last)return status("Analyze a print first.");
    try{await copyText(reportText(last));status("Report copied.");}
    catch{status("Clipboard unavailable. Download the report instead.");}
  });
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
