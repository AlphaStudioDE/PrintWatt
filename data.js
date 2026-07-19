const MATERIALS = [
  {id:"PLA",name:"PLA",energy:1.0,nozzle:[190,230],bed:[0,65],enclosure:false,dry:"low",ok:{decorative:1,prototype:1,enclosure:1,mechanical:.4,outdoor:0,heat:0,flexible:0,lamp:1,electrical:.3}},
  {id:"PVB",name:"PVB",energy:1.15,nozzle:[190,230],bed:[45,70],enclosure:false,dry:"medium",ok:{decorative:1,prototype:1,enclosure:.2,mechanical:0,outdoor:0,heat:0,flexible:0,lamp:1,electrical:0}},
  {id:"PETG",name:"PETG",energy:1.45,nozzle:[225,255],bed:[65,85],enclosure:false,dry:"medium",ok:{decorative:1,prototype:1,enclosure:1,mechanical:.7,outdoor:.6,heat:.5,flexible:0,lamp:.5,electrical:.5}},
  {id:"ABS",name:"ABS",energy:2.2,nozzle:[235,270],bed:[90,110],enclosure:true,dry:"medium",ok:{decorative:1,prototype:1,enclosure:1,mechanical:.7,outdoor:.2,heat:.7,flexible:0,lamp:.4,electrical:.5}},
  {id:"ASA",name:"ASA",energy:2.35,nozzle:[240,275],bed:[90,110],enclosure:true,dry:"medium",ok:{decorative:1,prototype:1,enclosure:1,mechanical:.7,outdoor:1,heat:.7,flexible:0,lamp:.4,electrical:.5}},
  {id:"TPU",name:"TPU",energy:1.7,nozzle:[210,250],bed:[30,60],enclosure:false,dry:"high",ok:{decorative:.5,prototype:.7,enclosure:0,mechanical:.4,outdoor:.5,heat:.2,flexible:1,lamp:.2,electrical:.2}},
  {id:"ABS-GF",name:"ABS-GF",energy:2.55,nozzle:[245,285],bed:[95,115],enclosure:true,dry:"medium",ok:{decorative:.2,prototype:.2,enclosure:.8,mechanical:1,outdoor:.2,heat:.7,flexible:0,lamp:.1,electrical:.5}},
  {id:"ABS-FR",name:"ABS-FR",energy:2.7,nozzle:[245,285],bed:[95,115],enclosure:true,dry:"medium",flame:true,ok:{decorative:.1,prototype:.1,enclosure:1,mechanical:.6,outdoor:.2,heat:.7,flexible:0,lamp:.5,electrical:1}},
  {id:"PC-ABS",name:"PC-ABS",energy:3.0,nozzle:[260,300],bed:[100,120],enclosure:true,dry:"high",ok:{decorative:.1,prototype:.1,enclosure:1,mechanical:1,outdoor:.3,heat:1,flexible:0,lamp:.1,electrical:.6}},
  {id:"PA",name:"Nylon / PA",energy:3.05,nozzle:[245,300],bed:[70,110],enclosure:true,dry:"very high",ok:{decorative:.1,prototype:.1,enclosure:.4,mechanical:1,outdoor:.5,heat:1,flexible:.4,lamp:.1,electrical:.3}},
  {id:"PA-CF",name:"PA-CF",energy:3.35,nozzle:[260,310],bed:[80,110],enclosure:true,dry:"very high",ok:{decorative:.1,prototype:.1,enclosure:.8,mechanical:1,outdoor:.5,heat:1,flexible:0,lamp:.1,electrical:.5}},
  {id:"PET-CF",name:"PET-CF",energy:2.55,nozzle:[250,290],bed:[75,100],enclosure:true,dry:"high",ok:{decorative:.1,prototype:.1,enclosure:.8,mechanical:1,outdoor:.6,heat:1,flexible:0,lamp:.1,electrical:.5}}
];
const DATA_VERSION="2026-07-19";
MATERIALS.forEach(material=>{material.evidence={quality:"starter-heuristic",reviewed:DATA_VERSION,url:"methodology.html#material-data",basis:"Conservative generic FDM ranges and suitability heuristics; verify the exact filament manufacturer's technical data sheet."};});

const COMMON = MATERIALS.map(m=>m.id);
const LOW_TEMP = ["PLA","PETG","TPU"];
const EVERYDAY = ["PLA","PETG","TPU","ABS","ASA"];
const ENGINEERING = ["PLA","PETG","TPU","ABS","ASA","ABS-GF","PA","PA-CF","PET-CF"];
const PRUSA_RANGE = ["PLA","PVB","PETG","TPU","ABS","ASA","PA"];
const officialNote = enclosure => enclosure
  ? "Conservative material subset for the enclosed factory configuration; verify the exact nozzle, build plate and filament profile."
  : "Conservative material subset for the open factory configuration; warp-prone materials still require suitable thermal control.";
