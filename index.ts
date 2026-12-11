// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
//
// GitHub: https://github.com/eugen252009
// Created: 2026-12-05

import p5 from "p5";
import { AssetManager } from "./src/assets.ts"
import { Assets } from "./src/assetId.ts"
import type { Entity, GlobalPlayer } from "./types.d.ts"
import { Cam } from "./src/cam.ts";
import { Texts, UI } from "./src/ui.ts"
import { EnemyUnitNames, Mobs, PlayerUnitNames, Towers } from "./src/mobs.ts";
import { settings } from "./settings.ts"

const texts = new Texts()
const MobCreator = new Mobs()


//----------------------------
//Hier sind alle "Magic Werte"
const scale = 40
let ui: UI;
let cam = new Cam(0, 0, 16 * scale, 9 * scale)
let entitys: Array<Entity> = []
const playerSize = 32
const globalPlayer: GlobalPlayer = { health: 100, mana: 10, lastTick: 0, manaRegen: 500, wave: 0, maxMana: 10, lastSpawn: 0, lastWaveSpawn: 0 }
const triggerpoints = { debug: false, cutscene: true, cutsceneTrigger: 0, enableInput: true, autoBattle: false, autoTrigger: false, ui: false }
const wave = [
  [
    EnemyUnitNames.Mailman,
  ],
  [
    EnemyUnitNames.Mailman,
    EnemyUnitNames.Car,
  ],
  [
    EnemyUnitNames.Mailman,
    EnemyUnitNames.Car,
    EnemyUnitNames.Truck,
  ],
  [
    EnemyUnitNames.Mailman,
    EnemyUnitNames.Car,
    EnemyUnitNames.Truck,
    EnemyUnitNames.Train
  ],
  [
    EnemyUnitNames.Mailman,
    EnemyUnitNames.Car,
    EnemyUnitNames.Truck,
    EnemyUnitNames.Train,
    EnemyUnitNames.Ship
  ]
]

//DEBUG
const s = new URLSearchParams(window.location.search)
const demo = s.has("demo")
triggerpoints.autoBattle = demo || s.has("autobattle")
triggerpoints.autoTrigger = demo || s.has("autoTrigger")

if (s.has("skipIntro")) {
  triggerpoints.cutscene = false
  triggerpoints.cutsceneTrigger = 6
  triggerpoints.enableInput = false
  cam.setAbsolute(640, 0)
  globalPlayer.maxMana = 1_000
  globalPlayer.manaRegen = 230
}
if (s.has("debug")) {
  triggerpoints.debug = true
  globalPlayer.manaRegen = 1
}

//----------------------------

