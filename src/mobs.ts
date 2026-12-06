import type { Entity } from "../types";
import { Assets } from "./assets";
import { EntityBuilder } from "./entity";





export class Mobs {
  createHQ(x: number, y: number, player: boolean = true): Entity {
    let hq = new EntityBuilder().setPos({ x, y }).addHQ().addCombat({ health: 200 })
    if (player) hq = hq.addPlayer().addAssets({
      animations: [[0], [1]],
      assets: [Assets.Player_Tower_1, Assets.Player_Tower_2],
    })
    else
      hq = hq.addEnemy().addAssets({
        animations: [[0], [1]],
        assets: [Assets.Enemy_Tower_1, Assets.Enemy_Tower_2],
      })

    return hq.build()
  }
  createBasicTroup(x: number, y: number, player: boolean): Entity {
    let entity = new EntityBuilder().setPos({ x, y }).addCombat({ attackCooldown: 1_000, range: 10, damage: 50, health: 40 })
    if (player) {
      entity = entity.addAssets({
        assets: [Assets.Player_Basic_1, Assets.Player_Basic_2, Assets.Player_Basic_3, Assets.Player_Basic_4, Assets.Player_Basic_5, Assets.Player_Basic_6, Assets.Player_Basic_7, Assets.Player_Basic_8, Assets.Player_Basic_9, Assets.Player_Basic_10, Assets.Player_Basic_11, Assets.Player_Basic_12, Assets.Player_Basic_13, Assets.Player_Basic_14, Assets.Player_Basic_15, Assets.Player_Basic_16, Assets.Player_Basic_17],
        animations: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
        [16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1,]],
        animaitionId: 1
      }).addPlayer().addMoveable({ xVel: 1 })
    } else {
      entity = entity.addAssets({
        assets: [Assets.Enemy_Basic_2, Assets.Enemy_Basic_3, Assets.Enemy_Basic_4,],
        animations: [[0, 1, 2]],
      }).addEnemy().addMoveable({ xVel: -1 })
    }
    return entity.build()
  }
  createTroup(x: number, y: number, player: boolean): Entity {
    let entity = new EntityBuilder().setPos({ x, y }).addCombat({ attackCooldown: 1_000, range: 10, damage: 10, health: 40 })
    if (player) {
      entity = entity.addAssets({
        assets: [Assets.Player_Car_1],
      }).addPlayer().addMoveable({ xVel: 1 })
    } else {
      // entity = entity.addAssets({
      //   assets: [Assets.Enemy_Basic_2, Assets.Enemy_Basic_3, Assets.Enemy_Basic_4,],
      //   animations: [[0, 1, 2]],
      // }).addEnemy().addMoveable({ xVel: -1 })
    }
    return entity.build()
  }

}


type Wave = {
  mobs: number[]
  cooldown: number
}
export const wave = [[{ mobs: [], cooldown: 1_000 }], { mobs: [0, 0, 0, 0, 0], cooldown: 1_000 }]


const m = new Mobs()
