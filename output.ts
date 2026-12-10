// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT

import type { Combat } from "./types.d.ts";

export const combatValues = {
  playerCar: { health: 90, maxHealth: 90, damage: 20, attackCooldown: 600, range: 14, lastAttack: 0 },
  playerDrone: { health: 32, maxHealth: 32, damage: 10, attackCooldown: 430, range: 16, lastAttack: 0 },
  playerHoverTruck: { health: 132, maxHealth: 132, damage: 20, attackCooldown: 600, range: 15, lastAttack: 0 },
  playerRocket: { health: 20, maxHealth: 20, damage: 150, attackCooldown: 0, range: 14, lastAttack: 0 },

  enemyMailman: { health: 57, maxHealth: 57, damage: 17, attackCooldown: 1_100, range: 1, lastAttack: 0 },
  enemyCar: { health: 80, maxHealth: 80, damage: 21, attackCooldown: 1_300, range: 10, lastAttack: 0 },
  enemyTruck: { health: 140, maxHealth: 140, damage: 28, attackCooldown: 1_800, range: 14, lastAttack: 0 },
  enemyTrain: { health: 260, maxHealth: 260, damage: 40, attackCooldown: 2_500, range: 34, lastAttack: 0 },
  enemyShip: { health: 4_200, maxHealth: 4_200, damage: 85, attackCooldown: 2_400, range: 50, lastAttack: 0 },

  playerTower: { health: 200, maxHealth: 200, damage: 0, attackCooldown: 0, range: 1, lastAttack: 0 },
  enemyTower: { health: 200, maxHealth: 200, damage: 0, attackCooldown: 0, range: 1, lastAttack: 0 },
  soloplanTower: { health: 200, maxHealth: 200, damage: 0, attackCooldown: 0, range: 1, lastAttack: 0 },
} satisfies Record<string, Combat>;
