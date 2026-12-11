// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-08

import type { Capability, Combat, Entity, ImageType, Moveable } from "../types.d.ts"

export class EntityBuilder {
  private entity: Entity = { x: 0, y: 0, components: {} }
  constructor(x: number = 0, y: number = 0, components: Capability = {}) { this.entity = { x, y, components: components } }
  setPos({ x, y }: { x: number, y: number }): EntityBuilder { this.entity.x = x; this.entity.y = y; return this }
  addHQ(): EntityBuilder { this.entity.components.hq = {}; return this }
  addPlayer(): EntityBuilder { this.entity.components.player = {}; return this }
  addEnemy(): EntityBuilder { this.entity.components.enemy = {}; return this }
  addDead(): EntityBuilder { this.entity.components.dead = {}; return this }
  addDecay(): EntityBuilder { this.entity.components.decay = {}; return this }
  addMoveable({ xVel = 0, yVel = 0 }: Partial<Moveable>): EntityBuilder {
    this.entity.components.moveable = { xVel, yVel };
    return this
  }
  addCombat({ attackCooldown = 0, damage = 0, health = 20, lastAttack = 0, range = 1 }: Partial<Combat> = {}): EntityBuilder {
    this.entity.components.combat = { attackCooldown, damage, range, health, lastAttack, maxHealth: health }; return this
  }
  setComponents(components: Capability): EntityBuilder {
    this.entity.components = structuredClone(components);
    return this
  }
  setdynamicMaxHealth(): EntityBuilder {
    if (!this.entity.components) return this
    if (!this.entity.components.combat) return this
    this.entity.components.combat.maxHealth = this.entity.components.combat.health
    return this
  }
  addAssets({ animaitionId = 0, assets = [], currentId = 0, animations = [[0]], lastAnimation = 0, }: Partial<ImageType>): EntityBuilder {
    this.entity.components.assets = { animaitionId, animations, assets, currentId, lastAnimation };
    return this
  }
  build(): Entity { return this.entity }
}
