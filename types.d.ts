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
  dead?: EMPTY
  decay?: EMPTY
  cutsceneEnabler?: Cutscene
  cutsceneTrigger?: Cutscene
  mirror?: EMPTY
  singleShot?: EMPTY
  stop?: EMPTY
}


export interface Cutscene {
  scene?: number
}
export interface EMPTY { }
export interface Moveable {
  xVel: number;
  yVel: number;
}

export interface Combat extends Health {
  damage: number
  attackCooldown: number
  lastAttack: number
  range: number
}

export type ImageType = {
  //all Assets
  assets: Assets[],
  //all Animations
  animations: number[][],
  //current animationid
  animaitionId: number,
  //current frame of animation
  currentId: number,
  //timer
  lastAnimation: number,
}

export type Health = {
  health: number,
  maxHealth: number
}

export type Entity = { x: number, y: number, components: Capability }

export type GlobalPlayer = {
  wave: number,
  health: number,
  lastTick: number,
  mana: number,
  manaRegen: number,
  maxMana: number,
  lastSpawn: number,
  lastWaveSpawn: number
}

