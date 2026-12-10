// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
//
// GitHub: https://github.com/eugen252009
// Created: 2026-12-05

import p5 from "p5";
import { AssetManager, Assets } from "./src/assets.ts"
import type { Entity, GlobalPlayer } from "./types.d.ts"
import { Cam } from "./src/cam.ts";
import { Texts } from "./src/ui.ts"
import { EnemyUnitNames, Mobs, PlayerUnitNames, Towers } from "./src/mobs.ts";
import { settings } from "./settings.ts"

const texts = new Texts()
const MobCreator = new Mobs()

//----------------------------
//Hier sind alle "Magic Werte"
const scale = 40
let cam = new Cam(0, 0, 16 * scale, 9 * scale)
let entitys: Array<Entity> = []
const playerSize = 32
const globalPlayer: GlobalPlayer = { health: 100, mana: 10, lastTick: 0, manaRegen: 500, wave: 0, maxMana: 10 }
const round = { started: false, wave: 0, lastspawn: 0, entity: 0 }
const triggerpoints = {
  startGame: false,
  sequence1: false,
  roundStarted: false,
  follow_troup: false,
  returnToSender: false,
  introDone: false,
  stopGame: false,
  debug: false,
  cutScene2: false,
  cutscene: true,
  cutsceneTrigger: 0,
  enableInput: true,
  scrollback: false,
}

