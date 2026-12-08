// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-08

import type { Capability, Entity } from "../types";
import { Assets } from "./assets";
import { EntityBuilder } from "./entity";

export class Mobs {
  createTroup(id: PlayerUnitNames | EnemyUnitNames, x: number, y: number): Entity {
    return new EntityBuilder().setPos({ x, y }).setComponents(Units[id]).build()
  }
}

export enum PlayerUnitNames {
  Player_Tower = "playerTower",
  Car = "playerCar",
  Drone = "playerDrone",
}

export enum EnemyUnitNames {
  Enemy_Tower = "enemyTower",
  Mailman = "enemyMailman",
  Car = "enemyCar",
  Truck = "enemyTruck",
  Plane = "enemyPlane",
}

const Units: { [key in PlayerUnitNames | EnemyUnitNames]: Capability } = {
  playerCar: {
    player: {}, moveable: { xVel: 1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 10, health: 55, lastAttack: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Car_1], currentId: 0, lastAnimation: 0 },
  },
  playerDrone: {
    player: {}, moveable: { xVel: 1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 10, health: 40, lastAttack: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Car_1], currentId: 0, lastAnimation: 0 },
  },
  playerTower: {
    player: {}, hq: {},
    combat: { attackCooldown: 0, damage: 0, range: 1, health: 200, lastAttack: 0 },
    assets: { animaitionId: 0, animations: [[0], [1]], assets: [Assets.Player_Tower_1, Assets.Player_Tower_2], currentId: 0, lastAnimation: 0 }
  },
  enemyTower: {
    enemy: {}, hq: {},
    combat: { attackCooldown: 0, damage: 0, range: 1, health: 200, lastAttack: 0 },
    assets: { animaitionId: 0, animations: [[0], [1]], assets: [Assets.Enemy_Tower_1, Assets.Enemy_Tower_2], lastAnimation: 0, currentId: 0 }
  },
  enemyMailman: {
    enemy: {}, moveable: { xVel: -1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 10, range: 1, health: 50, lastAttack: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Enemy_Basic_1, Assets.Enemy_Basic_2, Assets.Enemy_Basic_3, Assets.Enemy_Basic_4,], currentId: 0, lastAnimation: 0 },
  },
  enemyCar: {
    enemy: {}, moveable: { xVel: 1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 10, health: 40, lastAttack: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Car_1], currentId: 0, lastAnimation: 0 },
  },
  enemyTruck: {
    enemy: {}, moveable: { xVel: 1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 10, health: 40, lastAttack: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Car_1], currentId: 0, lastAnimation: 0 },
  },
  enemyPlane: {
    enemy: {}, moveable: { xVel: 1, yVel: 0 },
    combat: { attackCooldown: 1_000, damage: 50, range: 10, health: 40, lastAttack: 0 },
    assets: { animaitionId: 0, animations: [[0]], assets: [Assets.Player_Car_1], currentId: 0, lastAnimation: 0 },
  },
}
