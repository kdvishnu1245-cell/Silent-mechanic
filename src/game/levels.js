/**
 * Stable level definitions for exactly two playable levels.
 */
const LEVELS = [
  {
    id: 1,
    name: 'The Boiler Room',
    playerStart: { x: 80, y: 520 },
    floorZones: [
      { x: 20, y: 56, w: 920, h: 524, type: 'concrete' },
      { x: 50, y: 480, w: 140, h: 80, type: 'walkway' },
      { x: 250, y: 90, w: 160, h: 450, type: 'walkway' },
      { x: 90, y: 100, w: 80, h: 80, type: 'pad' },
      { x: 800, y: 450, w: 80, h: 80, type: 'pad' }
    ],
    walls: [
      // Left bay divider with wide top & middle-bottom passages
      { x: 210, y: 140, w: 28, h: 210 },
      { x: 210, y: 430, w: 28, h: 120 },
      // Central boiler room partition
      { x: 440, y: 160, w: 210, h: 28 },
      { x: 440, y: 360, w: 28, h: 160 },
      // Right turbine bay wall
      { x: 720, y: 90, w: 28, h: 240 }
    ],
    obstacles: [
      // Crates, workbenches & factory equipment with accessible paths
      { x: 95, y: 260, w: 56, h: 44, type: 'crate' },
      { x: 110, y: 380, w: 44, h: 44, type: 'crate' },
      { x: 310, y: 270, w: 64, h: 36, type: 'workbench' },
      { x: 520, y: 240, w: 68, h: 42, type: 'workbench' },
      { x: 550, y: 450, w: 60, h: 46, type: 'crate' },
      { x: 810, y: 210, w: 54, h: 54, type: 'boiler' },
      { x: 760, y: 380, w: 48, h: 48, type: 'crate' }
    ],
    machines: [
      { x: 130, y: 140, repairTime: 2.0, label: 'Boiler Valve' },
      { x: 840, y: 490, repairTime: 2.2, label: 'Turbine Core' }
    ],
    drones: [
      {
        waypoints: [
          { x: 340, y: 110 },
          { x: 340, y: 510 }
        ],
        speed: 95,
        visionRange: 160
      },
      {
        waypoints: [
          { x: 610, y: 110 },
          { x: 880, y: 110 },
          { x: 880, y: 380 },
          { x: 610, y: 380 }
        ],
        speed: 105,
        visionRange: 165
      }
    ]
  },
  {
    id: 2,
    name: 'The Clockwork Vault',
    playerStart: { x: 70, y: 320 },
    walls: [
      { x: 180, y: 80, w: 30, h: 180 },
      { x: 180, y: 360, w: 30, h: 180 },
      { x: 380, y: 180, w: 200, h: 30 },
      { x: 380, y: 390, w: 200, h: 30 },
      { x: 680, y: 90, w: 30, h: 170 },
      { x: 680, y: 340, w: 30, h: 170 }
    ],
    machines: [
      { x: 290, y: 120, repairTime: 2.0 },
      { x: 290, y: 500, repairTime: 2.0 },
      { x: 480, y: 300, repairTime: 2.4 },
      { x: 840, y: 300, repairTime: 2.5 }
    ],
    drones: [
      {
        waypoints: [
          { x: 290, y: 240 },
          { x: 290, y: 370 }
        ],
        speed: 115,
        visionRange: 155
      },
      {
        waypoints: [
          { x: 610, y: 120 },
          { x: 610, y: 500 }
        ],
        speed: 125,
        visionRange: 170
      },
      {
        waypoints: [
          { x: 760, y: 120 },
          { x: 880, y: 120 },
          { x: 880, y: 500 },
          { x: 760, y: 500 }
        ],
        speed: 130,
        visionRange: 175
      }
    ]
  }
];
