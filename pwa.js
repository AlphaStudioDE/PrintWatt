(() => {
  "use strict";
  const tr=s=>window.PrintWattI18n?window.PrintWattI18n.t(s):s;
  const install=document.getElementById("installApp");
  const connection=document.getElementById("connectionStatus");
  const toast=document.getElementById("appStatus");
  let promptEvent=null;
  function announce(message){if(!toast)return;toast.textContent=message;toast.classList.add("show");clearTimeout(announce.timer);announce.timer=setTimeout(()=>toast.classList.remove("show"),2500);}
  function updateConnection(){
    if(!connection)return;const online=navigator.onLine;connection.textContent=tr(online?"Online":"Offline");connection.classList.toggle("offline",!online);
    if(!online)announce(tr("Offline")+" — PrintWatt remains available from the local cache.");
  }
  addEventListener("online",updateConnection);addEventListener("offline",updateConnection);updateConnection();
  addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;install?.classList.remove("hidden");});
  install?.addEventListener("click",async()=>{if(!promptEvent)return;promptEvent.prompt();const choice=await promptEvent.userChoice;if(choice.outcome==="accepted")announce("PrintWatt installed.");promptEvent=null;install.classList.add("hidden");});
  addEventListener("appinstalled",()=>{announce("PrintWatt installed.");install?.classList.add("hidden");});
  if("serviceWorker" in navigator && ["http:","https:"].includes(location.protocol)){
    addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").then(reg=>{
      if(reg.waiting)announce("A new offline version is ready.");
    }).catch(err=>console.warn("Service worker registration failed",err)));
  }
})();
