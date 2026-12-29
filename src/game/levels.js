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
    hidingSpots: [
      { x: 45, y: 255, w: 45, h: 54 },
      { x: 545, y: 500, w: 70, h: 42 },
      { x: 870, y: 210, w: 46, h: 54 }
    ],
    machines: [
      { x: 130, y: 140, repairTime: 2.0, label: 'Boiler Valve' },
      { x: 840, y: 490, repairTime: 2.2, label: 'Turbine Core' }
    ],
    cameras: [
      { x: 210, y: 140, baseAngle: Math.PI, sweepRange: Math.PI * 0.55, sweepSpeed: 1.1, visionRange: 155 }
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
    floorZones: [
      { x: 20, y: 56, w: 920, h: 524, type: 'concrete' },
      // Multi-room walkways
      { x: 45, y: 275, w: 135, h: 90, type: 'walkway' },
      { x: 215, y: 90, w: 155, h: 460, type: 'walkway' },
      { x: 370, y: 255, w: 220, h: 90, type: 'walkway' },
      { x: 590, y: 90, w: 120, h: 460, type: 'walkway' },
      { x: 710, y: 120, w: 200, h: 380, type: 'walkway' },
      // Machine pads (3 machines)
      { x: 250, y: 80, w: 80, h: 80, type: 'pad' },
      { x: 250, y: 460, w: 80, h: 80, type: 'pad' },
      { x: 800, y: 260, w: 80, h: 80, type: 'pad' }
    ],
    walls: [
      // West Entry Bay -> North & South rooms
      { x: 180, y: 80, w: 28, h: 170 },
      { x: 180, y: 370, w: 28, h: 170 },
      // Central Vault corridor walls
      { x: 380, y: 180, w: 200, h: 28 },
      { x: 380, y: 390, w: 200, h: 28 },
      // East Control Room dividers
      { x: 680, y: 90, w: 28, h: 165 },
      { x: 680, y: 345, w: 28, h: 165 }
    ],
    obstacles: [
      // Designated hiding locations & factory equipment
      { x: 95, y: 150, w: 50, h: 44, type: 'crate' },
      { x: 95, y: 430, w: 50, h: 44, type: 'crate' },
      { x: 255, y: 210, w: 56, h: 38, type: 'workbench' },
      { x: 255, y: 370, w: 56, h: 38, type: 'workbench' },
      { x: 455, y: 105, w: 54, h: 54, type: 'boiler' },
      { x: 455, y: 455, w: 54, h: 54, type: 'boiler' },
      { x: 745, y: 175, w: 48, h: 48, type: 'crate' },
      { x: 745, y: 385, w: 48, h: 48, type: 'crate' }
    ],
    hidingSpots: [
      { x: 42, y: 148, w: 48, h: 48 },
      { x: 42, y: 428, w: 48, h: 48 },
      { x: 455, y: 515, w: 54, h: 42 },
      { x: 800, y: 175, w: 48, h: 48 }
    ],
    machines: [
      { x: 290, y: 120, repairTime: 1.2, stages: 2, label: 'North Gear' },
      { x: 290, y: 500, repairTime: 1.4, stages: 2, label: 'South Dynamo' },
      { x: 840, y: 300, repairTime: 1.2, stages: 3, label: 'Vault Core' }
    ],
    cameras: [
      { x: 380, y: 180, baseAngle: Math.PI * 0.75, sweepRange: Math.PI * 0.5, sweepSpeed: 1.05, visionRange: 155 },
      { x: 680, y: 345, baseAngle: 0, sweepRange: Math.PI * 0.55, sweepSpeed: 1.15, visionRange: 165 }
    ],
    hazardZones: [
      { x: 420, y: 215, w: 120, h: 36, label: 'HIGH VOLTAGE' },
      { x: 420, y: 345, w: 120, h: 36, label: 'STEAM VENT' }
    ],
    movingMachinery: [
      { x: 605, y: 120, w: 46, h: 46, endX: 605, endY: 250, speed: 80 },
      { x: 750, y: 240, w: 44, h: 44, endX: 750, endY: 340, speed: 75 }
    ],
    drones: [
      {
        waypoints: [
          { x: 290, y: 240 },
          { x: 290, y: 370 }
        ],
        speed: 105,
        visionRange: 150
      },
      {
        waypoints: [
          { x: 610, y: 120 },
          { x: 610, y: 500 }
        ],
        speed: 115,
        visionRange: 160
      },
      {
        waypoints: [
          { x: 760, y: 120 },
          { x: 880, y: 120 },
          { x: 880, y: 500 },
          { x: 760, y: 500 }
        ],
        speed: 120,
        visionRange: 165
      }
    ]
  }
];
