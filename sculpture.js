(() => {
  const models=[["spiral","Spiral vase"],["gear","Helical gear"],["wave","Wave lamp"]];
  const art=document.getElementById("modelArt"),tr=window.PrintWattI18n.t;
  let index=0;
  function show(step){
    index=(index+step+models.length)%models.length;
    const [file,label]=models[index];
    art.src="icons/"+file+".webp";
    document.getElementById("modelName").textContent=tr(label);
    document.getElementById("modelCode").textContent="PW / 0"+(index+1);
    if(step&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
      art.animate([{opacity:.4,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:280,easing:"ease-out"});
    }
  }
  document.getElementById("prevModel").addEventListener("click",()=>show(-1));
  document.getElementById("nextModel").addEventListener("click",()=>show(1));
  show(0);
})();
