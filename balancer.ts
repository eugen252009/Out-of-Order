// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-10

const m = new Mobs
import type { Entity, GlobalPlayer } from "./types.d.ts"
import { EnemyUnitNames, Mobs, PlayerUnitNames, Towers } from "./src/mobs.ts"

function monteCarlo(entity: Array<Entity>) {
  const playerSize = 32
  const globalPlayer: GlobalPlayer = { health: 100, mana: 10, lastTick: 0, manaRegen: 230, wave: 0, maxMana: 1000, lastSpawn: 0, lastWaveSpawn: 0 }
  function tick(timestep: number = 1_000 / 60) {
    for (const e of entity) {
      if (e.components.decay) continue
      if (e.components.dead) continue
      let move = true

      for (const e2 of entity) {
        if (e === e2) continue
        if (!e.components.combat) continue
        if (e2.components.dead) continue

        if (
          (e.components.enemy && e2.components.enemy) ||
          (e.components.player && e2.components.player)
        ) continue

        if (Math.abs(e.x - e2.x) <= e.components.combat.range + playerSize) {
          move = false

          if (e2.components.combat) {
            const combat = e.components.combat
            const target = e2.components.combat

            if (timestep - combat.lastAttack >= combat.attackCooldown) {
              target.health -= combat.damage
              combat.lastAttack = timestep

              if (e.components.singleShot) e.components.dead = {}
              if (target.health <= 0) {
                if (e2.components.hq) e2.components.decay = {}
                e2.components.dead = {}
              }
            }
          }
          break
        }
      }

      if (move && e.components.moveable) {
        e.x += e.components.moveable.xVel
      }
    }

    entity = entity.filter(x => !x.components.dead)

    if (globalPlayer.lastTick + globalPlayer.manaRegen < timestep) {
      globalPlayer.mana++
      globalPlayer.mana = Math.min(globalPlayer.mana, globalPlayer.maxMana)
      globalPlayer.lastTick = timestep
    }

    //waves
    if ((globalPlayer.lastWaveSpawn + 2_500 < timestep)) {
      entity.push(m.createTroup(EnemyUnitNames.Mailman, 520, 0))
      globalPlayer.lastWaveSpawn = timestep
    }
    //AutoBattler?!
    if ((globalPlayer.lastSpawn + 2_000 < timestep) && globalPlayer.mana >= 10) {
      globalPlayer.lastSpawn = timestep
      globalPlayer.mana -= 10
      entity.push(m.createTroup(PlayerUnitNames.Car, 0, 0))
    }
  }

  let step = 1000 / 60
  let steps = 0
  for (let i = 0; i < 1_000_000; i++) {
    steps++
    tick(i * step)
    const e = entity.filter(x => x.components.hq)
    if (e.length !== 2) { break }
  }
  return { entity, steps }
}



const start = performance.now()
const entitys = []
const mobs = [
  m.createTroup(Towers.Player_Tower, 0, 0),
  m.createTroup(PlayerUnitNames.Car, 0, 0),
  m.createTroup(Towers.Enemy_Tower, 520, 0),
]
entitys.push(...mobs)
const result = monteCarlo(entitys)

console.log(`${performance.now() - start} ms`)
console.log("steps:", result.steps)
console.log(result.entity.filter(x => x.components.hq))
console.log(JSON.stringify(result))
