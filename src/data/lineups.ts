import type { Lineup } from '../types/cs2';

export const DEFAULT_LINEUPS: Lineup[] = [
  {
    "id": "dust2-ct-mid-he",
    "mapId": "dust2",
    "floorId": "upper",
    "type": "he",
    "side": "CT",
    "technique": "run_throw",
    "difficulty": "easy",
    "title": {
      "vi": "HE Mid Doors cấu máu T đầu round",
      "en": "Mid Doors Early HE Grenade from CT"
    },
    "throwFrom": {
      "vi": "Đường từ CT Spawn ra Mid",
      "en": "CT Spawn Mid Crossing"
    },
    "landAt": {
      "vi": "Khe cửa Mid Doors",
      "en": "Mid Doors Gap"
    },
    "aimGuide": {
      "vi": "Chạy từ CT Spawn hướng về Mid Doors, ngắm giữa khe cửa trên cao rồi ném",
      "en": "Run from CT toward Mid Doors, aim high through the door gap and throw"
    },
    "steps": {
      "vi": [
        "Chạy thẳng từ CT Spawn sang khe Mid Doors ngay đầu round.",
        "Ngắm cao về phía đỉnh cánh cửa gỗ Mid Doors.",
        "Vừa chạy vừa ném Chuột trái để cấu máu hoặc làm chậm T đẩy Mid."
      ],
      "en": [
        "Sprint from CT Spawn toward Mid Doors at round start.",
        "Aim above the wooden Mid Doors frame.",
        "Running Left-Click throw to tag T Mid aggressors."
      ]
    },
    "throwPos": {
      "x": 612,
      "y": 205
    },
    "landPos": {
      "x": 488,
      "y": 355
    },
    "tags": [
      "mid",
      "he",
      "early"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#93C5FD",
      "wallColor": "#C9AD82",
      "accentColor": "#EF4444",
      "shape": "corner",
      "aimX": 50,
      "aimY": 40,
      "landmarkLabel": {
        "vi": "Đỉnh khe cửa Mid Doors",
        "en": "Top of Mid Doors gap"
      }
    }
  },
  {
    "id": "mirage-ct-palace-molly",
    "mapId": "mirage",
    "floorId": "upper",
    "type": "molly",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Molly chặn cửa Palace từ A Site",
      "en": "Palace Entrance Molotov from A Site"
    },
    "throwFrom": {
      "vi": "Sau Default / Triple Box A Site",
      "en": "Behind Default / Triple Box"
    },
    "landAt": {
      "vi": "Cửa Palace",
      "en": "Palace Exit"
    },
    "aimGuide": {
      "vi": "Đứng núp sau thùng Triple, ngắm vào mép trên cửa Palace rồi ném bật tường",
      "en": "Stand behind Triple Box, bank off the upper Palace door frame"
    },
    "steps": {
      "vi": [
        "Núp sau thùng Triple Box hoặc Default để tránh bị bắn.",
        "Ngắm vào góc trên bên trái khung cửa Palace.",
        "Nhấn Chuột trái để molly nảy vào hành lang Palace."
      ],
      "en": [
        "Stay covered behind Triple or Default box.",
        "Aim at the upper-left frame of the Palace exit.",
        "Left-Click throw to bank it deep into Palace."
      ]
    },
    "throwPos": {
      "x": 505,
      "y": 755
    },
    "landPos": {
      "x": 660,
      "y": 765
    },
    "tags": [
      "a-site",
      "defense",
      "palace"
    ],
    "crosshairPreview": {
      "skyTop": "#0F172A",
      "skyBottom": "#334155",
      "wallColor": "#B89B72",
      "accentColor": "#FF6B2B",
      "shape": "arch",
      "aimX": 46,
      "aimY": 45,
      "landmarkLabel": {
        "vi": "Mép trên cửa Palace",
        "en": "Upper Palace doorway"
      }
    }
  },
  {
    "id": "inferno-ct-banana-molly",
    "mapId": "inferno",
    "floorId": "upper",
    "type": "molly",
    "side": "CT",
    "technique": "run_throw",
    "difficulty": "easy",
    "title": {
      "vi": "Molly chặn Rush Banana đầu round",
      "en": "Early Banana Anti-Rush Molotov"
    },
    "throwFrom": {
      "vi": "Lối vào B Site từ CT",
      "en": "B Site CT Entrance"
    },
    "landAt": {
      "vi": "Car / Logs Banana",
      "en": "Banana Car / Logs"
    },
    "aimGuide": {
      "vi": "Chạy từ CT vào B, ngắm lên vòm mái gỗ giữa Banana rồi ném",
      "en": "Run from CT into B, aim above the Banana wooden beam and throw"
    },
    "steps": {
      "vi": [
        "Chạy thẳng từ CT Spawn vào cửa B.",
        "Ngắm vào thanh xà gỗ phía trên Car Banana.",
        "Vừa chạy vừa ném Chuột trái để đốt chậm nhịp rush của T."
      ],
      "en": [
        "Sprint from CT Spawn toward B entrance.",
        "Aim above the wooden beam over Banana Car.",
        "Running Left-Click throw to delay T rush."
      ]
    },
    "throwPos": {
      "x": 565,
      "y": 220
    },
    "landPos": {
      "x": 460,
      "y": 470
    },
    "tags": [
      "b-site",
      "banana",
      "early-control"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#64748B",
      "wallColor": "#B59B78",
      "accentColor": "#FF6B2B",
      "shape": "beam",
      "aimX": 50,
      "aimY": 42,
      "landmarkLabel": {
        "vi": "Thanh xà gỗ Banana",
        "en": "Banana wooden beam"
      }
    }
  },
  {
    "id": "inferno-ct-banana-he",
    "mapId": "inferno",
    "floorId": "upper",
    "type": "he",
    "side": "CT",
    "technique": "run_throw",
    "difficulty": "easy",
    "title": {
      "vi": "HE Car / Half-wall Banana từ Cửa B",
      "en": "Banana Car HE Grenade from B Entrance"
    },
    "throwFrom": {
      "vi": "Cửa B Site (gần CT)",
      "en": "B Site Entrance"
    },
    "landAt": {
      "vi": "Car / Half-wall Banana",
      "en": "Banana Car / Half-wall"
    },
    "aimGuide": {
      "vi": "Chạy nhẹ ra cửa B, ngắm qua đỉnh mái bên phải xuống góc Car Banana rồi ném",
      "en": "Step out of B entrance, aim over the right roof edge toward Car and throw"
    },
    "steps": {
      "vi": [
        "Đứng tại cửa B ngay sau khi đồng đội ném molly Banana.",
        "Ngắm lên khoảng trời bên phải mái tường hướng Car.",
        "Bước nhẹ và ném HE để cấu máu T đứng sau Half-wall."
      ],
      "en": [
        "Stand at B entrance right after your teammate mollies Banana.",
        "Aim at the sky edge right of the Banana wall.",
        "Step throw HE to hit Ts hiding behind Half-wall."
      ]
    },
    "throwPos": {
      "x": 545,
      "y": 275
    },
    "landPos": {
      "x": 475,
      "y": 435
    },
    "tags": [
      "b-site",
      "banana",
      "he"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#64748B",
      "wallColor": "#C8A882",
      "accentColor": "#EF4444",
      "shape": "corner",
      "aimX": 54,
      "aimY": 40,
      "landmarkLabel": {
        "vi": "Mép tường hướng Car Banana",
        "en": "Wall edge toward Banana Car"
      }
    }
  },
  {
    "id": "dust2-ct-long-doors-smoke",
    "mapId": "dust2",
    "floorId": "upper",
    "type": "smoke",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Smoke chặn Long Doors từ Long Corner",
      "en": "Long Doors Smoke from Long Corner"
    },
    "throwFrom": {
      "vi": "Góc tường Long Corner / Car",
      "en": "Long Corner / Car Wall"
    },
    "landAt": {
      "vi": "Cửa Long Doors",
      "en": "Long Doors Entrance"
    },
    "aimGuide": {
      "vi": "Đứng sát tường Long Corner, ngắm vào góc trên khung cửa Long Doors rồi ném",
      "en": "Hug Long Corner wall, aim at the upper Long Doors archway and throw"
    },
    "steps": {
      "vi": [
        "Lui về góc tường Long Corner sau khi kiểm soát đầu round.",
        "Ngắm lên mép trên bên phải khung cửa Long Doors.",
        "Nhấn Chuột trái để chặn tầm nhìn T đẩy Long."
      ],
      "en": [
        "Hold safely behind Long Corner wall.",
        "Aim at the upper-right frame of Long Doors.",
        "Left-Click throw to deny T Long vision."
      ]
    },
    "throwPos": {
      "x": 880,
      "y": 340
    },
    "landPos": {
      "x": 745,
      "y": 585
    },
    "tags": [
      "long",
      "doors",
      "defense"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#93C5FD",
      "wallColor": "#D6B88D",
      "accentColor": "#38BDF8",
      "shape": "arch",
      "aimX": 52,
      "aimY": 42,
      "landmarkLabel": {
        "vi": "Mép trên khung Long Doors",
        "en": "Upper Long Doors archway"
      }
    }
  },
  {
    "id": "dust2-ct-b-tunnels-smoke",
    "mapId": "dust2",
    "floorId": "upper",
    "type": "smoke",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Smoke cửa Upper Tunnels từ B Site",
      "en": "B Upper Tunnels Smoke from B Site"
    },
    "throwFrom": {
      "vi": "Thùng Default / Back Plat B Site",
      "en": "B Site Default / Back Plat"
    },
    "landAt": {
      "vi": "Cửa Upper Tunnels (B)",
      "en": "Upper Tunnels Exit"
    },
    "aimGuide": {
      "vi": "Đứng sau thùng B Site, ngắm bật mép tường trái vào cửa hầm Tunnels",
      "en": "Stand behind B Site box, bank off the left doorway wall into Tunnels"
    },
    "steps": {
      "vi": [
        "Núp sau thùng Default hoặc Plat tại B Site.",
        "Ngắm vào góc tường bên trái phía trên cửa ra Upper Tunnels.",
        "Nhấn Chuột trái — smoke nở che kín cửa hầm B."
      ],
      "en": [
        "Position safely behind B Site boxes.",
        "Aim at the left wall edge above the Upper Tunnels exit.",
        "Left-Click throw — blooms cleanly inside the Tunnels mouth."
      ]
    },
    "throwPos": {
      "x": 225,
      "y": 155
    },
    "landPos": {
      "x": 185,
      "y": 315
    },
    "tags": [
      "b-site",
      "tunnels",
      "defense"
    ],
    "crosshairPreview": {
      "skyTop": "#0F172A",
      "skyBottom": "#334155",
      "wallColor": "#C9AD82",
      "accentColor": "#38BDF8",
      "shape": "corner",
      "aimX": 46,
      "aimY": 44,
      "landmarkLabel": {
        "vi": "Mép tường cửa Upper Tunnels",
        "en": "Upper Tunnels doorway edge"
      }
    }
  },
  {
    "id": "dust2-ct-tunnels-molly",
    "mapId": "dust2",
    "floorId": "upper",
    "type": "molly",
    "side": "CT",
    "technique": "run_throw",
    "difficulty": "easy",
    "title": {
      "vi": "Incendiary chặn Rush B Tunnels đầu round",
      "en": "Early B Tunnels Anti-Rush Incendiary"
    },
    "throwFrom": {
      "vi": "Lối vào B từ B Doors / Car",
      "en": "B Site Car / B Doors Side"
    },
    "landAt": {
      "vi": "Cửa hầm Upper Tunnels",
      "en": "Upper Tunnels Exit"
    },
    "aimGuide": {
      "vi": "Vừa chạy vào B Site, ngắm vào góc tường giữa cửa hầm Tunnels rồi ném",
      "en": "Run into B Site, aim straight into the Upper Tunnels exit wall and throw"
    },
    "steps": {
      "vi": [
        "Chạy nhanh từ CT qua B Doors vào B Site.",
        "Ngắm vào mảng tường bên phải bên trong cửa hầm Upper Tunnels.",
        "Vừa chạy vừa ném Chuột trái để ngăn T rush B ngay đầu round."
      ],
      "en": [
        "Sprint from CT through B Doors toward B Site.",
        "Aim at the right interior wall of the Upper Tunnels exit.",
        "Running Left-Click throw to stop an early T B-rush."
      ]
    },
    "throwPos": {
      "x": 255,
      "y": 200
    },
    "landPos": {
      "x": 185,
      "y": 335
    },
    "tags": [
      "b-site",
      "tunnels",
      "early-control"
    ],
    "crosshairPreview": {
      "skyTop": "#0F172A",
      "skyBottom": "#334155",
      "wallColor": "#C9AD82",
      "accentColor": "#FF6B2B",
      "shape": "arch",
      "aimX": 52,
      "aimY": 46,
      "landmarkLabel": {
        "vi": "Vòm cửa hầm Upper Tunnels",
        "en": "Upper Tunnels mouth"
      }
    }
  },
  {
    "id": "dust2-ct-long-flash",
    "mapId": "dust2",
    "floorId": "upper",
    "type": "flash",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Pop Flash phản công Long A từ Car",
      "en": "Long A Counter Pop Flash from Car"
    },
    "throwFrom": {
      "vi": "Sau góc Car Long A",
      "en": "Behind Long A Car"
    },
    "landAt": {
      "vi": "Trên không góc Long Corner",
      "en": "High above Long Corner"
    },
    "aimGuide": {
      "vi": "Đứng sau Car Long A, ngắm cao mép tường phải hướng Long Corner rồi ném",
      "en": "Stand behind Car, aim high above the right wall toward Long Corner and throw"
    },
    "steps": {
      "vi": [
        "Đứng núp sau Car hoặc góc tường Long A.",
        "Ngắm lên mép trên bức tường bên phải hướng Long Doors.",
        "Nhấn Chuột trái — đồng đội swing ngay khi flash vừa nổ sau lưng."
      ],
      "en": [
        "Hold safely behind Car on Long A.",
        "Aim above the right wall toward Long Doors.",
        "Left-Click throw — teammate peeks as it pops behind them."
      ]
    },
    "throwPos": {
      "x": 905,
      "y": 310
    },
    "landPos": {
      "x": 825,
      "y": 490
    },
    "tags": [
      "long",
      "flash",
      "retake"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#BAE6FD",
      "wallColor": "#D6B88D",
      "accentColor": "#FDE047",
      "shape": "corner",
      "aimX": 48,
      "aimY": 36,
      "landmarkLabel": {
        "vi": "Mép tường Long Corner",
        "en": "Above Long Corner wall"
      }
    }
  },
  {
    "id": "mirage-ct-a-ramp-smoke",
    "mapId": "mirage",
    "floorId": "upper",
    "type": "smoke",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Smoke chặn cửa A Ramp từ CT Ticket",
      "en": "A Ramp Smoke from CT Ticket"
    },
    "throwFrom": {
      "vi": "Thùng Ticket Booth (CT)",
      "en": "CT Ticket Booth"
    },
    "landAt": {
      "vi": "Cửa A Ramp",
      "en": "A Ramp Exit"
    },
    "aimGuide": {
      "vi": "Đứng sau Ticket, ngắm vào góc tường phía trên cửa A Ramp rồi ném Chuột trái",
      "en": "Stand behind Ticket, aim at the upper corner above A Ramp exit and throw"
    },
    "steps": {
      "vi": [
        "Đứng núp sau thùng Ticket hoặc góc CT vào A.",
        "Ngắm thẳng về phía góc trên khung cửa A Ramp.",
        "Nhấn Chuột trái để smoke chặn tầm nhìn T từ A Ramp."
      ],
      "en": [
        "Position behind Ticket Box at CT entrance.",
        "Aim toward the upper corner of the A Ramp doorway.",
        "Left-Click throw to block T vision out of A Ramp."
      ]
    },
    "throwPos": {
      "x": 375,
      "y": 745
    },
    "landPos": {
      "x": 665,
      "y": 655
    },
    "tags": [
      "a-site",
      "ramp",
      "defense"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#7A8B99",
      "wallColor": "#C4A47C",
      "accentColor": "#38BDF8",
      "shape": "corner",
      "aimX": 50,
      "aimY": 42,
      "landmarkLabel": {
        "vi": "Góc trên cửa A Ramp",
        "en": "Upper A Ramp exit corner"
      }
    }
  },
  {
    "id": "mirage-ct-b-apts-smoke",
    "mapId": "mirage",
    "floorId": "upper",
    "type": "smoke",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Smoke cửa sổ B Apartments từ B Van",
      "en": "B Apartments Smoke from B Van"
    },
    "throwFrom": {
      "vi": "Sau xe tải Van (B Site)",
      "en": "Behind B Site Van"
    },
    "landAt": {
      "vi": "Cửa B Apartments",
      "en": "B Apartments Exit"
    },
    "aimGuide": {
      "vi": "Đứng cạnh Van B Site, ngắm bật tường phải vào cửa sổ B Apts",
      "en": "Stand beside B Van, bank off the right wall into B Apartments exit"
    },
    "steps": {
      "vi": [
        "Đứng sát góc xe Van hoặc Bench tại B Site.",
        "Ngắm vào góc tường bên phải ngay trước cửa sổ B Apps.",
        "Ném Chuột trái để bịt đường rush B Apartments."
      ],
      "en": [
        "Stand beside Van or Bench on B Site.",
        "Aim at the right wall edge outside B Apartments window.",
        "Left-Click throw to seal B Apartments exit."
      ]
    },
    "throwPos": {
      "x": 280,
      "y": 255
    },
    "landPos": {
      "x": 435,
      "y": 185
    },
    "tags": [
      "b-site",
      "apts",
      "defense"
    ],
    "crosshairPreview": {
      "skyTop": "#172554",
      "skyBottom": "#475569",
      "wallColor": "#9E8566",
      "accentColor": "#38BDF8",
      "shape": "window",
      "aimX": 52,
      "aimY": 44,
      "landmarkLabel": {
        "vi": "Mép cửa B Apartments",
        "en": "B Apartments exit frame"
      }
    }
  },
  {
    "id": "mirage-ct-mid-flash",
    "mapId": "mirage",
    "floorId": "upper",
    "type": "flash",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Pop Flash phản công Mid từ Window",
      "en": "Mid Counter Pop Flash from Window"
    },
    "throwFrom": {
      "vi": "Trong phòng Window (Snipers Nest)",
      "en": "Inside Window (Snipers Nest)"
    },
    "landAt": {
      "vi": "Giữa Mid (ngoài Window)",
      "en": "Center Mid (outside Window)"
    },
    "aimGuide": {
      "vi": "Đứng núp góc trái Window, ngắm mép dưới bên phải khung cửa sổ rồi ném nhẹ",
      "en": "Tuck left in Window, aim at bottom-right frame and Left-Click for teammate peek"
    },
    "steps": {
      "vi": [
        "Đứng núp góc trái trong Window để không lộ người ra Mid.",
        "Ngắm vào mép khung gỗ phía trên bên phải cửa sổ.",
        "Nhấn Chuột trái — flash nổ ngay trước mặt T ở Mid."
      ],
      "en": [
        "Stay hidden on the left wall inside Window.",
        "Aim at the upper-right wooden frame of Window.",
        "Left-Click throw — blinds Ts peeking Mid without flashing Short."
      ]
    },
    "throwPos": {
      "x": 392,
      "y": 455
    },
    "landPos": {
      "x": 520,
      "y": 465
    },
    "tags": [
      "mid",
      "window",
      "flash"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#64748B",
      "wallColor": "#B89B72",
      "accentColor": "#FDE047",
      "shape": "window",
      "aimX": 54,
      "aimY": 38,
      "landmarkLabel": {
        "vi": "Khung phải cửa sổ Window",
        "en": "Right frame of Window"
      }
    }
  },
  {
    "id": "mirage-ct-a-ramp-he",
    "mapId": "mirage",
    "floorId": "upper",
    "type": "he",
    "side": "CT",
    "technique": "run_throw",
    "difficulty": "easy",
    "title": {
      "vi": "HE chặn Rush A Ramp từ Stairs",
      "en": "A Ramp Anti-Rush HE from Stairs"
    },
    "throwFrom": {
      "vi": "Trên bậc Stairs (A Site)",
      "en": "A Site Stairs"
    },
    "landAt": {
      "vi": "Cửa A Ramp",
      "en": "A Ramp Entrance"
    },
    "aimGuide": {
      "vi": "Từ Stairs, ngắm thẳng vào góc tường trên cửa A Ramp rồi bước nhẹ ném HE",
      "en": "From Stairs, aim at the upper wall above A Ramp exit and step-throw HE"
    },
    "steps": {
      "vi": [
        "Đứng trên bậc Stairs khi nghe tiếng footstep đông ở A Ramp.",
        "Ngắm vào góc tường phía trên cửa A Ramp.",
        "Bước tiến 1 bước rồi ném HE để cấu máu nhóm T đang tràn ra."
      ],
      "en": [
        "Stand on Stairs when hearing heavy footsteps in A Ramp.",
        "Aim at the upper wall edge above A Ramp.",
        "Step forward and throw HE to damage T entry players."
      ]
    },
    "throwPos": {
      "x": 520,
      "y": 665
    },
    "landPos": {
      "x": 675,
      "y": 645
    },
    "tags": [
      "a-site",
      "ramp",
      "he"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#7A8B99",
      "wallColor": "#C4A47C",
      "accentColor": "#EF4444",
      "shape": "corner",
      "aimX": 50,
      "aimY": 44,
      "landmarkLabel": {
        "vi": "Mép trên cửa A Ramp",
        "en": "Upper A Ramp doorway"
      }
    }
  },
  {
    "id": "inferno-ct-banana-smoke",
    "mapId": "inferno",
    "floorId": "upper",
    "type": "smoke",
    "side": "CT",
    "technique": "run_throw",
    "difficulty": "easy",
    "title": {
      "vi": "Smoke Deep Banana đầu round từ Cửa B",
      "en": "Early Deep Banana Smoke from B Entrance"
    },
    "throwFrom": {
      "vi": "Lối vào B Site (gần CT)",
      "en": "B Site CT Entrance"
    },
    "landAt": {
      "vi": "Giữa Banana (Car / Logs)",
      "en": "Mid Banana (Car / Logs)"
    },
    "aimGuide": {
      "vi": "Chạy từ CT vào B, ngắm lên mái ngói bên phải thanh xà gỗ rồi ném",
      "en": "Run from CT toward B, aim above the right roofline over Banana beam and throw"
    },
    "steps": {
      "vi": [
        "Chạy từ CT Spawn hướng về cửa B.",
        "Ngắm qua mái nhà bên phải phía trên thanh xà Banana.",
        "Vừa chạy vừa ném Chuột trái để bịt tầm nhìn AWP T đầu round."
      ],
      "en": [
        "Sprint from CT Spawn toward B entrance.",
        "Aim over the right roofline above the Banana beam.",
        "Running Left-Click throw to deny T Banana AWPers early."
      ]
    },
    "throwPos": {
      "x": 575,
      "y": 205
    },
    "landPos": {
      "x": 472,
      "y": 445
    },
    "tags": [
      "b-site",
      "banana",
      "early-control"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#94A3B8",
      "wallColor": "#C8A882",
      "accentColor": "#38BDF8",
      "shape": "roof",
      "aimX": 54,
      "aimY": 38,
      "landmarkLabel": {
        "vi": "Mái ngói phải trên Banana",
        "en": "Right roofline above Banana"
      }
    }
  },
  {
    "id": "inferno-ct-mid-smoke",
    "mapId": "inferno",
    "floorId": "upper",
    "type": "smoke",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Smoke Top Mid từ Arch",
      "en": "Top Mid Smoke from Arch"
    },
    "throwFrom": {
      "vi": "Góc tường Arch (Top Mid)",
      "en": "Arch Corner (Top Mid)"
    },
    "landAt": {
      "vi": "Giữa Mid (trước Boiler)",
      "en": "Center Mid (outside Boiler)"
    },
    "aimGuide": {
      "vi": "Đứng sát góc tường Arch, ngắm vào tường đối diện ngang cửa Mid rồi ném bật tường",
      "en": "Stand at Arch corner, bank off the opposite Mid wall to block Top Mid"
    },
    "steps": {
      "vi": [
        "Núp sát góc tường Arch không để lộ góc Mid.",
        "Ngắm vào mảng tường bên kia lối vào Mid.",
        "Nhấn Chuột trái để smoke nảy ra chặn toàn bộ đường Mid."
      ],
      "en": [
        "Hold safely behind the Arch wall corner.",
        "Aim at the opposite Mid wall facing Boiler.",
        "Left-Click throw to bank the smoke into Center Mid."
      ]
    },
    "throwPos": {
      "x": 755,
      "y": 550
    },
    "landPos": {
      "x": 525,
      "y": 725
    },
    "tags": [
      "mid",
      "arch",
      "defense"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#94A3B8",
      "wallColor": "#D4B475",
      "accentColor": "#38BDF8",
      "shape": "corner",
      "aimX": 48,
      "aimY": 46,
      "landmarkLabel": {
        "vi": "Mảng tường đối diện Mid",
        "en": "Opposite Mid wall bank point"
      }
    }
  },
  {
    "id": "inferno-ct-b-flash",
    "mapId": "inferno",
    "floorId": "upper",
    "type": "flash",
    "side": "CT",
    "technique": "standing",
    "difficulty": "easy",
    "title": {
      "vi": "Counter-Flash Banana từ Coffins / CT",
      "en": "Banana Counter Pop Flash from Coffins"
    },
    "throwFrom": {
      "vi": "Góc Coffins / CT B Site",
      "en": "Coffins / CT B Entrance"
    },
    "landAt": {
      "vi": "Đầu Top Banana",
      "en": "Top Banana Entrance"
    },
    "aimGuide": {
      "vi": "Đứng sát Coffins, ngắm cao qua nóc cột CT hướng Banana rồi ném Chuột trái",
      "en": "Stand by Coffins, aim high above the B entrance archway toward Banana and throw"
    },
    "steps": {
      "vi": [
        "Đứng núp bên cạnh Coffins hoặc góc CT B.",
        "Ngắm lên khoảng trời phía trên cổng vào B hướng Banana.",
        "Nhấn Chuột trái — mù toàn bộ T đang đứng kê Top Banana."
      ],
      "en": [
        "Position behind Coffins or CT B corner.",
        "Aim above the B entrance roof toward Top Banana.",
        "Left-Click throw — blinds Ts holding Top Banana."
      ]
    },
    "throwPos": {
      "x": 575,
      "y": 165
    },
    "landPos": {
      "x": 490,
      "y": 340
    },
    "tags": [
      "b-site",
      "banana",
      "flash"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#94A3B8",
      "wallColor": "#C8A882",
      "accentColor": "#FDE047",
      "shape": "arch",
      "aimX": 50,
      "aimY": 36,
      "landmarkLabel": {
        "vi": "Phía trên cổng B hướng Banana",
        "en": "Above B arch toward Banana"
      }
    }
  },
  {
    "id": "inferno-ct-banana-smoke-ctspawn",
    "mapId": "inferno",
    "floorId": "upper",
    "type": "smoke",
    "side": "CT",
    "technique": "jumpthrow",
    "difficulty": "easy",
    "title": {
      "vi": "Smoke Deep Banana hỗ trợ từ CT Spawn",
      "en": "Deep Banana Support Smoke from CT Spawn"
    },
    "throwFrom": {
      "vi": "Cạnh giếng / Tường CT Spawn",
      "en": "CT Spawn Well / Wall"
    },
    "landAt": {
      "vi": "Giữa Banana (Car / Logs)",
      "en": "Mid Banana (Car / Logs)"
    },
    "aimGuide": {
      "vi": "Đứng từ CT Spawn, ngắm lên chóp tháp chuông nhà thờ rồi Jumpthrow",
      "en": "Stand in CT Spawn, aim at the church bell tower peak and Jumpthrow"
    },
    "steps": {
      "vi": [
        "Player thủ A hoặc rotate có thể đứng ngay tại CT Spawn.",
        "Ngắm lên đỉnh mái nhà thờ hướng sang B.",
        "Thực hiện Jumpthrow để re-smoke Banana hỗ trợ đồng đội thủ B."
      ],
      "en": [
        "A rotating CT player can line up safely inside CT Spawn.",
        "Aim at the church roofline peak toward B Site.",
        "Jumpthrow to re-smoke Banana for B defenders."
      ]
    },
    "throwPos": {
      "x": 895,
      "y": 345
    },
    "landPos": {
      "x": 472,
      "y": 445
    },
    "tags": [
      "b-site",
      "banana",
      "support"
    ],
    "crosshairPreview": {
      "skyTop": "#1E3A5F",
      "skyBottom": "#94A3B8",
      "wallColor": "#C8A882",
      "accentColor": "#38BDF8",
      "shape": "roof",
      "aimX": 48,
      "aimY": 34,
      "landmarkLabel": {
        "vi": "Chóp mái hướng B Site",
        "en": "Roof peak toward B Site"
      }
    }
  }
];
