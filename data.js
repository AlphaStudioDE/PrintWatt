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
const DATA_VERSION="2026-07-18";
MATERIALS.forEach(material=>{material.evidence={quality:"starter-heuristic",reviewed:DATA_VERSION,url:"methodology.html#material-data",basis:"Conservative generic FDM ranges and suitability heuristics; verify the exact filament manufacturer's technical data sheet."};});

const COMMON = MATERIALS.map(m=>m.id);
const LOW_TEMP = ["PLA","PVB","PETG","TPU"];
const DEFAULT_PRINTERS = [
  {id:"u1",name:"Snapmaker U1",volume:[270,270,270],enclosure:false,size:2,defaultPower:175,nozzles:[.4,.6],materials:["PLA","PETG","TPU"],compatibilityEvidence:{reviewed:DATA_VERSION,url:"https://www.snapmaker.com/en-US/snapmaker-u1/specs",note:"Basic configuration. Engineering materials require optional top cover and, for composites, a hardened nozzle."}},
  {id:"prusa-xl",name:"Prusa XL",volume:[360,360,360],enclosure:false,size:4,defaultPower:190,nozzles:[.25,.4,.6,.8],materials:LOW_TEMP,compatibilityEvidence:{reviewed:DATA_VERSION,url:"https://www.prusa3d.com/product/original-prusa-xl-3/",note:"Conservative subset for the open configuration; additional materials may require an enclosure."}},
  {id:"kobra-s1",name:"Anycubic Kobra S1 Combo",volume:[250,250,250],enclosure:true,size:2,defaultPower:180,nozzles:[.4,.6,.8],materials:["PLA","PETG","TPU","ABS","ASA"],compatibilityEvidence:{reviewed:DATA_VERSION,url:"https://store.anycubic.com/products/kobra-s1",note:"Official supported-filament list; engineering and filled materials still require exact hotend/nozzle verification."}},
  {id:"kobra-3-max",name:"Anycubic Kobra 3 Max Combo",volume:[420,420,500],enclosure:false,size:5,defaultPower:260,nozzles:[.4,.6,.8],materials:["PLA","PETG","TPU","ABS"],compatibilityEvidence:{reviewed:DATA_VERSION,url:"https://store.anycubic.com/products/kobra-3-max-combo",note:"Manufacturer list; warp-prone materials still trigger the enclosure rule."}},
  {id:"k1c",name:"Creality K1C",volume:[220,220,250],enclosure:true,size:2,defaultPower:170,nozzles:[.4,.6,.8],materials:["PLA","PETG","TPU","ABS","ASA","PA-CF","PET-CF"],compatibilityEvidence:{reviewed:DATA_VERSION,url:"https://www.creality.com/products/k1c-carbon-3d-printer",note:"Conservative subset of the official supported-filament list."}},
  {id:"neptune-3-max",name:"Elegoo Neptune 3 Max",volume:[420,420,500],enclosure:false,size:5,defaultPower:250,nozzles:[.4,.6,.8],materials:["PLA","PETG","TPU","ABS","ASA"],compatibilityEvidence:{reviewed:DATA_VERSION,url:"https://www.elegoo.com/collections/neptune-series-fdm-printers/products/elegoo-neptune-3-max-fdm-3d-printer-massive-printing-size-of-420x420x500mm",note:"Manufacturer list; ABS/ASA still trigger the enclosure rule."}},
  {id:"a1-mini",name:"Bambu Lab A1 mini",volume:[180,180,180],enclosure:false,size:1,defaultPower:95,nozzles:[.2,.4,.6,.8],materials:["PLA","PETG","TPU"],compatibilityEvidence:{reviewed:DATA_VERSION,url:"https://us.store.bambulab.com/products/a1-mini",note:"Official ideal-material subset. High-temperature and fibre-filled materials are not recommended."}}
];
DEFAULT_PRINTERS.forEach(printer=>{printer.powerEvidence={quality:"starter",reviewed:DATA_VERSION,note:"Average-power placeholder, not the rated PSU value. Replace with a wattmeter measurement for this material and job."};});