new p5((p) => {
  let buf: p5.Graphics;
  let assetManager: AssetManager
  p.setup = async () => {
    p.createCanvas(p.windowWidth, p.windowHeight).parent("sketch");

    p.noSmooth()
    p.pixelDensity(1)
    buf = p.createGraphics(16 * scale * 4, 9 * scale) //640x360 * 4 screens
    buf.noSmooth()
    buf.pixelDensity(1)

    assetManager = new AssetManager(buf)


    await assetManager.loadImages()
    ui = new UI(p, [
      assetManager.getImage(Assets.Player_Drone_1)!,
      assetManager.getImage(Assets.Player_Car_1)!,
      assetManager.getImage(Assets.Player_Hover_Rover_1)!,
      assetManager.getImage(Assets.Player_Rocket_1)!,
    ]);
    p.noStroke();
    p.background("#2e2e2e")
    assetManager.draw(Assets.Background, 0, 0)
    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
      p.background("#2e2e2e");
    };


    const playerTower = MobCreator.createTroup(Towers.Player_Tower, settings.playerHqPositionX, settings.playerHqPositionY)
    const enemyTower = MobCreator.createTroup(Towers.Soloplan_Tower, settings.enemyhqPositionX, settings.enemyhqPositionY)
    if (s.has("skipIntro")) enemyTower.components.cutsceneTrigger = { scene: 7 }
    entitys.push(playerTower, enemyTower)
  };

  p.draw = () => {
    if (triggerpoints.autoTrigger && triggerpoints.enableInput) {
      triggerpoints.cutsceneTrigger += 1
      triggerpoints.enableInput = false
    }
    const timestep = p.millis()
    buf.background("#eeeeee")
    assetManager.draw(Assets.Background, 640 * 0, 0)
    assetManager.draw(Assets.Background, 640 * 1, 0)
    assetManager.draw(Assets.Background, 640 * 2, 0)
    assetManager.draw(Assets.Background, 640 * 3, 0)

    for (const e of entitys) {
      if (e.components.decay) continue
      if (e.components.dead) continue
      let move = true

      for (const e2 of entitys) {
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

      if (e.components.assets) {
        const entityAsset = e.components.assets
        const entityCombat = e.components.combat!
        if (entityAsset.lastAnimation + 100 < timestep) {
          entityAsset.currentId = (entityAsset.currentId + 1) % entityAsset.animations[entityAsset.animaitionId]!.length
          entityAsset.lastAnimation = timestep
        }
        const frames = entityAsset.animations[entityAsset.animaitionId]!;
        const assetIndex = frames[entityAsset.currentId]!;
        buf.push()
        buf.stroke("red")
        buf.fill("red")
        if (!e.components.hq && e.components.combat)
          buf.rect(e.x, e.y - 10, 32 * (entityCombat.health / entityCombat.maxHealth), 4)
        if (e.components.hq && e.components.combat)
          buf.rect(e.x, e.y - 15, 64 * (entityCombat.health / entityCombat.maxHealth), 8)
        buf.pop()

        if (e.components.mirror)
          assetManager.mirror(entityAsset.assets[assetIndex]!, e.x, e.y);
        else
          assetManager.draw(entityAsset.assets[assetIndex]!, e.x, e.y);
      }
    }

    const d = entitys.filter(x => x.components.dead && x.components.cutsceneTrigger)
    if (d.length !== 0) { triggerpoints.cutscene = true }
    for (const trigger of d) {
      if (trigger.components.cutsceneTrigger!.scene) {
        triggerpoints.cutsceneTrigger = trigger.components.cutsceneTrigger!.scene ?? 0
      } else {
        triggerpoints.cutsceneTrigger += 1
      }
    }

    entitys = entitys.filter(x => !x.components.dead)

    if (globalPlayer.lastTick + globalPlayer.manaRegen < timestep) {
      globalPlayer.mana++
      globalPlayer.mana = Math.min(globalPlayer.mana, globalPlayer.maxMana)
      globalPlayer.lastTick = timestep
    }

    //waves
    if (!triggerpoints.cutscene && (globalPlayer.lastWaveSpawn + 2_500 < timestep)) {
      const enemyTower = entitys.find(x => x.components.hq && x.components.enemy)
      const waveData = wave[globalPlayer.wave]
      if (enemyTower && waveData?.length) {
        const waveEntity = waveData[Math.floor(Math.random() * waveData.length)]! satisfies EnemyUnitNames
        const mob = MobCreator.createTroup(waveEntity, enemyTower.x, 290)
        const height = assetManager.getImageHeight(mob.components.assets!.assets[0])
        mob.y -= height
        entitys.push(mob)
        globalPlayer.lastWaveSpawn = timestep
      }
    }

    //AutoBattler?!
    if (!triggerpoints.cutscene && (globalPlayer.lastSpawn + 2_000 < timestep) && triggerpoints.autoBattle && globalPlayer.mana >= 10) {
      globalPlayer.mana -= 10
      globalPlayer.lastSpawn = timestep
      entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 700, 258))
    }



    p.background("#2e2e2e");
    const zoomX = p.width / cam.width;
    const zoomY = p.height / cam.height;

    cam.move()
    p.image(buf, -cam.x * zoomX, -cam.y * zoomY, buf.width * zoomX, buf.height * zoomY);



    switch (true) {
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 0: texts.startUI(p); break;
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 1: {
        cam.moveTo(380, 0);
        if (cam.x < 380)
          texts.startGameStory(p)
        else {
          texts.sequence1UI(p);
          triggerpoints.enableInput = true
        }
        break;
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 2: {
        if (entitys.length !== 3) {
          const newMob = MobCreator.createTroup(PlayerUnitNames.Car, 680, 258)
          newMob.components.combat!.damage = 100
          newMob.components.moveable!.xVel = 2
          entitys.push(newMob)
        }
        cam.moveTo(640, 0, 2)
        triggerpoints.cutsceneTrigger = 3
        break;
      };
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 3: {
        if (entitys.length == 2) {
          entitys = []
          const tower1 = MobCreator.createTroup(Towers.Player_Tower, 680, 180)
          const tower = MobCreator.createTroup(Towers.Enemy_Tower, 1_200, 180)
          tower.components.cutsceneTrigger = { scene: 7 }
          const newMob = MobCreator.createTroup(PlayerUnitNames.Car, 1157, 258)
          delete newMob.components.combat
          newMob.components.moveable!.xVel = -3
          newMob.components.mirror = {}
          entitys.push(tower1, tower, newMob)
          triggerpoints.cutsceneTrigger += 1
        }
        if (cam.camFinishedMoving())
          texts.stealTheLetter2(p)
        else texts.stealTheLetter(p)
        break;
      };
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 4: {
        const e = entitys.filter(x => x.x <= 700)
        if (e.length !== 1) {
          entitys = entitys.filter(x => x.components.hq)
          const playerhq = entitys.filter(x => x.components.hq && x.components.player)[0]
          playerhq!.components.assets!.animaitionId = 1
          triggerpoints.cutsceneTrigger += 1
        }
        break;
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 5: {
        texts.RealStart(p)
        triggerpoints.enableInput = true
        break
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 6: {
        triggerpoints.cutscene = false
        globalPlayer.maxMana = 1_000
        globalPlayer.manaRegen = 230
        break
      }

      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 7: {
        globalPlayer.wave = Math.min(globalPlayer.wave + 1, wave.length - 1)
        entitys = []
        const playerTower = MobCreator.createTroup(Towers.Player_Tower, settings.playerHqPositionX, settings.playerHqPositionY)
        playerTower.components.assets!.animaitionId += 1
        const enemyTower = MobCreator.createTroup(Towers.Enemy_Tower, ((200 * globalPlayer.wave) + settings.enemyhqPositionX), settings.enemyhqPositionY)
        enemyTower.components.cutsceneTrigger = { scene: 7 }
        entitys.push(playerTower, enemyTower)
        cam.moveTo(enemyTower.x - 500, 0, 2)
        triggerpoints.cutsceneTrigger += 1
        break
      }
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 8: {
        const enemyTower = entitys.find(x => x.components.hq && x.components.enemy)
        if (enemyTower && cam.camFinishedMoving()) {
          const opener = wave[globalPlayer.wave]?.at(-1)

          if (opener !== undefined) {
            const mob = MobCreator.createTroup(opener, enemyTower.x, 290)
            const height = assetManager.getImageHeight(mob.components.assets!.assets[0])
            mob.y -= height
            entitys.push(mob)
          }

          globalPlayer.lastSpawn = timestep
          globalPlayer.lastWaveSpawn = timestep
          triggerpoints.cutscene = false
        }
        break
      }
      case triggerpoints.ui:
      default:
        texts.drawUi(p, globalPlayer)
        ui.drawSpawnTiles()
    }
  };
  p.keyPressed = ((event: KeyboardEvent) => {
    switch (event.code) {
      case "Space": {
        if (triggerpoints.enableInput) {
          triggerpoints.cutsceneTrigger += 1
          triggerpoints.enableInput = false
          return
        }
        break
      }
      case "KeyH": {
        console.log({ entitys })
        console.log({ assetManager })
        console.log({ globalPlayer })
        console.log({ cam })
        console.log({ triggerpoints })
        break
      }
      case "KeyI": {
        const f = entitys.filter(x => {
          if (x.components.hq) return false
          return false
        })
        if (f.length) return
        const newPlayer = MobCreator.createTroup(PlayerUnitNames.Car, 680, 258)
        entitys.push(newPlayer)

        const newEnemy = MobCreator.createTroup(EnemyUnitNames.Mailman, 1_200, 258)
        entitys.push(newEnemy)
        break
      }

      case "ArrowUp": if (triggerpoints.debug) cam.setRelative(0, -50); break
      case "ArrowDown": if (triggerpoints.debug) cam.setRelative(0, 50); break
      case "ArrowRight": if (triggerpoints.debug) cam.setRelative(50, 0); break
      case "ArrowLeft": if (triggerpoints.debug) cam.setRelative(- 50, 0); break
      case "KeyQ": {
        if (triggerpoints.enableInput) {
          triggerpoints.cutsceneTrigger += 1
          triggerpoints.enableInput = false
        }
        const unitcost = 10
        if (!triggerpoints.cutscene && globalPlayer.mana >= unitcost) {
          globalPlayer.mana -= unitcost
          entitys.push(MobCreator.createTroup(PlayerUnitNames.Drone, 680, 258))
        }
        break
      }
      case "KeyW": {
        const unitcost = 15
        if (!triggerpoints.cutscene && globalPlayer.mana >= unitcost) {
          globalPlayer.mana -= unitcost
          entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
        }
        break
      }
      case "KeyE": {
        const unitcost = 25
        if (!triggerpoints.cutscene && globalPlayer.mana >= unitcost) {
          globalPlayer.mana -= unitcost
          entitys.push(MobCreator.createTroup(PlayerUnitNames.Rover, 680, 258))
        }
        break
      }
      case "KeyR": {
        const unitcost = 25
        if (!triggerpoints.cutscene && globalPlayer.mana >= unitcost) {
          globalPlayer.mana -= unitcost
          entitys.push(MobCreator.createTroup(PlayerUnitNames.Rover, 680, 258))
        }
        break
      }

      //@ts-ignore
      case "Digit1":
      case "Digit2":
      case "Digit3":
      case "Digit4":
        break
      default:
        console.log(event.code)
    }
  })
  //@ts-ignore
  p.mouseWheel = (event: MouseEvent) => {
    if (triggerpoints.debug) {
      //@ts-ignore
      if (event.delta > 0) {
        cam.moveTo(cam.x + 50, 0, 2)
      } else {
        cam.moveTo(cam.x - 50, 0, 2)
      }
    }
  }
  p.mouseDragged = (e: MouseEvent) => {
    cam.setRelative(-e.movementX, 0)
  }
  p.mouseClicked = (e: MouseEvent) => {
    if (triggerpoints.enableInput) {
      triggerpoints.cutsceneTrigger += 1
      triggerpoints.enableInput = false
      return
    }



    const click = ui.checkClick(e.x, e.y)
    if (click !== -1) {
      const units = [
        { unit: PlayerUnitNames.Drone, cost: 10 },
        { unit: PlayerUnitNames.Car, cost: 15 },
        { unit: PlayerUnitNames.Rover, cost: 25 },
        { unit: PlayerUnitNames.Rocket, cost: 45 }
      ]
      if (!triggerpoints.cutscene && globalPlayer.mana >= units[click]!.cost) {
        globalPlayer.mana -= units[click]!.cost
        entitys.push(MobCreator.createTroup(units[click]!.unit, 680, 258))
      }
      console.log(click)
    }

    // const unitcost = 10
    // if (!triggerpoints.cutscene && globalPlayer.mana >= unitcost) {
    //   globalPlayer.mana -= unitcost
    //   entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
    // }
  }

});


