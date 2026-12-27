const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[c]));
const gi=window.PrintWattGuideI18n||{category:x=>x,tip:x=>x,tag:x=>x,notice:()=>""};
const ui=window.PrintWattI18n||{t:x=>x,language:"en"};
const groups=[...new Set(GUIDE_TIPS.map(t=>t.category))];
const sectionId=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
const toc=document.getElementById("tocList");
const host=document.getElementById("guideSections");
const noticeHost=document.getElementById("translationNotice");
const resultsStatus=document.getElementById("guideResultsStatus");

function localizedTip(t){return gi.tip(t);}
function evidenceFor(t){
  const tags=(t.tags||[]).map(x=>x.toLowerCase());
  if(tags.some(x=>["wattmeter","measurement","total energy"].includes(x)))return {source:"User measurement",confidence:"High",cls:"measured"};
  if(tags.some(x=>["safety","electrical","flame","manufacturer data"].includes(x)))return {source:"Manufacturer documentation required",confidence:"Check manually",cls:"manufacturer"};
  if(tags.some(x=>["calibration","experimental","temperature test","adhesion test"].includes(x))||/^test |^find /i.test(t.title))return {source:"Test required",confidence:"Experimental",cls:"starter"};
  if(t.category==="Before you press Print")return {source:"Failure-prevention checklist",confidence:"High",cls:"community"};
  return {source:"General FDM practice",confidence:"Likely",cls:"community"};
}
function searchKey(value){
  return value.toLocaleLowerCase(ui.language).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("ł","l");
}
function searchableText(original,localized){
  return searchKey([original.title,original.summary,original.how,...original.tags,...original.tags.map(tag=>gi.tag(tag)),localized.title,localized.summary,localized.how,gi.category(original.category)].join(" "));
}
const guideIndex=GUIDE_TIPS.map(original=>{
  const view=localizedTip(original);
  return {original,view,search:searchableText(original,view)};
});
function build(filter=""){
  const terms=searchKey(filter).trim().split(/\s+/);
  let shown=0;
  host.innerHTML="";
  toc.innerHTML="";
  groups.forEach(group=>{
    const tips=guideIndex.filter(x=>x.original.category===group&&terms.every(term=>x.search.includes(term)));
    if(!tips.length)return;
    shown+=tips.length;
    const sid=sectionId(group);
    const top=document.createElement("a");top.href="#"+sid;top.textContent=gi.category(group);toc.appendChild(top);
    tips.forEach(({original,view})=>{const a=document.createElement("a");a.href="#"+original.id;a.className="sub";a.textContent=view.title;toc.appendChild(a);});
    const section=document.createElement("section");section.className="guide-section";section.id=sid;
    section.innerHTML=`<h2>${esc(gi.category(group))}</h2>`+tips.map(({original,view})=>`<article class="guide-tip" id="${original.id}">
      <h3><a href="#${original.id}">${esc(view.title)} #</a></h3>
      <p>${esc(view.summary)}</p>
      <p class="howto"><strong>${esc(ui.t("How to apply it:"))}</strong> ${esc(view.how)}</p>
      ${(()=>{const ev=evidenceFor(original);return `<div class="tip-evidence"><span class="source-badge source-${ev.cls}">${esc(ui.t(ev.source))}</span><span class="confidence">${esc(ui.t(ev.confidence))}</span></div>`;})()}
      <div class="tip-meta"><span>${esc(ui.t("Impact:"))} ${esc(ui.t(original.impact))}</span><span>${esc(ui.t("Cost:"))} ${esc(ui.t(original.cost))}</span>${original.tags.map(x=>`<span>${esc(gi.tag(x))}</span>`).join("")}</div>
    </article>`).join("");
    host.appendChild(section);
  });
  document.getElementById("noGuideResults").classList.toggle("hidden",shown>0);if(resultsStatus)resultsStatus.textContent=`${shown} ${ui.t("tips shown")}`;
}
const notice=gi.notice();
if(noticeHost&&notice){noticeHost.textContent=notice;noticeHost.classList.remove("hidden");}
document.getElementById("guideSearch").addEventListener("input",e=>build(e.target.value));
build(document.getElementById("guideSearch").value);
