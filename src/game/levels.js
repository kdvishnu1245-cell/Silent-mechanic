/**
 * Stable level definitions for exactly two playable levels.
 */
const LEVELS = [
  {
    id: 1,
    name: 'The Boiler Room',
    playerStart: { x: 80, y: 520 },
    walls: [
      { x: 220, y: 120, w: 30, h: 240 },
      { x: 220, y: 440, w: 30, h: 110 },
      { x: 460, y: 180, w: 180, h: 30 },
      { x: 460, y: 360, w: 30, h: 170 },
      { x: 720, y: 100, w: 30, h: 260 }
    ],
    machines: [
      { x: 130, y: 140, repairTime: 1.8 },
      { x: 560, y: 290, repairTime: 2.0 },
      { x: 840, y: 490, repairTime: 2.2 }
    ],
    drones: [
      {
        waypoints: [
          { x: 350, y: 120 },
          { x: 350, y: 500 }
        ],
        speed: 95,
        visionRange: 160
      },
      {
        waypoints: [
          { x: 620, y: 120 },
          { x: 850, y: 120 },
          { x: 850, y: 380 },
          { x: 620, y: 380 }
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
