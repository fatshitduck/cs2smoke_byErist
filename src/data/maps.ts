import type { Cs2MapInfo } from '../types/cs2';

export const CS2_MAPS: Cs2MapInfo[] = [
  {
    "id": "dust2",
    "code": "de_dust2",
    "name": "Dust II",
    "tagline": {
      "vi": "Kiểm soát Mid Xbox, công Long A & B Tunnels chuẩn giải đấu",
      "en": "Mid Xbox control, Long A executes & B Tunnels utility"
    },
    "accent": "#E5A038",
    "coverImage": "/maps/de_dust2_cover.jpg",
    "iconImage": "/maps/de_dust2_icon.png",
    "floors": [
      {
        "id": "upper",
        "label": {
          "vi": "Tầng 1",
          "en": "Main Level (1F)"
        },
        "shortLabel": "1F",
        "radarImage": "/maps/de_dust2_radar.png",
        "callouts": [
          {
            "label": "B SITE",
            "x": 212,
            "y": 132,
            "size": "lg",
            "tone": "site"
          },
          {
            "label": "A SITE",
            "x": 815,
            "y": 170,
            "size": "lg",
            "tone": "site"
          },
          {
            "label": "T SPAWN",
            "x": 393,
            "y": 918,
            "size": "md",
            "tone": "t"
          },
          {
            "label": "CT SPAWN",
            "x": 624,
            "y": 208,
            "size": "md",
            "tone": "ct"
          },
          {
            "label": "MID",
            "x": 468,
            "y": 500,
            "size": "lg"
          },
          {
            "label": "XBOX",
            "x": 488,
            "y": 412,
            "size": "sm"
          },
          {
            "label": "MID DOORS",
            "x": 468,
            "y": 361,
            "size": "sm"
          },
          {
            "label": "CATWALK",
            "x": 521,
            "y": 511,
            "size": "sm",
            "rotate": 90,
            "letterSpacing": 0.6,
            "fontSize": 19.5
          },
          {
            "label": "SHORT",
            "x": 615,
            "y": 406,
            "size": "md",
            "letterSpacing": 0.32,
            "fontSize": 23
          },
          {
            "label": "A LONG ",
            "x": 886,
            "y": 403,
            "size": "lg",
            "rotate": 90,
            "letterSpacing": 0.04,
            "fontSize": 42
          },
          {
            "label": "PIT",
            "x": 886,
            "y": 666,
            "size": "sm",
            "fontSize": 26
          },
          {
            "label": "LONG DOORS",
            "x": 709,
            "y": 624,
            "size": "sm"
          },
          {
            "label": "CAR",
            "x": 947,
            "y": 273,
            "size": "sm",
            "fontSize": 18.5
          },
          {
            "label": "UPPER TUNNELS",
            "x": 171,
            "y": 470,
            "size": "lg"
          },
          {
            "label": "LOWER TUNNELS",
            "x": 375,
            "y": 413,
            "size": "sm"
          },
          {
            "label": "B DOORS",
            "x": 270,
            "y": 234,
            "size": "sm"
          },
          {
            "label": "OUTSIDE TUNNELS",
            "x": 185,
            "y": 674,
            "size": "lg",
            "fontSize": 20.5,
            "letterSpacing": 0.04
          },
          {
            "label": "SUICIDE",
            "x": 463,
            "y": 780,
            "size": "sm",
            "rotate": 90,
            "letterSpacing": 0.28,
            "fontSize": 24
          },
          {
            "label": "TOP MID",
            "x": 538,
            "y": 645,
            "size": "sm",
            "letterSpacing": 0.12,
            "fontSize": 22
          },
          {
            "label": "OUTSIDE LONG",
            "x": 661,
            "y": 749,
            "size": "sm",
            "fontSize": 18.5,
            "letterSpacing": 0.08
          },
          {
            "label": "BLUE BOX",
            "x": 702,
            "y": 482,
            "size": "sm"
          },
          {
            "label": "CT MID",
            "x": 418,
            "y": 226,
            "size": "sm",
            "fontSize": 29
          },
          {
            "label": "CAR",
            "x": 193,
            "y": 347,
            "size": "sm",
            "fontSize": 16.5
          },
          {
            "label": "NINJA",
            "x": 677,
            "y": 112,
            "size": "sm"
          },
          {
            "label": "GOOSE",
            "x": 817,
            "y": 61,
            "size": "sm",
            "fontSize": 15
          },
          {
            "label": "WINDOW",
            "x": 284,
            "y": 130,
            "size": "sm",
            "fontSize": 14
          },
          {
            "label": "PLATFORM",
            "x": 123,
            "y": 129,
            "size": "sm",
            "fontSize": 15.5
          },
          {
            "label": "BIG BOX",
            "x": 151,
            "y": 194,
            "size": "sm",
            "fontSize": 15
          },
          {
            "label": "FENCE",
            "x": 71,
            "y": 236,
            "size": "sm",
            "rotate": 90,
            "fontSize": 24.5
          },
          {
            "label": "HEADSHOT",
            "x": 106,
            "y": 54,
            "size": "sm"
          },
          {
            "label": "BOOST",
            "x": 730,
            "y": 204,
            "size": "sm",
            "letterSpacing": 0.28,
            "fontSize": 17
          },
          {
            "label": "SIDE PIT",
            "x": 809,
            "y": 616,
            "size": "sm",
            "fontSize": 18
          },
          {
            "label": "T RAMP",
            "x": 115,
            "y": 833,
            "size": "sm",
            "rotate": 90,
            "letterSpacing": 0.14,
            "fontSize": 32
          },
          {
            "label": "RAMP",
            "x": 889,
            "y": 166,
            "size": "sm",
            "rotate": 90,
            "letterSpacing": 0.1,
            "fontSize": 23.5
          }
        ]
      }
    ]
  },
  {
    "id": "mirage",
    "code": "de_mirage",
    "name": "Mirage",
    "tagline": {
      "vi": "Smoke Window, CT Ticket, Stairs & Jungle kiểm soát toàn bản đồ",
      "en": "Mid Window, CT Ticket, Stairs & Jungle full-map control"
    },
    "accent": "#FF5A1F",
    "coverImage": "/maps/de_mirage_cover.jpg",
    "iconImage": "/maps/de_mirage_icon.png",
    "floors": [
      {
        "id": "upper",
        "label": {
          "vi": "Tầng 1",
          "en": "Main Level (1F)"
        },
        "shortLabel": "1F",
        "radarImage": "/maps/de_mirage_radar.png",
        "callouts": [
          {
            "label": "B SITE",
            "x": 238,
            "y": 280,
            "size": "lg",
            "tone": "site"
          },
          {
            "label": "A SITE",
            "x": 557,
            "y": 782,
            "size": "lg",
            "tone": "site"
          },
          {
            "label": "T SPAWN",
            "x": 902,
            "y": 371,
            "size": "md",
            "tone": "t"
          },
          {
            "label": "CT SPAWN",
            "x": 310,
            "y": 722,
            "size": "md",
            "tone": "ct"
          },
          {
            "label": "MID",
            "x": 554,
            "y": 478,
            "size": "md",
            "letterSpacing": 0.38,
            "fontSize": 36.5
          },
          {
            "label": "WINDOW",
            "x": 396,
            "y": 469,
            "size": "sm"
          },
          {
            "label": "CATWALK",
            "x": 576,
            "y": 426,
            "size": "sm",
            "letterSpacing": 0.56,
            "fontSize": 18
          },
          {
            "label": "SHORT",
            "x": 484,
            "y": 330,
            "size": "sm",
            "fontSize": 25.5,
            "rotate": 90
          },
          {
            "label": "B APTS",
            "x": 324,
            "y": 189,
            "size": "sm",
            "fontSize": 20.5,
            "letterSpacing": 0.28
          },
          {
            "label": "MARKET",
            "x": 242,
            "y": 451,
            "size": "sm",
            "fontSize": 19.5
          },
          {
            "label": "CONNECTOR",
            "x": 515,
            "y": 560,
            "size": "sm"
          },
          {
            "label": "JUNGLE",
            "x": 419,
            "y": 621,
            "size": "sm",
            "fontSize": 16.5
          },
          {
            "label": "STAIRS",
            "x": 549,
            "y": 654,
            "size": "sm"
          },
          {
            "label": "A RAMP",
            "x": 720,
            "y": 654,
            "size": "sm"
          },
          {
            "label": "PALACE",
            "x": 784,
            "y": 777,
            "size": "sm",
            "fontSize": 29
          },
          {
            "label": "TICKET",
            "x": 457,
            "y": 856,
            "size": "sm"
          },
          {
            "label": "TV ROOM",
            "x": 739,
            "y": 175,
            "size": "sm"
          },
          {
            "label": "LADDER",
            "x": 392,
            "y": 375,
            "size": "sm"
          },
          {
            "label": "TOP MID",
            "x": 709,
            "y": 419,
            "size": "sm",
            "fontSize": 20.5
          },
          {
            "label": "CHAIR",
            "x": 588,
            "y": 521,
            "size": "sm"
          },
          {
            "label": "UNDERPASS",
            "x": 445,
            "y": 354,
            "size": "sm",
            "rotate": 90,
            "letterSpacing": 0.2,
            "fontSize": 21
          },
          {
            "label": "UNDERPASS",
            "x": 514,
            "y": 260,
            "size": "sm",
            "fontSize": 17.5
          },
          {
            "label": "NINJA",
            "x": 564,
            "y": 815,
            "size": "sm",
            "fontSize": 9
          },
          {
            "label": "BALCONY",
            "x": 653,
            "y": 750,
            "size": "sm",
            "fontSize": 11,
            "rotate": 45
          },
          {
            "label": "BENCH",
            "x": 131,
            "y": 278,
            "size": "sm"
          },
          {
            "label": "PILLAR",
            "x": 349,
            "y": 277,
            "size": "sm"
          },
          {
            "label": "VAN",
            "x": 182,
            "y": 194,
            "size": "sm"
          },
          {
            "label": "TETRIS",
            "x": 625,
            "y": 640,
            "size": "sm"
          },
          {
            "label": "PALM",
            "x": 482,
            "y": 719,
            "size": "sm",
            "rotate": 90,
            "fontSize": 18
          }
        ]
      }
    ]
  },
  {
    "id": "inferno",
    "code": "de_inferno",
    "name": "Inferno",
    "tagline": {
      "vi": "Chiếm Banana đầu round, smoke Coffins & execute site A/B",
      "en": "Early Banana control, Coffins smokes & A/B executes"
    },
    "accent": "#4BA3E3",
    "coverImage": "/maps/de_inferno_cover.jpg",
    "iconImage": "/maps/de_inferno_icon.png",
    "floors": [
      {
        "id": "upper",
        "label": {
          "vi": "Tầng 1",
          "en": "Main Level (1F)"
        },
        "shortLabel": "1F",
        "radarImage": "/maps/de_inferno_radar.png",
        "callouts": [
          {
            "label": "B SITE",
            "x": 495,
            "y": 225,
            "size": "lg",
            "tone": "site"
          },
          {
            "label": "A SITE",
            "x": 810,
            "y": 700,
            "size": "lg",
            "tone": "site"
          },
          {
            "label": "T SPAWN",
            "x": 104,
            "y": 691,
            "size": "md",
            "tone": "t"
          },
          {
            "label": "CT SPAWN",
            "x": 924,
            "y": 363,
            "size": "md",
            "tone": "ct"
          },
          {
            "label": "BANANA",
            "x": 462,
            "y": 473,
            "size": "md",
            "rotate": -45,
            "letterSpacing": 0.26,
            "fontSize": 21.5
          },
          {
            "label": "COFFINS",
            "x": 524,
            "y": 128,
            "size": "sm"
          },
          {
            "label": "CT B",
            "x": 629,
            "y": 232,
            "size": "sm",
            "fontSize": 27
          },
          {
            "label": "MID",
            "x": 535,
            "y": 675,
            "size": "md",
            "fontSize": 28,
            "letterSpacing": 0.18
          },
          {
            "label": "2ND MID",
            "x": 533,
            "y": 799,
            "size": "sm",
            "fontSize": 18.5
          },
          {
            "label": "BOILER",
            "x": 767,
            "y": 786,
            "size": "sm",
            "fontSize": 17.5
          },
          {
            "label": "ARCH",
            "x": 817,
            "y": 566,
            "size": "sm",
            "fontSize": 29.5,
            "letterSpacing": 0.36
          },
          {
            "label": "LIBRARY",
            "x": 949,
            "y": 542,
            "size": "sm",
            "fontSize": 20
          },
          {
            "label": "APTS",
            "x": 671,
            "y": 814,
            "size": "sm",
            "rotate": 90,
            "fontSize": 24
          },
          {
            "label": "PIT",
            "x": 944,
            "y": 834,
            "size": "sm",
            "fontSize": 17.5
          },
          {
            "label": "T RAMP",
            "x": 392,
            "y": 623,
            "size": "sm",
            "fontSize": 19
          },
          {
            "label": "CAR",
            "x": 512,
            "y": 368,
            "size": "sm",
            "fontSize": 16
          },
          {
            "label": "MINI PIT",
            "x": 869,
            "y": 869,
            "size": "sm",
            "fontSize": 15.5
          },
          {
            "label": "CONNECTOR",
            "x": 796,
            "y": 496,
            "size": "sm",
            "fontSize": 21
          },
          {
            "label": "SANDBAGS",
            "x": 619,
            "y": 407,
            "size": "sm",
            "fontSize": 20
          },
          {
            "label": "BALCONY",
            "x": 849,
            "y": 830,
            "size": "sm",
            "rotate": 90
          },
          {
            "label": "KITCHEN",
            "x": 402,
            "y": 748,
            "size": "sm",
            "fontSize": 19.5
          },
          {
            "label": "BRIDGE",
            "x": 349,
            "y": 812,
            "size": "sm"
          },
          {
            "label": "CHURCH",
            "x": 626,
            "y": 144,
            "size": "sm",
            "fontSize": 21.5
          }
        ]
      }
    ]
  },
  {
    "id": "ancient",
    "code": "de_ancient",
    "name": "Ancient",
    "tagline": {
      "vi": "Kiểm soát Mid, Donut & Red Room cùng các bài execute A/B Temple",
      "en": "Mid & Donut control with Red Room & Temple A/B executes"
    },
    "accent": "#4ADE80",
    "coverImage": "/maps/de_ancient_cover.jpg",
    "iconImage": "/maps/de_ancient_icon.png",
    "floors": [
      {
        "id": "upper",
        "label": {
          "vi": "Tầng 1",
          "en": "Main Level (1F)"
        },
        "shortLabel": "1F",
        "radarImage": "/maps/de_ancient_radar.png",
        "callouts": [
          { "label": "A SITE", "x": 270, "y": 290, "size": "lg", "tone": "site" },
          { "label": "B SITE", "x": 760, "y": 335, "size": "lg", "tone": "site" },
          { "label": "MID", "x": 512, "y": 490, "size": "md" },
          { "label": "DONUT", "x": 405, "y": 420, "size": "sm" },
          { "label": "CAVE", "x": 655, "y": 455, "size": "sm" },
          { "label": "T SPAWN", "x": 500, "y": 875, "size": "md", "tone": "t" },
          { "label": "CT SPAWN", "x": 510, "y": 135, "size": "md", "tone": "ct" }
        ]
      }
    ]
  },
  {
    "id": "anubis",
    "code": "de_anubis",
    "name": "Anubis",
    "tagline": {
      "vi": "Chiếm Canal & Connector, smoke Heaven & Camera chuẩn thi đấu",
      "en": "Canal & Connector control with Heaven & Camera utility"
    },
    "accent": "#F59E0B",
    "coverImage": "/maps/de_anubis_cover.jpg",
    "iconImage": "/maps/de_anubis_icon.png",
    "floors": [
      {
        "id": "upper",
        "label": {
          "vi": "Tầng 1",
          "en": "Main Level (1F)"
        },
        "shortLabel": "1F",
        "radarImage": "/maps/de_anubis_radar.png",
        "callouts": [
          { "label": "A SITE", "x": 745, "y": 325, "size": "lg", "tone": "site" },
          { "label": "B SITE", "x": 295, "y": 430, "size": "lg", "tone": "site" },
          { "label": "MID", "x": 515, "y": 455, "size": "md" },
          { "label": "CANAL", "x": 440, "y": 560, "size": "sm" },
          { "label": "CONNECTOR", "x": 385, "y": 495, "size": "sm" },
          { "label": "T SPAWN", "x": 510, "y": 860, "size": "md", "tone": "t" },
          { "label": "CT SPAWN", "x": 530, "y": 145, "size": "md", "tone": "ct" }
        ]
      }
    ]
  },
  {
    "id": "nuke",
    "code": "de_nuke",
    "name": "Nuke",
    "tagline": {
      "vi": "Radar 2 tầng (Upper / Lower) — Smoke Outside, Wall & Execute A/B",
      "en": "2-Level Radar — Outside Wall smokes & A/B Site executes"
    },
    "accent": "#38BDF8",
    "coverImage": "/maps/de_nuke_cover.jpg",
    "iconImage": "/maps/de_nuke_icon.png",
    "floors": [
      {
        "id": "upper",
        "label": {
          "vi": "Tầng trên (A)",
          "en": "Upper (A)"
        },
        "shortLabel": "UP",
        "radarImage": "/maps/de_nuke_radar.png",
        "callouts": [
          { "label": "A SITE", "x": 585, "y": 495, "size": "lg", "tone": "site" },
          { "label": "OUTSIDE", "x": 560, "y": 715, "size": "md" },
          { "label": "LOBBY", "x": 395, "y": 515, "size": "sm" },
          { "label": "HEAVEN", "x": 635, "y": 415, "size": "sm" },
          { "label": "T SPAWN", "x": 215, "y": 555, "size": "md", "tone": "t" },
          { "label": "CT SPAWN", "x": 835, "y": 455, "size": "md", "tone": "ct" }
        ]
      },
      {
        "id": "lower",
        "label": {
          "vi": "Tầng hầm (B)",
          "en": "Lower (B)"
        },
        "shortLabel": "LW",
        "radarImage": "/maps/de_nuke_lower_radar.png",
        "callouts": [
          { "label": "B SITE", "x": 585, "y": 515, "size": "lg", "tone": "site" },
          { "label": "RAMP", "x": 450, "y": 320, "size": "md" },
          { "label": "SECRET", "x": 730, "y": 735, "size": "sm" },
          { "label": "VENTS", "x": 560, "y": 605, "size": "sm" }
        ]
      }
    ]
  },
  {
    "id": "vertigo",
    "code": "de_vertigo",
    "name": "Vertigo",
    "tagline": {
      "vi": "Radar 2 tầng — Chiếm Ramp A, Mid & B Stairs với smoke chống đẩy",
      "en": "2-Level Radar — A Ramp, Mid & B Stairs control"
    },
    "accent": "#FACC15",
    "coverImage": "/maps/de_vertigo_cover.jpg",
    "iconImage": "/maps/de_vertigo_icon.png",
    "floors": [
      {
        "id": "upper",
        "label": {
          "vi": "Tầng trên",
          "en": "Upper Level"
        },
        "shortLabel": "UP",
        "radarImage": "/maps/de_vertigo_radar.png",
        "callouts": [
          { "label": "A SITE", "x": 725, "y": 345, "size": "lg", "tone": "site" },
          { "label": "B SITE", "x": 255, "y": 310, "size": "lg", "tone": "site" },
          { "label": "MID", "x": 495, "y": 420, "size": "md" },
          { "label": "A RAMP", "x": 765, "y": 545, "size": "sm" },
          { "label": "CT SPAWN", "x": 500, "y": 215, "size": "md", "tone": "ct" }
        ]
      },
      {
        "id": "lower",
        "label": {
          "vi": "Tầng dưới",
          "en": "Lower Level"
        },
        "shortLabel": "LW",
        "radarImage": "/maps/de_vertigo_lower_radar.png",
        "callouts": [
          { "label": "T SPAWN", "x": 470, "y": 790, "size": "md", "tone": "t" },
          { "label": "B STAIRS", "x": 270, "y": 560, "size": "sm" },
          { "label": "LADDER", "x": 520, "y": 560, "size": "sm" }
        ]
      }
    ]
  },
  {
    "id": "train",
    "code": "de_train",
    "name": "Train",
    "tagline": {
      "vi": "Radar 2 tầng — Smoke Ivy, Popdog, Z Connector & execute Outer/Inner",
      "en": "2-Level Radar — Ivy, Popdog & Z Connector executes"
    },
    "accent": "#A78BFA",
    "coverImage": "/maps/de_train_cover.jpg",
    "iconImage": "/maps/de_train_icon.png",
    "floors": [
      {
        "id": "upper",
        "label": {
          "vi": "Tầng trên",
          "en": "Upper Level"
        },
        "shortLabel": "UP",
        "radarImage": "/maps/de_train_radar.png",
        "callouts": [
          { "label": "A SITE", "x": 565, "y": 465, "size": "lg", "tone": "site" },
          { "label": "B SITE", "x": 565, "y": 760, "size": "lg", "tone": "site" },
          { "label": "IVY", "x": 765, "y": 300, "size": "sm" },
          { "label": "POPDOG", "x": 385, "y": 490, "size": "sm" },
          { "label": "T SPAWN", "x": 195, "y": 315, "size": "md", "tone": "t" },
          { "label": "CT SPAWN", "x": 850, "y": 645, "size": "md", "tone": "ct" }
        ]
      },
      {
        "id": "lower",
        "label": {
          "vi": "Tầng dưới",
          "en": "Lower Level"
        },
        "shortLabel": "LW",
        "radarImage": "/maps/de_train_lower_radar.png",
        "callouts": [
          { "label": "B SITE", "x": 565, "y": 760, "size": "lg", "tone": "site" },
          { "label": "UPPER B", "x": 340, "y": 700, "size": "sm" },
          { "label": "LOWER B", "x": 340, "y": 825, "size": "sm" }
        ]
      }
    ]
  }
];
