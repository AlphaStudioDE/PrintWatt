(function(global){"use strict";const scenarios=[
  {
    "id": "decorative-abs-large",
    "name": "Indoor ABS figure on a large printer",
    "config": {
      "part": "decorative",
      "material": "ABS",
      "printer": "kobra-3-max",
      "fine": true,
      "layer": 0.12,
      "infill": 25,
      "supports": true,
      "dryerHours": 4,
      "chambers": 2,
      "spools": 1,
      "storedDry": true,
      "wet": false
    },
    "expect": {
      "rules": [
        "material",
        "layer",
        "infill",
        "dryer-chambers"
      ],
      "ideas": [
        "printer",
        "adaptive",
        "supports",
        "drying"
      ],
      "notRules": [],
      "notIdeas": [],
      "confidence": {
        "printer": "Experimental",
        "adaptive": "Likely",
        "supports": "Experimental",
        "drying": "Experimental"
      }
    }
  },
  {
    "id": "small-pla-large",
    "name": "Small PLA part should prefer a smaller printer",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "kobra-3-max",
      "fine": false,
      "layer": 0.24,
      "infill": 12,
      "supports": false,
      "dryerHours": 0
    },
    "expect": {
      "rules": [
      ],
      "ideas": [
        "printer"
      ],
      "notRules": [
        "material-suitability"
      ],
      "notIdeas": [],
      "confidence": {
        "printer": "Experimental"
      }
    }
  },
  {
    "id": "hot-pla",
    "name": "PLA selected for high heat",
    "config": {
      "part": "heat",
      "material": "PLA",
      "printer": "u1",
      "heat": "high",
      "fine": false,
      "layer": 0.2,
      "infill": 20
    },
    "expect": {
      "rules": [
        "material-suitability"
      ],
      "ideas": [
        "material"
      ],
      "notRules": [],
      "notIdeas": [],
      "confidence": {
        "material": "Experimental"
      }
    }
  },
  {
    "id": "electrical-pla-flame",
    "name": "Electrical flame-related PLA part",
    "config": {
      "part": "electrical",
      "material": "PLA",
      "printer": "u1",
      "flame": true
    },
    "expect": {
      "rules": [
        "material-suitability",
        "safety-certification"
      ],
      "ideas": [],
      "notRules": [
        "material"
      ],
      "notIdeas": []
    }
  },
  {
    "id": "flexible-pla",
    "name": "Flexible part incorrectly assigned PLA",
    "config": {
      "part": "flexible",
      "material": "PLA",
      "printer": "u1",
      "flex": true
    },
    "expect": {
      "rules": [
        "material-suitability"
      ],
      "ideas": [
        "material"
      ],
      "notRules": [],
      "notIdeas": [],
      "confidence": {
        "material": "Experimental"
      }
    }
  },
  {
    "id": "flexible-tpu",
    "name": "Flexible TPU part",
    "config": {
      "part": "flexible",
      "material": "TPU",
      "printer": "u1",
      "flex": true
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [
        "material-suitability",
        "material"
      ],
      "notIdeas": []
    }
  },
  {
    "id": "outdoor-abs-uv",
    "name": "Outdoor UV part in ABS",
    "config": {
      "part": "outdoor",
      "material": "ABS",
      "printer": "u1",
      "uv": true
    },
    "expect": {
      "rules": [
        "material-suitability"
      ],
      "ideas": [
        "material"
      ],
      "notRules": [],
      "notIdeas": [],
      "confidence": {
        "material": "Experimental"
      }
    }
  },
  {
    "id": "outdoor-asa",
    "name": "Outdoor UV part in ASA",
    "config": {
      "part": "outdoor",
      "material": "ASA",
      "printer": "u1",
      "uv": true
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [
        "material-suitability",
        "material"
      ],
      "notIdeas": []
    }
  },
  {
    "id": "oversize-a1",
    "name": "Model exceeds A1 mini volume",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "x": 220,
      "y": 190,
      "z": 190
    },
    "expect": {
      "rules": [
        "fit"
      ],
      "ideas": [],
      "notRules": [],
      "notIdeas": []
    }
  },
  {
    "id": "abs-open-printer",
    "name": "ABS on open unsupported large printer",
    "config": {
      "part": "prototype",
      "material": "ABS",
      "printer": "kobra-3-max"
    },
    "expect": {
      "rules": [
        "enclosure"
      ],
      "ideas": [],
      "notRules": [],
      "notIdeas": []
    }
  },
  {
    "id": "petg-a1",
    "name": "Ordinary PETG on A1 mini",
    "config": {
      "part": "enclosure",
      "material": "PETG",
      "printer": "a1-mini",
      "layer": 0.2,
      "infill": 18
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [
        "fit",
        "material-support",
        "enclosure",
        "material-suitability"
      ],
      "notIdeas": []
    }
  },
  {
    "id": "fine-nozzle-08",
    "name": "Fine detail blocks larger-nozzle advice",
    "config": {
      "part": "decorative",
      "material": "PLA",
      "printer": "a1-mini",
      "fine": true,
      "nozzle": 0.8,
      "layer": 0.2,
      "infill": 12
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [],
      "notIdeas": [
        "nozzle"
      ]
    }
  },
  {
    "id": "simple-nozzle-04",
    "name": "Simple part can consider 0.6 nozzle",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "fine": false,
      "nozzle": 0.4,
      "layer": 0.24,
      "infill": 12
    },
    "expect": {
      "rules": [],
      "ideas": [
        "nozzle"
      ],
      "notRules": [],
      "notIdeas": [],
      "confidence": {
        "nozzle": "Experimental"
      }
    }
  },
  {
    "id": "structural-infill",
    "name": "Structural part protects infill",
    "config": {
      "part": "mechanical",
      "material": "ABS",
      "printer": "u1",
      "strength": true,
      "infill": 60,
      "layer": 0.2
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [],
      "notIdeas": [
        "infill"
      ]
    }
  },
  {
    "id": "decorative-infill",
    "name": "Decorative high infill is reduced",
    "config": {
      "part": "decorative",
      "material": "PLA",
      "printer": "a1-mini",
      "fine": true,
      "infill": 40,
      "layer": 0.2
    },
    "expect": {
      "rules": [
        "infill"
      ],
      "ideas": [],
      "notRules": [],
      "notIdeas": []
    }
  },
  {
    "id": "supports-on",
    "name": "Supports trigger manual review",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "supports": true,
      "layer": 0.24,
      "infill": 12,
      "fine": false
    },
    "expect": {
      "rules": [],
      "ideas": [
        "supports"
      ],
      "notRules": [],
      "notIdeas": [],
      "confidence": {
        "supports": "Experimental"
      }
    }
  },
  {
    "id": "supports-off",
    "name": "No support advice when supports are off",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "supports": false,
      "layer": 0.24,
      "infill": 12,
      "fine": false
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [],
      "notIdeas": [
        "supports"
      ]
    }
  },
  {
    "id": "raft-on",
    "name": "Raft triggers an adhesion-tested alternative",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "raft": true,
      "layer": 0.24,
      "infill": 12,
      "fine": false
    },
    "expect": {
      "rules": [],
      "ideas": [
        "raft"
      ],
      "notRules": [],
      "notIdeas": [],
      "confidence": {
        "raft": "Experimental"
      }
    }
  },
  {
    "id": "sealed-pla-drying",
    "name": "Sealed PLA drying should be questioned",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "dryerHours": 6,
      "storedDry": true,
      "wet": false,
      "layer": 0.24,
      "infill": 12
    },
    "expect": {
      "rules": [],
      "ideas": [
        "drying"
      ],
      "notRules": [],
      "notIdeas": [],
      "confidence": {
        "drying": "Experimental"
      }
    }
  },
  {
    "id": "wet-pa-drying",
    "name": "Wet nylon should not skip drying",
    "config": {
      "part": "mechanical",
      "material": "PA",
      "printer": "u1",
      "strength": true,
      "dryerHours": 8,
      "storedDry": false,
      "wet": true
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [],
      "notIdeas": [
        "drying"
      ]
    }
  },
  {
    "id": "one-spool-two-chambers",
    "name": "One spool should use one chamber",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "spools": 1,
      "chambers": 2,
      "dryerHours": 3
    },
    "expect": {
      "rules": [
        "dryer-chambers"
      ],
      "ideas": [],
      "notRules": [],
      "notIdeas": []
    }
  },
  {
    "id": "four-spools-two-chambers",
    "name": "Four spools do not force one chamber",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "spools": 4,
      "chambers": 2,
      "dryerHours": 3
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [],
      "notIdeas": [
        "dryer-chambers"
      ]
    }
  },
  {
    "id": "thin-layer",
    "name": "Very thin layer gets conservative increase",
    "config": {
      "part": "decorative",
      "material": "PLA",
      "printer": "a1-mini",
      "fine": true,
      "nozzle": 0.4,
      "layer": 0.08,
      "infill": 12
    },
    "expect": {
      "rules": [
        "layer"
      ],
      "ideas": [],
      "notRules": [],
      "notIdeas": []
    }
  },
  {
    "id": "already-coarse-layer",
    "name": "Already coarse fine-detail layer is preserved",
    "config": {
      "part": "decorative",
      "material": "PLA",
      "printer": "a1-mini",
      "fine": true,
      "nozzle": 0.4,
      "layer": 0.2,
      "infill": 12
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [],
      "notIdeas": [
        "layer"
      ]
    }
  },
  {
    "id": "mechanical-abs",
    "name": "Mechanical ABS with strength remains conservative",
    "config": {
      "part": "mechanical",
      "material": "ABS",
      "printer": "u1",
      "strength": true,
      "infill": 35,
      "layer": 0.2
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [],
      "notIdeas": [
        "material",
        "infill"
      ]
    }
  },
  {
    "id": "pcabs-hot",
    "name": "PC-ABS high-heat part",
    "config": {
      "part": "heat",
      "material": "PC-ABS",
      "printer": "u1",
      "heat": "high",
      "strength": true
    },
    "expect": {
      "rules": [],
      "ideas": [],
      "notRules": [
        "material-suitability"
      ],
      "notIdeas": []
    }
  },
  {
    "id": "pvb-lamp",
    "name": "Indoor PVB lamp can consider PLA",
    "config": {
      "part": "lamp",
      "material": "PVB",
      "printer": "u1",
      "fine": true,
      "layer": 0.2,
      "infill": 10
    },
    "expect": {
      "rules": [
        "material"
      ],
      "ideas": [],
      "notRules": [],
      "notIdeas": []
    }
  },
  {
    "id": "chemical-pla",
    "name": "Chemical requirement always asks for exact verification",
    "config": {
      "part": "enclosure",
      "material": "PLA",
      "printer": "u1",
      "chemical": true
    },
    "expect": {
      "rules": [
        "chemical-verification"
      ],
      "ideas": [],
      "notRules": [
        "material"
      ],
      "notIdeas": []
    }
  },
  {
    "id": "absfr-electrical",
    "name": "ABS-FR still requires exact grade verification",
    "config": {
      "part": "electrical",
      "material": "ABS-FR",
      "printer": "u1",
      "flame": true
    },
    "expect": {
      "rules": [
        "safety-certification"
      ],
      "ideas": [],
      "notRules": [
        "material-suitability",
        "material"
      ],
      "notIdeas": []
    }
  },
  {
    "id": "temperature-outliers",
    "name": "Out-of-range nozzle and bed settings are flagged",
    "config": {
      "part": "prototype",
      "material": "PLA",
      "printer": "a1-mini",
      "nozzleTemp": 320,
      "bedTemp": 100,
      "layer": 0.2,
      "infill": 12
    },
    "expect": {
      "rules": [
        "nozzle-temperature-high",
        "bed-temperature-high"
      ],
      "ideas": [],
      "notRules": [],
      "notIdeas": []
    }
  }
];global.PRINTWATT_VALIDATION_SCENARIOS=scenarios;if(typeof module!=="undefined"&&module.exports)module.exports=scenarios;})(typeof globalThis!=="undefined"?globalThis:this);
