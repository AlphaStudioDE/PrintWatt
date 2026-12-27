(() => {
  "use strict";
  const root=document.documentElement;
  const preference=matchMedia("(prefers-color-scheme: dark)");
  const key="printwatt-theme-v1";
  let choice;
  try{choice=localStorage.getItem(key);}catch{}
  function applyTheme(){
    const dark=choice==="dark"||(choice!=="light"&&preference.matches);
    root.dataset.theme=dark?"dark":"light";
    const toggle=document.getElementById("themeSwitch");
    if(toggle){
      toggle.setAttribute("aria-pressed",String(dark));
      toggle.innerHTML=icon(dark?"sun":"moon");
    }
  }
  applyTheme();
  preference.addEventListener("change",applyTheme);
  const shapes={
    globe:"M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20",
    moon:"M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
    sun:"M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M20 20l-1.5-1.5M4 20l1.5-1.5M20 4l-1.5 1.5",
    menu:"M3 7h18M3 12h18M3 17h18",
    close:"M5 5l14 14M19 5 5 19",
    cube:"m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
    code:"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
    upload:"M12 16V3m-6 6 6-6 6 6M3 15v5h18v-5",
    diagonal:"M5 6l14 13M6 19h13V6",
    right:"M4 12h16m-7-7 7 7-7 7",left:"M20 12H4m7-7-7 7 7 7",
    play:"M7 4v16l13-8Z",
    edit:"M4 16l13-13 4 4L8 20l-5 1ZM14 6l4 4",
    printer:"M4 20V4h16v16M2 21h20M4 9h5m6 0h5M9 7h6v5H9zM12 12v2M8 18h8",
    sliders:"M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z",
    shield:"M12 2 3.5 5v6c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5zM8 12l3 3 5-6",
    pulse:"M2 12h5l4-9 4 18 3-9h4"
  };
  function icon(name){
    return '<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[name]+'"/></svg>';
  }
  window.addEventListener("DOMContentLoaded",()=>{
    const byId=id=>document.getElementById(id);
    document.querySelectorAll("[data-icon]").forEach(node=>{node.innerHTML=icon(node.dataset.icon);});
    applyTheme();
    byId("themeSwitch")?.addEventListener("click",()=>{
      choice=root.dataset.theme==="light"?"dark":"light";
      try{localStorage.setItem(key,choice);}catch{}
      applyTheme();
    });
    const button=byId("menuSwitch");
    if(button){
      function menu(open){
        button.setAttribute("aria-expanded",String(open));
        button.innerHTML=icon(open?"close":"menu");
        byId("siteNav").classList.toggle("expanded",open);
      }
      button.addEventListener("click",event=>{
        const open=button.getAttribute("aria-expanded")!=="true";
        menu(open);
        if(open&&event.detail===0)byId("siteNav").querySelector("a")?.focus();
      });
      document.addEventListener("keydown",event=>{
        if(event.key==="Escape"&&button.getAttribute("aria-expanded")==="true"){
          menu(false);button.focus();
        }
      });
      document.addEventListener("click",event=>{
        if(button.getAttribute("aria-expanded")==="true"&&!button.contains(event.target))menu(false);
      });
      document.addEventListener("focusin",event=>{
        if(!event.target.closest(".topbar")&&button.getAttribute("aria-expanded")==="true")menu(false);
      });
    }
    const form=byId("auditForm");
    if(form)bindEstimator(form,byId);
  });

  function bindEstimator(form,byId){
    const t=window.PrintWattI18n.t;
    const format=(n,d=2)=>n.toLocaleString(root.lang,{maximumFractionDigits:d,minimumFractionDigits:d});
    const write=(id,value)=>{const el=byId(id);if(el.textContent!==value)el.textContent=value;};
    const setRing=(id,ratio)=>byId(id).setAttribute("stroke-dasharray",Math.max(0,100*ratio-(ratio>0&&ratio<1?1.5:0))+" 100");
    function refresh(){
      const s=window.PrintWattApp.getState();
      const incomplete=s.materialPaths.length>1&&s.materialPaths.some(p=>!(p.grams>0));
      const valid=!form.querySelector(":invalid")&&!incomplete;
      const jump=byId("liveJump");
      jump.classList.toggle("hidden",!!s.printer);
      const preview=s.printer&&valid?window.PrintWattApp.preview(s):null;
      const current=preview?.current;
      const usable=current&&Number.isFinite(current.total)&&Number.isFinite(current.cost);
      const printShare=usable&&current.total?current.printEnergy/current.total:0;
      const dryShare=usable&&current.total?current.dryEnergy/current.total:0;
      setRing("printRing",printShare);
      setRing("dryerRing",dryShare);
      byId("dryerRing").setAttribute("stroke-dashoffset",String(-100*printShare));
      write("liveTotal",usable?format(current.total):"—");
      write("livePrint",usable?format(current.printEnergy)+" kWh":"—");
      write("liveDry",usable?format(current.dryEnergy)+" kWh":"—");
      byId("liveFeederRow").classList.toggle("hidden",!s.feeder);
      write("liveFeeder",!usable||!s.feeder?"—":s.feeder.mode==="included"?t("In printing"):t("{value} kWh in drying",{value:format(current.feederEnergy,3)}));
      write("liveCost",usable?format(current.cost)+(s.currency==="OTHER"?"":" "+s.currency):"—");
      write("liveTime",s.printHours>0?format(s.printHours)+" h":"—");
      write("liveMass",s.grams>0?format(s.grams,1)+" g":"—");
      const empty=incomplete?t("Check material amounts."):t("Check the highlighted fields.");
      const note=!s.printer?t("Select a printer to estimate energy."):usable?s.printer.name+" · "+preview.source:empty;
      write("liveSource",note);
      write("compactTotal",usable?"≈ "+format(current.total)+" kWh":t("Live estimate"));
      const warnings=usable?preview.warnings:[];
      const warning=byId("liveWarning");
      warning.classList.toggle("hidden",warnings.length===0);
      write("liveWarning",warnings.length?warnings[0].title+(warnings.length>1?" (+"+(warnings.length-1)+")":""):"");
    }
    let timer;
    function schedule(){clearTimeout(timer);timer=setTimeout(refresh,100);}
    ["input","change","click"].forEach(name=>form.addEventListener(name,schedule));
    window.addEventListener("printwatt:edit",schedule);
    window.addEventListener("printwatt:audit",schedule);
    window.addEventListener("pageshow",schedule);
    byId("compactAnalyze").addEventListener("click",()=>form.requestSubmit());
    refresh();
  }
})();