const printer = (id,manufacturer,model,volume,enclosure,defaultPower,nozzles,materials,url,note=officialNote(enclosure)) => ({
  id,manufacturer,name:`${manufacturer} ${model}`,volume,enclosure,size:0,defaultPower,nozzles,materials,
  compatibilityEvidence:{reviewed:DATA_VERSION,url,note}
});
const DEFAULT_PRINTERS = [
  printer("a1-mini","Bambu Lab","A1 mini",[180,180,180],false,95,[.2,.4,.6,.8],LOW_TEMP,"https://us.store.bambulab.com/products/a1-mini"),
  printer("bambu-a1","Bambu Lab","A1",[256,256,256],false,110,[.2,.4,.6,.8],LOW_TEMP,"https://us.store.bambulab.com/products/a1"),
  printer("bambu-p1p","Bambu Lab","P1P",[256,256,256],false,130,[.2,.4,.6,.8],LOW_TEMP,"https://bambulab.com/en-us/p1p"),
  printer("bambu-p1s","Bambu Lab","P1S",[256,256,256],true,145,[.2,.4,.6,.8],EVERYDAY,"https://us.store.bambulab.com/collections/3d-printer/products/p1s"),
  printer("bambu-x1c","Bambu Lab","X1 Carbon",[256,256,256],true,155,[.2,.4,.6,.8],ENGINEERING,"https://bambulab.com/en-us/x1"),

  printer("prusa-mini-plus","Prusa","MINI+",[180,180,180],false,90,[.25,.4,.6,.8],PRUSA_RANGE,"https://www.prusa3d.com/en/product/original-prusa-mini-kit-6/"),
  printer("prusa-mk3s-plus","Prusa","MK3S+",[250,210,210],false,105,[.25,.4,.6,.8],PRUSA_RANGE,"https://www.prusa3d.com/product/original-prusa-i3-mk3s-3d-printer-3/"),
  printer("prusa-mk4s","Prusa","MK4S",[250,210,220],false,110,[.25,.4,.6,.8],PRUSA_RANGE,"https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-5/"),
  printer("prusa-core-one","Prusa","CORE One+",[250,220,270],true,145,[.25,.4,.6,.8],ENGINEERING,"https://www.prusa3d.com/product/prusa-core-one/"),
  printer("prusa-xl","Prusa","XL",[360,360,360],false,190,[.25,.4,.6,.8],PRUSA_RANGE,"https://www.prusa3d.com/product/original-prusa-xl-3/"),

  printer("ender-3-v2","Creality","Ender-3 V2",[220,220,250],false,115,[.4,.6,.8],LOW_TEMP,"https://www.creality.com/products/ender-3-v2-3d-printer"),
  printer("ender-3-v3-se","Creality","Ender-3 V3 SE",[220,220,250],false,120,[.4,.6,.8],LOW_TEMP,"https://store.creality.com/products/ender-3-v3-se-3d-printer"),
  printer("ender-3-v3-ke","Creality","Ender-3 V3 KE",[220,220,240],false,130,[.4,.6,.8],LOW_TEMP,"https://store.creality.com/products/ender-3-v3-ke-3d-printer"),
  printer("ender-3-v3","Creality","Ender-3 V3",[220,220,250],false,135,[.4,.6,.8],EVERYDAY,"https://www.creality.com/products/creality-ender-3-v3"),
  printer("ender-3-v3-plus","Creality","Ender-3 V3 Plus",[300,300,330],false,175,[.4,.6,.8],EVERYDAY,"https://store.creality.com/products/ender-3-v3-plus-3d-printer"),
  printer("creality-k1","Creality","K1",[220,220,250],true,160,[.4,.6,.8],EVERYDAY,"https://www.creality.com/products/creality-k1-3d-printer"),
  printer("k1c","Creality","K1C",[220,220,250],true,170,[.4,.6,.8],ENGINEERING,"https://www.creality.com/products/k1c-carbon-3d-printer"),
  printer("creality-k1-max","Creality","K1 Max",[300,300,300],true,210,[.4,.6,.8],ENGINEERING,"https://www.creality.com/products/creality-k1-max-3d-printer"),
  printer("creality-k2-plus","Creality","K2 Plus",[350,350,350],true,250,[.4,.6,.8],ENGINEERING,"https://store.creality.com/products/creality-k2-plus-combo-3d-printer"),

  printer("anycubic-kobra-2-neo","Anycubic","Kobra 2 Neo",[250,220,220],false,125,[.4,.6,.8],LOW_TEMP,"https://store.anycubic.com/products/kobra-2-neo"),
  printer("anycubic-kobra-3","Anycubic","Kobra 3",[250,250,260],false,145,[.4,.6,.8],LOW_TEMP,"https://eu.anycubic.com/products/kobra-3"),
  printer("kobra-3-max","Anycubic","Kobra 3 Max Combo",[420,420,500],false,260,[.4,.6,.8],EVERYDAY,"https://store.anycubic.com/collections/kobra-3-series/products/kobra-3-max"),
  printer("kobra-s1","Anycubic","Kobra S1 Combo",[250,250,250],true,180,[.4,.6,.8],EVERYDAY,"https://store.anycubic.com/products/kobra-s1"),
  printer("anycubic-kobra-s1-max","Anycubic","Kobra S1 Max",[350,350,350],true,240,[.4,.6,.8],ENGINEERING,"https://store.anycubic.com/collections/fdm-printer/products/kobra-s1-max"),

  printer("elegoo-neptune-4","ELEGOO","Neptune 4 / 4 Pro",[225,225,265],false,130,[.4,.6,.8],LOW_TEMP,"https://www.elegoo.com/products/elegoo-neptune-4-pro-fdm-3d-printer"),
  printer("elegoo-neptune-4-plus","ELEGOO","Neptune 4 Plus",[320,320,385],false,185,[.4,.6,.8],EVERYDAY,"https://www.elegoo.com/products/neptune-4-plus-fdm-3d-printer"),
  printer("elegoo-neptune-4-max","ELEGOO","Neptune 4 Max",[420,420,480],false,250,[.4,.6,.8],EVERYDAY,"https://www.elegoo.com/products/neptune-4-max-fdm-3d-printer"),
  printer("neptune-3-max","ELEGOO","Neptune 3 Max",[420,420,500],false,250,[.4,.6,.8],EVERYDAY,"https://www.elegoo.com/collections/neptune-series-fdm-printers/products/elegoo-neptune-3-max-fdm-3d-printer-massive-printing-size-of-420x420x500mm"),
  printer("elegoo-centauri","ELEGOO","Centauri",[256,256,256],false,145,[.4,.6,.8],LOW_TEMP,"https://www.elegoo.com/en-gb/products/centauri"),
  printer("elegoo-centauri-carbon","ELEGOO","Centauri Carbon",[256,256,256],true,170,[.4,.6,.8],ENGINEERING,"https://www.elegoo.com/products/centauri-carbon"),

  printer("qidi-q1-pro","QIDI","Q1 Pro",[245,245,240],true,180,[.2,.4,.6,.8],ENGINEERING,"https://us.qidi3d.com/products/q1-pro-3d-printer"),
  printer("qidi-plus4","QIDI","Plus4",[305,305,280],true,220,[.2,.4,.6,.8],ENGINEERING,"https://qidi3d.com/products/plus4-3d-printer"),
  printer("qidi-xmax3","QIDI","X-Max 3",[325,325,315],true,235,[.2,.4,.6,.8],ENGINEERING,"https://qidi3d.com/products/qidi-x-max-3"),

  printer("flashforge-ad5m","Flashforge","Adventurer 5M",[220,220,220],false,135,[.25,.4,.6,.8],LOW_TEMP,"https://www.flashforge.com/products/adventurer-5m-3d-printer"),
  printer("flashforge-ad5m-pro","Flashforge","Adventurer 5M Pro",[220,220,220],true,155,[.25,.4,.6,.8],EVERYDAY,"https://www.flashforge.com/products/adventurer-5m-pro-3d-printer"),

  printer("sovol-sv06","Sovol","SV06",[220,220,250],false,120,[.4,.6,.8],LOW_TEMP,"https://www.sovol3d.com/products/sovol-sv06-direct-drive-3d-printer"),
  printer("sovol-sv06-plus","Sovol","SV06 Plus",[300,300,340],false,170,[.4,.6,.8],EVERYDAY,"https://www.sovol3d.com/products/sovol-sv06-plus"),
  printer("sovol-sv08","Sovol","SV08",[350,350,345],false,220,[.2,.4,.6,.8],EVERYDAY,"https://www.sovol3d.com/products/sovol-sv08-3d-printer"),

  printer("u1","Snapmaker","U1",[270,270,270],false,175,[.4,.6],LOW_TEMP,"https://www.snapmaker.com/en-US/snapmaker-u1/specs","Basic configuration. Engineering materials require the appropriate cover and wear-resistant nozzle."),
  printer("ultimaker-s5","UltiMaker","S5",[330,240,300],false,180,[.25,.4,.6,.8],EVERYDAY,"https://ultimaker.com/3d-printers/s-series/ultimaker-s5/","Partly enclosed factory configuration; exact print-core and material combinations remain authoritative."),
  printer("ultimaker-s7","UltiMaker","S7",[330,240,300],true,185,[.25,.4,.6,.8],ENGINEERING,"https://ultimaker.com/3d-printers/s-series/ultimaker-s7/","Use the official Marketplace profile for the installed print core and material combination.")
];
DEFAULT_PRINTERS.forEach(profile=>{profile.size=profile.size||Math.min(5,Math.max(1,Math.ceil(profile.volume[0]*profile.volume[1]/45000)));profile.powerEvidence={quality:"starter",reviewed:DATA_VERSION,note:"Average-power placeholder, not the rated PSU value. Replace with a wattmeter measurement for this material and job."};});
