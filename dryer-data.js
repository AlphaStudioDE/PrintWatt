(() => {
  const DRYER_DATA_VERSION = "2026-12-27";
  const DRYER_PROFILES = [
    {
      id: "custom",
      manufacturer: "Custom",
      name: "Custom / other dryer",
      chambers: 2,
      spoolsPerChamber: 1,
      wattsPerChamber: 95,
      source: "starter",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Editable starter estimate. Replace it with the value measured at the wall.",
        url: "methodology.html#measurements"
      }
    },
    {
      id: "chitu-e1",
      manufacturer: "Chitu Systems",
      name: "FilaPartner E1",
      chambers: 2,
      spoolsPerChamber: 2,
      wattsPerChamber: 120,
      source: "manufacturer",
      featured: true,
      temperature: [0, 70],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: two independent 120 W PTC heaters; up to four spools total. Actual cycling power can be lower and should be measured for confirmed results.",
        url: "https://www.chitusystems.com/products/filament-dryer"
      }
    },
    {
      id: "creality-space-pi",
      manufacturer: "Creality",
      name: "Space Pi",
      chambers: 1,
      spoolsPerChamber: 1,
      wattsPerChamber: 145,
      source: "manufacturer",
      temperature: [45, 70],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 145 W rated power, one spool and a 45–70°C control range.",
        url: "https://www.creality.com/compare/compare-spacepi-series"
      }
    },
    {
      id: "creality-spacepi-x4",
      manufacturer: "Creality",
      name: "SpacePi X4",
      chambers: 2,
      spoolsPerChamber: 2,
      wattsPerChamber: 180,
      source: "manufacturer",
      temperature: [45, 85],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 360 W total, four spools and two independently controlled chambers. PrintWatt allocates 180 W per chamber for planning.",
        url: "https://www.creality.com/compare/compare-spacepi-series"
      }
    },
    {
      id: "eibos-cyclopes",
      manufacturer: "EIBOS",
      name: "Cyclopes",
      chambers: 1,
      spoolsPerChamber: 2,
      wattsPerChamber: 100,
      source: "manufacturer",
      temperature: [0, 70],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 100 W rated power and capacity for two standard spools in one shared chamber.",
        url: "https://shop.eibos3d.com/products/filament-dryer"
      }
    },
    {
      id: "eibos-easdry",
      manufacturer: "EIBOS",
      name: "Series X Easdry",
      chambers: 1,
      spoolsPerChamber: 1,
      wattsPerChamber: 45,
      source: "manufacturer",
      temperature: [40, 65],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 45 W rated power, one spool and a 40–65°C control range.",
        url: "https://shop.eibos3d.com/products/eibos-series-x-easdry"
      }
    },
    {
      id: "eibos-dyas",
      manufacturer: "EIBOS",
      name: "Series X Dyas",
      chambers: 2,
      spoolsPerChamber: 2,
      wattsPerChamber: 60,
      source: "manufacturer",
      temperature: [20, 65],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: two independent 60 W heating chambers, four spools total and a 20–65°C control range.",
        url: "https://eibos3d.com/blogs/ideas/eibos-series-x-tetras-and-dyas-a-comprehensive-introduction"
      }
    },
    {
      id: "eibos-tetras",
      manufacturer: "EIBOS",
      name: "Series X Tetras",
      chambers: 4,
      spoolsPerChamber: 1,
      wattsPerChamber: 60,
      source: "manufacturer",
      temperature: [20, 65],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: four independent 60 W heating chambers, four spools total and a 20–65°C control range.",
        url: "https://shop.eibos3d.com/products/eibos-filament-dryer-series-x-tetras"
      }
    },
    {
      id: "eibos-polyphemus",
      manufacturer: "EIBOS",
      name: "Polyphemus",
      chambers: 1,
      spoolsPerChamber: 2,
      wattsPerChamber: 130,
      source: "manufacturer",
      temperature: [30, 80],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 130 W rated power, two standard spools and a 30–80°C control range.",
        url: "https://shop.eibos3d.com/products/pre-order-eibos-3d-filament-dryer-polyphemus"
      }
    },
    {
      id: "esun-ebox-lite",
      manufacturer: "eSUN",
      name: "eBOX Lite",
      chambers: 1,
      spoolsPerChamber: 1,
      wattsPerChamber: 35,
      source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer manual rating: 35 W heater power and capacity for one spool.",
        url: "https://www.esun3d.com/ebox-lite"
      }
    },
    {
      id: "polymaker-polydryer",
      manufacturer: "Polymaker",
      name: "PolyDryer",
      chambers: 1,
      spoolsPerChamber: 1,
      wattsPerChamber: 68,
      source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 68 W maximum working power and capacity for one spool.",
        url: "https://polymaker.com/product/polydryer/page/2/"
      }
    },
    {
      id: "printdry-pro3-eu",
      manufacturer: "PrintDry",
      name: "PRO3 (220–240 V)",
      chambers: 1,
      spoolsPerChamber: 2,
      wattsPerChamber: 300,
      source: "manufacturer",
      temperature: [35, 85],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer manual rating for the 220–240 V model: 300 W. The standard chamber holds two spools.",
        url: "https://www.printdry.com/download/6909/?tmstv=1725631725"
      }
    },
    {
      id: "printdry-pro3-na",
      manufacturer: "PrintDry",
      name: "PRO3 (110–120 V)",
      chambers: 1,
      spoolsPerChamber: 2,
      wattsPerChamber: 350,
      source: "manufacturer",
      temperature: [35, 85],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer manual rating for the 110–120 V model: 350 W. The standard chamber holds two spools.",
        url: "https://www.printdry.com/download/6909/?tmstv=1725631725"
      }
    },
    {
      id: "sovol-sh01",
      manufacturer: "Sovol",
      name: "SH01",
      chambers: 1,
      spoolsPerChamber: 2,
      wattsPerChamber: 40,
      source: "manufacturer",
      temperature: [40, 50],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 40 W power, two spools and a 40–50°C control range.",
        url: "https://www.sovol3d.com/blogs/news/sovol-sh01-vs-sh02-filament-dryer"
      }
    },
    {
      id: "sovol-sh02",
      manufacturer: "Sovol",
      name: "SH02",
      chambers: 1,
      spoolsPerChamber: 1,
      wattsPerChamber: 150,
      source: "manufacturer",
      temperature: [40, 70],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 150 W power, one spool and a 40–70°C control range.",
        url: "https://www.sovol3d.com/products/sovol-sh02-3d-printing-filament-dryer-box"
      }
    },
    {
      id: "sovol-sh03",
      manufacturer: "Sovol",
      name: "SH03",
      chambers: 2,
      spoolsPerChamber: 2,
      wattsPerChamber: 200,
      source: "manufacturer",
      temperature: [45, 85],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: two independent 200 W heaters, four spools and a 45–85°C control range.",
        url: "https://www.sovol3d.com/products/sovol-sh03-filament-dryer"
      }
    },
    {
      id: "sunlu-s1-plus",
      manufacturer: "SUNLU",
      name: "FilaDryer S1 Plus",
      chambers: 1,
      spoolsPerChamber: 1,
      wattsPerChamber: 48,
      source: "manufacturer",
      temperature: [35, 55],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 48 W maximum working power, one spool and a 35–55°C control range.",
        url: "https://uk.store.sunlu.com/blogs/product-knowledge/the-ultimate-guide-to-sunlu-filament-dryers-keeping-your-3d-printing-materials-pristine"
      }
    },
    {
      id: "sunlu-s2",
      manufacturer: "SUNLU",
      name: "FilaDryer S2",
      chambers: 1,
      spoolsPerChamber: 1,
      wattsPerChamber: 48,
      source: "manufacturer",
      temperature: [35, 70],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 48 W maximum working power, one spool and a 35–70°C control range.",
        url: "https://uk.store.sunlu.com/blogs/product-knowledge/the-ultimate-guide-to-sunlu-filament-dryers-keeping-your-3d-printing-materials-pristine"
      }
    },
    {
      id: "sunlu-s4",
      manufacturer: "SUNLU",
      name: "FilaDryer S4 (300 W)",
      chambers: 1,
      spoolsPerChamber: 4,
      wattsPerChamber: 300,
      source: "manufacturer",
      temperature: [0, 70],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Original 300 W heater, four spools in a shared chamber. Check your S4 revision.",
        url: "https://store.sunlu.com/products/sunlu-filadryer-s4?_pos=1"
      }
    },
    {
      id: "creality-spacepi-plus", manufacturer: "Creality", name: "Space Pi Plus",
      chambers: 1, spoolsPerChamber: 2, wattsPerChamber: 160, source: "manufacturer",
      temperature: [45,70],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "One shared 160 W chamber for two spools.",
        url: "https://www.creality.com/compare/compare-spacepi-series"
      }
    },
    {
      id: "creality-spacepi-x4l", manufacturer: "Creality", name: "SpacePi X4L",
      chambers: 2, spoolsPerChamber: 2, wattsPerChamber: 170, source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "340 W total. The 170 W per zone is an estimate, not a measured single-zone draw.",
        url: "https://www.creality.com/uk/products/creality-spacepi-x4l"
      }
    },
    {
      id: "sunlu-s4-pro", manufacturer: "SUNLU", name: "FilaDryer S4 Pro",
      chambers: 2, spoolsPerChamber: 2, wattsPerChamber: 190, source: "manufacturer",
      temperature: [45,85],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "380 W total. Two independently controlled chambers; 190 W per chamber is a planning estimate.",
        url: "https://www.sunlu.com/wiki/filadryer-s4-pro"
      }
    },
    {
      id: "sunlu-e2", manufacturer: "SUNLU", name: "FilaDryer E2",
      chambers: 1, spoolsPerChamber: 2, wattsPerChamber: 325, source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "325 W nameplate version, two standard spools. Check the label on your unit.",
        url: "https://www.sunlu.com/products/filadryer-e2-filament-dryer"
      }
    },
    {
      id: "sunlu-sp2", manufacturer: "SUNLU", name: "FilaDryer SP2",
      chambers: 1, spoolsPerChamber: 2, wattsPerChamber: 250, source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "250 W maximum. One shared chamber for two 1 kg spools or one larger spool.",
        url: "https://www.sunlu.com/products/299"
      }
    },
    {
      id: "sunlu-s4-350", manufacturer: "SUNLU", name: "FilaDryer S4 (350 W)",
      chambers: 1, spoolsPerChamber: 4, wattsPerChamber: 350, source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "350 W version. Four spools share one chamber; check your S4 revision.",
        url: "https://www.sunlu.com/products/297"
      }
    },
    {
      id: "sovol-sh04", manufacturer: "Sovol", name: "SH04",
      chambers: 1, spoolsPerChamber: 4, wattsPerChamber: 690, source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "690 W heating system; four spools at one temperature. No independently switchable zone assumed.",
        url: "https://www.sovol3d.com/blogs/news/sh04-filament-dryer-3d-printing-moisture-fix"
      }
    },
    {
      id: "printdry-1908", manufacturer: "PrintDry", name: "FD1908",
      chambers: 1, spoolsPerChamber: 2, wattsPerChamber: 245, source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "245 W for the standard two-spool configuration, without extensions.",
        url: "https://www.printdry.com/wp-content/uploads/2020/09/PrintDry_Filament-Dryer_manual_1908_1.pdf#page=14"
      }
    },
    {
      id: "esun-ebox", manufacturer: "eSUN", name: "eBOX (V1)",
      chambers: 1, spoolsPerChamber: 1, wattsPerChamber: 36, source: "manufacturer",
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "36 W heater for the original single-spool eBOX, excluding fan and electronics.",
        url: "https://www.esun3d.com/pt/news/ebox-filament-dryer-review"
      }
    }
  ];

  // Source identifies the document. Basis identifies what the W value means.
  for(const dryer of DRYER_PROFILES){
    if(dryer.id==="custom")dryer.basis="starter";
    else if(["creality-spacepi-x4","creality-spacepi-x4l","sunlu-s4-pro"].includes(dryer.id))dryer.basis="allocated";
    else if(["polymaker-polydryer","sunlu-s1-plus","sunlu-s2","sunlu-sp2"].includes(dryer.id))dryer.basis="maximum";
    else dryer.basis="rated";
  }

  // A feeder is a separate load, not another chamber in a standalone dryer.
  // The AMS 2 Pro input rating is not a measured wall draw; require a user value.
  const FEEDER_PROFILES = [
    {id:"ams-2-pro",name:"Bambu Lab AMS 2 Pro",spools:4,temperature:65,
      basis:"input",watts:null,dcInputWatts:96,url:"https://csm.bblcdn.com/hub/011651bed7b4405cb2c57da72ca8300c.pdf#page=39"},
    {id:"ams-ht",name:"Bambu Lab AMS HT",spools:1,temperature:85,
      basis:"average",watts:150,url:"https://cdn1.bambulab.com/documentation/h2d/en/AMS_HT_20250109.pdf#page=20"},
    {id:"ace-2-pro",name:"Anycubic ACE 2 Pro",spools:4,temperature:65,
      basis:"maximum",watts:null,maxWatts:{110:235,220:330},url:"https://store.anycubic.com/products/ace-2-pro"}
  ];
  const api = { DRYER_DATA_VERSION, DRYER_PROFILES, FEEDER_PROFILES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") Object.assign(window, api);
})();
