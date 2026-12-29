/**
 * Registry of available tactical levels with metadata and fallback definitions.
 */
export const LEVELS = [
  {
    id: "level1",
    code: "SECTOR 01",
    name: "Courtyard",
    difficulty: "STANDARD",
    url: "./assets/data/level1.json",
    fallback: {
      name: "Sector 01 - Courtyard",
      playerSpawn: { col: 1, row: 10 },
      exit: { col: 18, row: 1 },
      walls: [
        [4, 8], [4, 9], [4, 10],
        [8, 3], [8, 4], [8, 5], [9, 5],
        [13, 6], [13, 7], [13, 8], [14, 6],
      ],
      guards: [
        { patrol: [[6, 2], [11, 2], [11, 7], [6, 7]], visionRange: 150 },
        { patrol: [[15, 9], [15, 3], [17, 3], [17, 9]], visionRange: 140 },
      ],
    },
  },
  {
    id: "level2",
    code: "SECTOR 02",
    name: "Server Vault",
    difficulty: "MODERATE",
    url: "./assets/data/level2.json",
    fallback: {
      name: "Sector 02 - Server Vault",
      playerSpawn: { col: 1, row: 6 },
      exit: { col: 18, row: 6 },
      walls: [
        [5, 2], [5, 3], [5, 4], [5, 7], [5, 8], [5, 9],
        [10, 1], [10, 2], [10, 5], [10, 6], [10, 9], [10, 10],
        [14, 3], [14, 4], [14, 7], [14, 8],
      ],
      guards: [
        { patrol: [[7, 2], [7, 10]], visionRange: 155 },
        { patrol: [[12, 10], [12, 2]], visionRange: 155 },
        { patrol: [[16, 4], [16, 8], [18, 8], [18, 4]], visionRange: 140 },
      ],
    },
  },
  {
    id: "level3",
    code: "SECTOR 03",
    name: "Command Nexus",
    difficulty: "HIGH",
    url: "./assets/data/level3.json",
    fallback: {
      name: "Sector 03 - Command Nexus",
      playerSpawn: { col: 1, row: 1 },
      exit: { col: 18, row: 10 },
      walls: [
        [3, 0], [3, 1], [3, 2], [3, 3],
        [7, 4], [7, 5], [7, 6], [7, 7],
        [11, 2], [11, 3], [11, 8], [11, 9],
        [15, 4], [15, 5], [15, 6], [15, 7],
      ],
      guards: [
        { patrol: [[5, 2], [9, 2], [9, 9], [5, 9]], visionRange: 160 },
        { patrol: [[13, 2], [13, 9]], visionRange: 165 },
        { patrol: [[17, 2], [17, 8], [14, 8]], visionRange: 150 },
      ],
    },
  },
];
