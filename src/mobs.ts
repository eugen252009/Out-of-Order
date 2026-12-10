// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-08

import type { Capability, Entity } from "../types";
import { Assets } from "./assetId.ts";
import { EntityBuilder } from "./entity";

export class Mobs {
  createTroup(id: PlayerUnitNames | EnemyUnitNames | Towers, x: number, y: number): Entity {
    return new EntityBuilder().setPos({ x, y }).setComponents(Units[id]).build()
  }
}

export enum PlayerUnitNames {
  Car = "playerCar",
  Drone = "playerDrone",
  Rover = "playerDrone",
  Rocket = "playerDrone",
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
    player: {}, moveable: { xVel: 1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 30, range: 10, health: 90, lastAttack: 0, maxHealth: 120 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Car_1], currentId: 0, lastAnimation: 0 },
  },
  playerDrone: {
    player: {}, moveable: { xVel: 1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 10, health: 40, lastAttack: 0, maxHealth: 40 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Car_1], currentId: 0, lastAnimation: 0 },
  },
  playerTower: {
    player: {}, hq: {},
    combat: { attackCooldown: 0, damage: 0, range: 1, health: 200, lastAttack: 0, maxHealth: 200 },
    assets: { animaitionId: 0, animations: [[0], [1]], assets: [Assets.Player_Tower_1, Assets.Player_Tower_2], currentId: 0, lastAnimation: 0 }
  },
  enemyTower: {
    enemy: {}, hq: {},
    combat: { attackCooldown: 0, damage: 0, range: 1, health: 200, lastAttack: 0, maxHealth: 200 },
    assets: { animaitionId: 0, animations: [[0], [1]], assets: [Assets.Enemy_Tower_2], lastAnimation: 0, currentId: 0 }
  },
  soloplanTower: {
    enemy: {}, hq: {},
    combat: { attackCooldown: 0, damage: 0, range: 1, health: 200, lastAttack: 0, maxHealth: 200 },
    assets: { animaitionId: 0, animations: [[0], [1]], assets: [Assets.Enemy_Tower_1], lastAnimation: 0, currentId: 0 }
  },
  enemyMailman: {
    enemy: {}, moveable: { xVel: -1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 1, health: 51, lastAttack: 0, maxHealth: 51 },
    assets: { animaitionId: 0, animations: [[0, 1, 2]], assets: [Assets.Enemy_Basic_2, Assets.Enemy_Basic_3, Assets.Enemy_Basic_4,], currentId: 0, lastAnimation: 0 },
  },
  enemyCar: {
    enemy: {}, moveable: { xVel: -4, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 10, health: 50, lastAttack: 0, maxHealth: 50 },
    assets: { animaitionId: 0, animations: [[0, 1, 2]], assets: [Assets.Enemy_Car_1, Assets.Enemy_Car_2, Assets.Enemy_Car_3], currentId: 0, lastAnimation: 0 },
  },
  enemyTruck: {
    enemy: {}, moveable: { xVel: -1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 10, health: 400, lastAttack: 0, maxHealth: 400 },
    assets: { animaitionId: 0, animations: [[0, 0, 0, 0, 0, 1, 1, 1, 1, 1]], assets: [Assets.Enemy_Truck_1, Assets.Enemy_Truck_2], currentId: 0, lastAnimation: 0 },
  },
  enemyTrain: {
    enemy: {}, moveable: { xVel: -0.5, yVel: 0 },
    combat: { attackCooldown: 5_000, damage: 200, range: 100, health: 500, lastAttack: 0, maxHealth: 500 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Enemy_Train_1], currentId: 0, lastAnimation: 0 },
  },
  enemyShip: {
    enemy: {}, moveable: { xVel: -0.3, yVel: 0 },
    combat: { attackCooldown: 5_000, damage: 200, range: 100, health: 1000, lastAttack: 0, maxHealth: 1000 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Enemy_Ship_1], currentId: 0, lastAnimation: 0 },
  },
}
