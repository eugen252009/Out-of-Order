import type { Capability, Combat, Entity, ImageType, Moveable } from "../types.d.ts"

export class EntityBuilder {
  private entity: Entity = { x: 0, y: 0, components: {} }
  constructor(x: number = 0, y: number = 0, components: Capability = {}) { this.entity = { x, y, components: components } }
  setPos({ x, y }: { x: number, y: number }): EntityBuilder { this.entity.x = x; this.entity.y = y; return this }
  addHQ(): EntityBuilder { this.entity.components.hq = {}; return this }
  addPlayer(): EntityBuilder { this.entity.components.player = {}; return this }
  addEnemy(): EntityBuilder { this.entity.components.enemy = {}; return this }
  addMoveable({ xVel = 0, yVel = 0 }: Partial<Moveable>): EntityBuilder {
    this.entity.components.moveable = { xVel, yVel };
    return this
  }
  addCombat({ attackCooldown = 0, damage = 0, dead = false, health = 20, lastAttack = 0, range = 1 }: Partial<Combat> = {}): EntityBuilder {
    this.entity.components.combat = { attackCooldown, dead, damage, range, health, lastAttack };
    return this
  }
  addAssets({ animaitionId = 0, assets = [], currentId = 0, animations = [[0]], lastAnimation = 0, }: Partial<ImageType>): EntityBuilder {
    this.entity.components.assets = { animaitionId, animations, assets, currentId, lastAnimation };
    return this
  }
  build(): Entity { return this.entity }
}
