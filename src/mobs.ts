// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-08

import type { Capability, Entity } from "../types";
import { Assets } from "./assetId.ts";
import { EntityBuilder } from "./entity";

export class Mobs {
  createTroup(id: PlayerUnitNames | EnemyUnitNames | Towers, x: number, y: number): Entity {
    const components = Units[id]
    if (!components) throw new Error(id)
    return new EntityBuilder().setPos({ x, y }).setComponents(Units[id]).setdynamicMaxHealth().build()
  }
}

export enum PlayerUnitNames {
  Drone = "playerDrone",
  Car = "playerCar",
  Rover = "playerRover",
  Rocket = "playerRocket",
}

export enum Towers {
  Player_Tower = "playerTower",
  Enemy_Tower = "enemyTower",
  Soloplan_Tower = "soloplanTower",
}

export enum EnemyUnitNames {
  Mailman = "enemyMailman",
  Car = "enemyCar",
  Truck = "enemyTruck",
  Train = "enemyTrain",
  Ship = "enemyShip",
}

const Units: { [key in PlayerUnitNames | EnemyUnitNames | Towers]: Capability } = {
  playerCar: {
    player: {}, moveable: { xVel: 1.5, yVel: 0 },
    combat: { attackCooldown: 300, damage: 50, range: 14, health: 60, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Car_1], currentId: 0, lastAnimation: 0 },
  },
  playerDrone: {
    player: {}, moveable: { xVel: 3, yVel: 0 },
    combat: { attackCooldown: 430, damage: 10, range: 16, health: 32, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Drone_1], currentId: 0, lastAnimation: 0 },
  },
  playerRover: {
    player: {}, moveable: { xVel: 1, yVel: 0 },
    combat: { attackCooldown: 600, damage: 20, range: 15, health: 1000, lastAttack: 0, maxHealth: 0 },
    assets: {
      animaitionId: 0, animations: [[0, 0, 1, 1, 2, 2, 3, 3]], assets: [
        Assets.Player_Hover_Rover_1,
        Assets.Player_Hover_Rover_2,
        Assets.Player_Hover_Rover_3,
        Assets.Player_Hover_Rover_4,
      ], currentId: 0, lastAnimation: 0
    },
  },
  playerRocket: {
    player: {}, moveable: { xVel: 5, yVel: 0 }, singleShot: {},
    combat: { attackCooldown: 0, damage: 15_000, range: 50, health: 1, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0, 1]], assets: [Assets.Player_Rocket_1, Assets.Player_Rocket_2], currentId: 0, lastAnimation: 0 },
  },
  playerTower: {
    player: {}, hq: {}, cutsceneTrigger: { scene: 9 },
    combat: { attackCooldown: 0, damage: 0, range: 1, health: 200, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0], [1]], assets: [Assets.Player_Tower_1, Assets.Player_Tower_2], currentId: 0, lastAnimation: 0 }
  },
  enemyTower: {
    enemy: {}, hq: {},
    combat: { attackCooldown: 0, damage: 0, range: 1, health: 200, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0], [1]], assets: [Assets.Enemy_Tower_2], lastAnimation: 0, currentId: 0 }
  },
  soloplanTower: {
    enemy: {}, hq: {},
    combat: { attackCooldown: 0, damage: 0, range: 1, health: 200, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0], [1]], assets: [Assets.Enemy_Tower_1], lastAnimation: 0, currentId: 0 }
  },
  enemyMailman: {
    enemy: {}, moveable: { xVel: -1, yVel: 0 },
    combat: { attackCooldown: 1_100, damage: 17, range: 1, health: 57, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0, 1, 2]], assets: [Assets.Enemy_Basic_2, Assets.Enemy_Basic_3, Assets.Enemy_Basic_4,], currentId: 0, lastAnimation: 0 },
  },
  enemyCar: {
    enemy: {}, moveable: { xVel: -4, yVel: 0 },
    combat: { attackCooldown: 1_300, damage: 32, range: 10, health: 80, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0, 1, 2]], assets: [Assets.Enemy_Car_1, Assets.Enemy_Car_2, Assets.Enemy_Car_3], currentId: 0, lastAnimation: 0 },
  },
  enemyTruck: {
    enemy: {}, moveable: { xVel: -1.2, yVel: 0 },
    combat: { attackCooldown: 450, damage: 112, range: 14, health: 250, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0, 0, 0, 0, 0, 1, 1, 1, 1, 1]], assets: [Assets.Enemy_Truck_1, Assets.Enemy_Truck_2], currentId: 0, lastAnimation: 0 },
  },
  enemyTrain: {
    enemy: {}, moveable: { xVel: -0.5, yVel: 0 },
    combat: { attackCooldown: 2_500, damage: 40, range: 8, health: 500, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Enemy_Train_1], currentId: 0, lastAnimation: 0 },
  },
  enemyShip: {
    enemy: {}, moveable: { xVel: -0.3, yVel: 0 },
    combat: { attackCooldown: 2_400, damage: 85, range: 1, health: 10_000, lastAttack: 0, maxHealth: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Enemy_Ship_1], currentId: 0, lastAnimation: 0 },
  },
}
