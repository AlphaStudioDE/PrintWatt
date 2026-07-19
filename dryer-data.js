(() => {
  const DRYER_DATA_VERSION = "2026-07-19";
  const DRYER_PROFILES = [
    {
      id: "custom",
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
      name: "Chitu Systems FilaPartner E1",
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
    }
  ];

  const api = { DRYER_DATA_VERSION, DRYER_PROFILES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") Object.assign(window, api);
})();
