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
const DATA_VERSION="2026-12-27";
MATERIALS.forEach(material=>{material.evidence={quality:"starter-heuristic",reviewed:"2026-07-19",url:"methodology.html#material-data",basis:"Conservative generic FDM ranges and suitability heuristics; verify the exact filament manufacturer's technical data sheet."};});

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
  printer("a1-mini","Bambu Lab","A1 mini",[180,180,180],false,95,[.2,.4,.6,.8],LOW_TEMP,"https://cdn1.bambulab.com/documentation/quick-start-f507128172bdf/Quick%20start%20guide%20-%20A1%20mini-EN.pdf#page=14"),
  printer("bambu-a1","Bambu Lab","A1",[256,256,256],false,110,[.2,.4,.6,.8],LOW_TEMP,"https://cdn1.bambulab.com/documentation/quick-start-a75adcb1d5d5e/Quick%20Start%20Guide%20for%20A1.pdf#page=22"),
  printer("bambu-p1p","Bambu Lab","P1P",[256,256,256],false,130,[.2,.4,.6,.8],LOW_TEMP,"https://bambulab.com/en-us/p1p"),
  printer("bambu-p1s","Bambu Lab","P1S",[256,256,256],true,145,[.2,.4,.6,.8],EVERYDAY,"https://us.store.bambulab.com/collections/3d-printer/products/p1s"),
  printer("bambu-x1c","Bambu Lab","X1 Carbon",[256,256,256],true,155,[.2,.4,.6,.8],ENGINEERING,"https://public-cdn.bambulab.com/store/bambulab-X1-carbon-tech-specs.pdf?v=20250125035215#page=1"),

  printer("prusa-mini-plus","Prusa","MINI+",[180,180,180],false,90,[.25,.4,.6,.8],PRUSA_RANGE,"https://www.prusa3d.com/en/product/original-prusa-mini/"),
  printer("prusa-mk3s-plus","Prusa","MK3S+",[250,210,210],false,105,[.25,.4,.6,.8],PRUSA_RANGE,"https://www.prusa3d.com/product/original-prusa-i3-mk3s-10th-anniversary-edition-3d-printer/"),
  printer("prusa-mk4s","Prusa","MK4S",[250,210,220],false,110,[.25,.4,.6,.8],PRUSA_RANGE,"https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-5/"),
  printer("prusa-core-one","Prusa","CORE One+",[250,220,270],true,145,[.25,.4,.6,.8],ENGINEERING,"https://www.prusa3d.com/p/core-one-plus/"),
  printer("prusa-xl","Prusa","XL",[360,360,360],false,190,[.25,.4,.6,.8],PRUSA_RANGE,"https://www.prusa3d.com/product/original-prusa-xl-3/"),

  printer("ender-3-v2","Creality","Ender-3 V2",[220,220,250],false,115,[.4,.6,.8],LOW_TEMP,"https://www.creality.com/products/ender-3-v2-3d-printer"),
  printer("ender-3-v3-se","Creality","Ender-3 V3 SE",[220,220,250],false,120,[.4,.6,.8],LOW_TEMP,"https://www.creality.com/support/creality-ender-3-v3-se"),
  printer("ender-3-v3-ke","Creality","Ender-3 V3 KE",[220,220,240],false,130,[.4,.6,.8],LOW_TEMP,"https://www.creality.com/support/creality-ender-3-v3-ke"),
  printer("ender-3-v3","Creality","Ender-3 V3",[220,220,250],false,135,[.4,.6,.8],EVERYDAY,"https://www.creality.com/products/creality-ender-3-v3"),
  printer("ender-3-v3-plus","Creality","Ender-3 V3 Plus",[300,300,330],false,175,[.4,.6,.8],EVERYDAY,"https://store.creality.com/products/ender-3-v3-plus-3d-printer"),
  printer("creality-k1","Creality","K1",[220,220,250],true,160,[.4,.6,.8],EVERYDAY,"https://www.creality.com/support/creality-k1-3d-printer"),
  printer("k1c","Creality","K1C",[220,220,250],true,170,[.4,.6,.8],ENGINEERING,"https://www.creality.com/products/k1c-carbon-3d-printer"),
  printer("creality-k1-max","Creality","K1 Max",[300,300,300],true,210,[.4,.6,.8],ENGINEERING,"https://www.creality.com/products/creality-k1-max-3d-printer"),
  printer("creality-k2-plus","Creality","K2 Plus",[350,350,350],true,250,[.4,.6,.8],ENGINEERING,"https://www.creality.com/products/k2-series"),

  printer("anycubic-kobra-2-neo","Anycubic","Kobra 2 Neo",[220,220,250],false,125,[.4,.6,.8],LOW_TEMP,"https://store.anycubic.com/products/kobra-2-neo"),
  printer("anycubic-kobra-3","Anycubic","Kobra 3",[250,250,260],false,145,[.4,.6,.8],LOW_TEMP,"https://eu.anycubic.com/products/kobra-3"),
  printer("kobra-3-max","Anycubic","Kobra 3 Max Combo",[420,420,500],false,260,[.4,.6,.8],EVERYDAY,"https://store.anycubic.com/collections/kobra-3-series/products/kobra-3-max"),
  printer("kobra-s1","Anycubic","Kobra S1 Combo",[250,250,250],true,180,[.4,.6,.8],EVERYDAY,"https://wiki.anycubic.com/kobra-s1/anycubic_kobra_s1_combo_user_manual-en-v1.3.pdf#page=7"),
  printer("anycubic-kobra-s1-max","Anycubic","Kobra S1 Max",[350,350,350],true,240,[.4,.6,.8],ENGINEERING,"https://store.anycubic.com/collections/fdm-printer/products/kobra-s1-max"),

  printer("elegoo-neptune-4","ELEGOO","Neptune 4 / 4 Pro",[225,225,265],false,130,[.4,.6,.8],LOW_TEMP,"https://www.elegoo.com/products/elegoo-neptune-4-pro-fdm-3d-printer"),
  printer("elegoo-neptune-4-plus","ELEGOO","Neptune 4 Plus",[320,320,385],false,185,[.4,.6,.8],EVERYDAY,"https://www.elegoo.com/products/neptune-4-plus-fdm-3d-printer"),
  printer("elegoo-neptune-4-max","ELEGOO","Neptune 4 Max",[420,420,480],false,250,[.4,.6,.8],EVERYDAY,"https://www.elegoo.com/products/neptune-4-max-fdm-3d-printer"),
  printer("neptune-3-max","ELEGOO","Neptune 3 Max",[420,420,500],false,250,[.4,.6,.8],EVERYDAY,"https://www.elegoo.com/collections/neptune-series-fdm-printers/products/elegoo-neptune-3-max-fdm-3d-printer-massive-printing-size-of-420x420x500mm"),
  printer("elegoo-centauri","ELEGOO","Centauri",[256,256,256],false,145,[.4,.6,.8],LOW_TEMP,"https://www.elegoo.com/en-gb/blogs/news/elegoo-to-open-pre-orders-for-centauri-carbon-on-february-17-bringing-reliable-corexy-3d-printing","Legacy base model: confirm the build area and equipment on your machine, not the Carbon version."),
  printer("elegoo-centauri-carbon","ELEGOO","Centauri Carbon",[256,256,256],true,170,[.4,.6,.8],ENGINEERING,"https://www.elegoo.com/products/centauri-carbon"),

  printer("qidi-q1-pro","QIDI","Q1 Pro",[245,245,240],true,180,[.2,.4,.6,.8],ENGINEERING,"https://us.qidi3d.com/products/q1-pro-3d-printer"),
  printer("qidi-plus4","QIDI","Plus4",[305,305,280],true,220,[.2,.4,.6,.8],ENGINEERING,"https://qidi3d.com/products/plus4-3d-printer"),
  printer("qidi-xmax3","QIDI","X-Max 3",[325,325,315],true,235,[.2,.4,.6,.8],ENGINEERING,"https://qidi3d.com/products/qidi-x-max-3"),

  printer("flashforge-ad5m","Flashforge","Adventurer 5M",[220,220,220],false,135,[.25,.4,.6,.8],LOW_TEMP,"https://www.flashforge.com/products/adventurer-5m-3d-printer"),
  printer("flashforge-ad5m-pro","Flashforge","Adventurer 5M Pro",[220,220,220],true,155,[.25,.4,.6,.8],EVERYDAY,"https://www.flashforge.com/products/adventurer-5m-pro-3d-printer"),

  printer("sovol-sv06","Sovol","SV06",[220,220,250],false,120,[.4,.6,.8],LOW_TEMP,"https://www.sovol3d.com/blogs/featured-blog-posts/sovol-sv06-review"),
  printer("sovol-sv06-plus","Sovol","SV06 Plus",[300,300,340],false,170,[.4,.6,.8],EVERYDAY,"https://www.sovol3d.com/products/sovol-sv06-plus"),
  printer("sovol-sv08","Sovol","SV08",[350,350,345],false,220,[.2,.4,.6,.8],EVERYDAY,"https://www.sovol3d.com/products/sovol-sv08-3d-printer"),

  printer("u1","Snapmaker","U1",[270,270,270],false,175,[.4,.6],LOW_TEMP,"https://www.snapmaker.com/en-US/snapmaker-u1/specs","Basic configuration. Engineering materials require the appropriate cover and wear-resistant nozzle."),
  printer("ultimaker-s5","UltiMaker","S5",[330,240,300],false,180,[.25,.4,.6,.8],EVERYDAY,"https://ultimaker.com/3d-printers/s-series/ultimaker-s5/","Partly enclosed factory configuration; exact print-core and material combinations remain authoritative."),
  printer("ultimaker-s7","UltiMaker","S7",[330,240,300],true,185,[.25,.4,.6,.8],ENGINEERING,"https://ultimaker.com/3d-printers/s-series/ultimaker-s7/","Use the official Marketplace profile for the installed print core and material combination.")
];
// A similar printer supplies a *planning baseline*, never a claimed wattmeter reading.
// Only explicitly documented material averages below carry manufacturer provenance.
function fromPeer(id,make,model,volume,enclosure,peerId,nozzles,materials,url,note){
  const peer=DEFAULT_PRINTERS.find(p=>p.id===peerId);
  return {...printer(id,make,model,volume,enclosure,peer.defaultPower,nozzles,materials,url,note),estimatePeer:peer.name};
}
DEFAULT_PRINTERS.push(
  fromPeer("bambu-p2s","Bambu Lab","P2S",[256,256,256],true,"bambu-p1s",[.2,.4,.6,.8],EVERYDAY,"https://blog.bambulab.com/the-icon-redefined-meet-the-p2s-a-completely-reengineered-version-of-the-ultra-productive-p1-series/"),
  fromPeer("bambu-x1e","Bambu Lab","X1E",[256,256,256],true,"bambu-x1c",[.2,.4,.6,.8],ENGINEERING,"https://cdn1.bambulab.com/x1e/spec/X1E%20Spec%28EN%29.pdf#page=1"),
  fromPeer("bambu-h2s","Bambu Lab","H2S",[340,320,340],true,"qidi-xmax3",[.2,.4,.6,.8],ENGINEERING,"https://blog.bambulab.com/h2s-the-ultimate-single-nozzle-3d-printer-now-bigger-than-ever/"),
  fromPeer("bambu-h2d","Bambu Lab","H2D",[300,320,325],true,"qidi-xmax3",[.2,.4,.6,.8],ENGINEERING,"https://cdn1.bambulab.com/documentation/h2d/en/H2D_Laser_Full_Combo_20250305.pdf#page=34","Conservative dual-nozzle build volume. A single nozzle may reach a larger area."),
  fromPeer("bambu-h2c","Bambu Lab","H2C",[300,320,325],true,"qidi-xmax3",[.2,.4,.6,.8],ENGINEERING,"https://blog.bambulab.com/bambu-lab-h2c-where-multi-material-vortek-system-meets-engineering-precision/","Conservative dual-nozzle build volume. A single nozzle may reach a larger area."),
  fromPeer("bambu-h3c","Bambu Lab","H3C",[330,320,325],true,"qidi-xmax3",[.2,.4,.6,.8],EVERYDAY,"https://blog.bambulab.com/tool-changer-game-changer-bambu-lab-presents-h3c-the-defining-new-generation-of-3d-printers/"),
  fromPeer("bambu-p3c","Bambu Lab","P3C",[256,256,260],true,"bambu-p1s",[.2,.4,.6,.8],EVERYDAY,"https://blog.bambulab.com/bambu-lab-p3c-brings-home-its-h3c-technology-at-half-the-price/"),
  fromPeer("creality-k2","Creality","K2",[260,260,260],true,"kobra-s1",[.4],EVERYDAY,"https://www.creality.com/products/k2-series"),
  fromPeer("creality-k2-pro","Creality","K2 Pro",[300,300,300],true,"creality-k1-max",[.4],EVERYDAY,"https://www.creality.com/products/k2-series"),
  fromPeer("creality-k2-se","Creality","K2 SE",[220,215,245],false,"ender-3-v3-ke",[.4],["PLA","PETG"],"https://www.creality.com/support/k2-se"),
  fromPeer("creality-hi","Creality","Hi",[260,260,300],false,"anycubic-kobra-3",[.4],LOW_TEMP,"https://www.creality.com/support/creality-hi-combo"),
  fromPeer("creality-k1-se","Creality","K1 SE",[220,220,250],false,"flashforge-ad5m",[.4],LOW_TEMP,"https://www.creality.com/support/creality-k1-se-3d-printer"),
  fromPeer("ender-5-max","Creality","Ender-5 Max",[400,400,400],false,"elegoo-neptune-4-max",[.4],EVERYDAY,"https://www.creality.com/support/creality-ender-5-max"),
  fromPeer("creality-sparkx-i7","Creality","SPARKX i7",[260,260,255],false,"anycubic-kobra-3",[.4],["PLA","PETG"],"https://www.creality.com/blog/sparkx-i7-faq-compilation"),
  fromPeer("prusa-mk4","Prusa","MK4",[250,210,220],false,"prusa-mk4s",[.25,.4,.6,.8],PRUSA_RANGE,"https://blog.prusa3d.com/announcing-original-prusa-mk4_76585/"),
  fromPeer("prusa-core-one-l-plus","Prusa","CORE One L+",[300,300,330],true,"qidi-plus4",[.25,.4,.6,.8],ENGINEERING,"https://www.prusa3d.com/product/prusa-core-one-l/"),
  fromPeer("anycubic-kobra-2-pro","Anycubic","Kobra 2 Pro",[220,220,250],false,"anycubic-kobra-2-neo",[.4],LOW_TEMP,"https://store.anycubic.com/blogs/3d-printing-guides/anycubic-kobra-2-series-specs-and-features-comparison"),
  fromPeer("anycubic-kobra-2-plus","Anycubic","Kobra 2 Plus",[320,320,400],false,"elegoo-neptune-4-plus",[.4],LOW_TEMP,"https://store.anycubic.com/blogs/3d-printing-guides/anycubic-kobra-2-series-specs-and-features-comparison"),
  fromPeer("anycubic-kobra-2-max","Anycubic","Kobra 2 Max",[420,420,500],false,"kobra-3-max",[.4],LOW_TEMP,"https://store.anycubic.com/blogs/3d-printing-guides/anycubic-kobra-2-series-specs-and-features-comparison"),
  fromPeer("anycubic-kobra-3-v2","Anycubic","Kobra 3 V2",[255,255,260],false,"anycubic-kobra-3",[.4],LOW_TEMP,"https://wiki.anycubic.com/k3-v2/Anycubic%20Kobra%203%20V2%20combo%20User%20Manual-EN-V1.0.pdf#page=7"),
  fromPeer("anycubic-kobra-x","Anycubic","Kobra X",[260,260,260],false,"anycubic-kobra-3",[.4],["PLA","PETG"],"https://wiki.anycubic.com/kobra-x/M02010203-Kobra%20X%E7%94%A8%E6%88%B7%E6%89%8B%E5%86%8C-EN-260106.pdf#page=6"),
  fromPeer("qidi-q2","QIDI","Q2",[270,270,256],true,"qidi-q1-pro",[.4],ENGINEERING,"https://us.qidi3d.com/products/qidi-q2"),
  fromPeer("qidi-max4","QIDI","Max4",[390,390,340],true,"creality-k2-plus",[.4],ENGINEERING,"https://us.qidi3d.com/pages/qidi-max4-techspecs"),
  fromPeer("flashforge-ad5x","Flashforge","AD5X",[220,220,220],false,"flashforge-ad5m",[.4],LOW_TEMP,"https://wiki.flashforge.com/resource/pictures/ad5x_picture/ad5x_introduction/ad5x_user_guide_%28cn%2Ben%29.pdf#page=7"),
  fromPeer("sovol-sv08-max","Sovol","SV08 Max",[500,500,500],false,"kobra-3-max",[.4],LOW_TEMP,"https://www.sovol3d.com/products/sovol-sv08-max-3d-printer?variant=51066484523317"),
  fromPeer("elegoo-centauri-carbon-2","ELEGOO","Centauri Carbon 2 Combo",[256,256,256],true,"elegoo-centauri-carbon",[.4],["PLA","PETG","ABS","ASA"],"https://wiki.elegoo.com/en/faq/centauri-carbon-2-combo")
);
const MATERIAL_AVERAGES={
  "prusa-mk3s-plus":{PLA:80,ABS:120},
  "prusa-mk4s":{PLA:80,ABS:120},
  "prusa-core-one":{PLA:90,ABS:110},
  "prusa-core-one-l-plus":{PLA:90,ASA:215}
};
DEFAULT_PRINTERS.forEach(profile=>{
  profile.size=profile.size||Math.min(5,Math.max(1,Math.ceil(profile.volume[0]*profile.volume[1]/45000)));
  profile.powerEvidence={
    quality:"starter",reviewed:DATA_VERSION,
    note:"Average-power placeholder, not the rated PSU value. Replace with a wattmeter measurement for this material and job."
  };
  if(MATERIAL_AVERAGES[profile.id]){
    profile.powerEvidence.averages=MATERIAL_AVERAGES[profile.id];
    profile.powerEvidence.url=profile.compatibilityEvidence.url;
  }
});
