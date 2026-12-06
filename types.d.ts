// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-05


import { Assets } from "./src/assets.ts"
export type Capability = {
  assets?: ImageType
  combat?: Combat
  moveable?: Moveable
  player?: EMPTY
  hq?: EMPTY
  enemy?: EMPTY
  npc?: EMPTY
}


export interface EMPTY { }
export interface Moveable {
  xVel: number;
  yVel: number;
}

export interface Combat extends Health {
  damage: number
  dead: boolean
  attackCooldown: number
  lastAttack: number
  range: number
}

export type ImageType = {
  assets: Assets[],
  animations: number[][],
  animaitionId: number,
  currentId: number,
  lastAnimation: number,
}

export type Health = {
  health: number,
}

export type Entity = { x: number, y: number, components: Capability }