//DEBUG
const s = new URLSearchParams(window.location.search)
if (s.has("skipIntro")) {
  triggerpoints.cutscene = false
  cam.x = 640
  globalPlayer.maxMana = 1_000
  globalPlayer.manaRegen = 230
}
if (s.has("debug")) triggerpoints.debug = true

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
    p.noStroke();
    p.background("#2e2e2e")
    assetManager.draw(Assets.Background, 0, 0)
    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
      p.background("#2e2e2e");
    };


    const playerTower = MobCreator.createTroup(Towers.Player_Tower, settings.playerHqPositionX, settings.playerHqPositionY)
    const enemyTower = MobCreator.createTroup(Towers.Soloplan_Tower, settings.enemyhqPositionX, settings.enemyhqPositionY)
    entitys.push(playerTower, enemyTower)
  };

  p.draw = () => {
    if (s.has("autotrigger") && triggerpoints.enableInput) {
      triggerpoints.cutsceneTrigger += 1
      triggerpoints.enableInput = false
    }
    const timestep = p.millis()
    buf.background("#eeeeee")
    assetManager.draw(Assets.Background, 640 * 0, 0)
    assetManager.draw(Assets.Background, 640 * 1, 0)
    assetManager.draw(Assets.Background, 640 * 2, 0)

    for (const e of entitys) {
      // console.log(e)
      if (e.components.decay) continue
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


    const d = entitys.filter(x => x.components.decay)
    if (d.length !== 0) {
      if (d[0]!.components.cutsceneTrigger) triggerpoints.cutsceneTrigger += 1
    }
    entitys = entitys.filter(x => !x.components.dead)

    if (globalPlayer.lastTick + globalPlayer.manaRegen < timestep) {
      globalPlayer.mana++
      globalPlayer.mana = Math.min(globalPlayer.mana, globalPlayer.maxMana)
      globalPlayer.lastTick = timestep
    }

    //waves
    if (!triggerpoints.cutscene && (round.lastspawn + 2_500 < timestep)) {
      entitys.push(MobCreator.createTroup(EnemyUnitNames.Mailman, 1_200, 258))
      //AutoBattler?!
      if (s.has("autobattle"))
        entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 600, 258))
      round.lastspawn = timestep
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
      }
        break;
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 2: {
        if (entitys.length !== 3) {
          const newMob = MobCreator.createTroup(PlayerUnitNames.Car, 680, 258)
          newMob.components.combat!.damage = 100
          newMob.components.moveable!.xVel = 2
          entitys.push(newMob)
        }
        cam.moveTo(640, 0, 2)
        triggerpoints.cutsceneTrigger = 3
      };
        break;
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 3: {
        texts.stealTheLetter(p)
        if (entitys.length == 2) {
          entitys = []
          const tower1 = MobCreator.createTroup(Towers.Player_Tower, 680, 180)
          const tower = MobCreator.createTroup(Towers.Enemy_Tower, 1_200, 180)
          const newMob = MobCreator.createTroup(PlayerUnitNames.Car, 1157, 258)
          newMob.components.moveable!.xVel = -3
          newMob.components.mirror = {}
          entitys.push(tower1, tower, newMob)
          triggerpoints.cutsceneTrigger += 1
        }

      }; break;
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 4: {
        texts.stealTheLetter2(p)
        const e = entitys.filter(x => x.x <= 700)
        if (e.length !== 1) {
          entitys = entitys.filter(x => x.components.hq)
          const playerhq = entitys.filter(x => x.components.hq && x.components.player)[0]
          playerhq!.components.assets!.animaitionId = 1
          triggerpoints.cutsceneTrigger += 1
        }
      }
        break;

      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 5: {
        texts.RealStart(p)
        triggerpoints.enableInput = true
      }
        break
      case triggerpoints.cutscene && triggerpoints.cutsceneTrigger === 6: {
        triggerpoints.cutscene = false
        globalPlayer.maxMana = 1_000
        globalPlayer.manaRegen = 230
        entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
      }
        break
      // case triggerpoints.cutscene && triggerpoints.cutScene2: {
      //   if (cam.x <= 1040) {
      //     cam.x += 5
      //     return
      //   }
      //   texts.cutscene2_prolog(p)
      //   entitys.push(MobCreator.createTroup(EnemyUnitNames.Car, 1_200 + (520 * globalPlayer.wave), 180))
      //   triggerpoints.cutScene2 = false
      //
      //   if (cam.x >= 1040) triggerpoints.scrollback = true
      //   break
      // }
      //
      //
      // case triggerpoints.cutscene && triggerpoints.scrollback:
      //   cam.x -= 1
      //   break
      //
      case triggerpoints.introDone: texts.RealStart(p); break
      default:
        texts.drawUi(p, globalPlayer)
        texts.drawSpawnTiles(p)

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
        console.log({ round })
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

      case "ArrowRight": {
        if (triggerpoints.debug) cam.x += 50
        break
      }
      case "ArrowLeft": {
        if (triggerpoints.debug) cam.x -= 50
        break
      }
      case "ArrowUp": {
        if (triggerpoints.debug) cam.y -= 50
        break
      }
      case "ArrowDown": {
        if (triggerpoints.debug) cam.y += 50
        break
      }

      case "KeyQ": {
        if (triggerpoints.enableInput) {
          triggerpoints.cutsceneTrigger += 1
          triggerpoints.enableInput = false
        }
        const unitcost = 10
        if (triggerpoints.roundStarted && globalPlayer.mana >= unitcost) {
          globalPlayer.mana -= unitcost
          entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
        }
        break
      }
      case "KeyW":
        if (triggerpoints.debug) {
          const car = MobCreator.createTroup(PlayerUnitNames.Car, 680, 258)
          car.components.moveable!.xVel = 5
          car.components.combat!.damage = 1_000
          entitys.push(car)
        }
        break
      case "KeyE":
        if (triggerpoints.debug) {
          const car = MobCreator.createTroup(PlayerUnitNames.Car, 680, 258)
          car.components.moveable!.xVel = 5
          car.components.combat!.damage = 1_000
          entitys.push(car)
        }
        break
      case "KeyR":
        if (triggerpoints.debug) {
          const car = MobCreator.createTroup(PlayerUnitNames.Car, 680, 258)
          car.components.moveable!.xVel = 5
          car.components.combat!.damage = 1_000
          entitys.push(car)
        }
        break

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
        cam.x += 50
      } else {
        cam.x -= 50
      }
    }
  }
  p.mouseClicked = (e: MouseEvent) => {
    if (triggerpoints.enableInput) {
      triggerpoints.cutsceneTrigger += 1
      triggerpoints.enableInput = false
      return
    }

    const unitcost = 10
    if (!triggerpoints.cutscene && globalPlayer.mana >= unitcost) {
      globalPlayer.mana -= unitcost
      entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
    }

    // triggerpoints.cutscene = true
    // if (triggerpoints.sequence1 && cam.x >= 380) {
    //   entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
    //   triggerpoints.follow_troup = true
    // }
    // if (triggerpoints.introDone) {
    //   triggerpoints.introDone = false
    //   triggerpoints.roundStarted = true
    // }
    console.log(e)
  }
});
