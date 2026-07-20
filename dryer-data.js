(() => {
  const DRYER_DATA_VERSION = "2026-07-20";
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
        url: "https://store.creality.com/products/creality-space-pi-filament-dryer"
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
        url: "https://store.creality.com/uk/products/creality-spacepi-x4/"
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
        url: "https://shop.eibos3d.com/products/eibos-filament-dryer-series-x-tetras"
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
        url: "https://www.esun3d.com/uploads/eBOX-Lite-Manual.pdf"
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
        url: "https://www.sovol3d.com/products/sovol-sh02-3d-printing-filament-dryer-box"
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
        url: "https://www.sunlu.com/wiki/filament-dryer"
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
        url: "https://www.sunlu.com/wiki/filament-dryer"
      }
    },
    {
      id: "sunlu-s4",
      manufacturer: "SUNLU",
      name: "FilaDryer S4",
      chambers: 1,
      spoolsPerChamber: 4,
      wattsPerChamber: 300,
      source: "manufacturer",
      temperature: [0, 70],
      evidence: {
        reviewed: DRYER_DATA_VERSION,
        note: "Manufacturer rating: 300 W maximum working power and capacity for four spools in one shared chamber.",
        url: "https://www.sunlu.com/jp/products/filadryer-s4-filament-dryer"
      }
    }
  ];

  const api = { DRYER_DATA_VERSION, DRYER_PROFILES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") Object.assign(window, api);
})();
