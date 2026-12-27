(() => {
  "use strict";
  const tr=s=>window.PrintWattI18n?window.PrintWattI18n.t(s):s;
  const install=document.getElementById("installApp");
  const connection=document.getElementById("connectionStatus");
  const toast=document.getElementById("appStatus");
  const updateButton=document.getElementById("updateApp");
  let promptEvent=null,updateRequested=false;
  function announce(message){if(!toast)return;toast.textContent=message;toast.classList.add("show");clearTimeout(announce.timer);announce.timer=setTimeout(()=>toast.classList.remove("show"),2500);}
  async function updateConnection(){
    if(!connection)return;let reachable=false;
    if(navigator.onLine){try{const response=await fetch("./manifest.webmanifest",{method:"HEAD",cache:"no-store"});reachable=response.ok;}catch(e){}}
    connection.textContent=tr(reachable?"App online":"Offline cache");connection.classList.toggle("offline",!reachable);
    if(!reachable)announce(tr("PrintWatt is using its local offline cache."));
  }
  addEventListener("online",updateConnection);addEventListener("offline",updateConnection);updateConnection();
  addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;install?.classList.remove("hidden");});
  install?.addEventListener("click",async()=>{if(!promptEvent)return;promptEvent.prompt();const choice=await promptEvent.userChoice;if(choice.outcome==="accepted")announce("PrintWatt installed.");promptEvent=null;install.classList.add("hidden");});
  addEventListener("appinstalled",()=>{announce("PrintWatt installed.");install?.classList.add("hidden");});
  if("serviceWorker" in navigator && ["http:","https:"].includes(location.protocol)){
    addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").then(reg=>{
      const showUpdate=()=>{updateButton?.classList.remove("hidden");announce(tr("A new version is ready. Use Update app when convenient."));};
      if(reg.waiting)showUpdate();
      reg.addEventListener("updatefound",()=>{const worker=reg.installing;worker?.addEventListener("statechange",()=>{if(worker.state==="installed"&&navigator.serviceWorker.controller)showUpdate();});});
      updateButton?.addEventListener("click",()=>{updateRequested=true;if(reg.waiting)reg.waiting.postMessage({type:"SKIP_WAITING"});else location.reload();});
      reg.update().catch(()=>{});
    }).catch(err=>console.warn("Service worker registration failed",err)));
    let reloading=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(updateRequested&&!reloading){reloading=true;location.reload();}});
  }
})();
