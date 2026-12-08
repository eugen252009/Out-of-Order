// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
//
// GitHub: https://github.com/eugen252009
// Created: 2026-12-05

import p5 from "p5";
import { AssetManager, Assets } from "./src/assets.ts"
import type { Entity } from "./types.d.ts"
import { Cam } from "./src/cam.ts";
import { Texts } from "./src/ui.ts"
import { EnemyUnitNames, Mobs, PlayerUnitNames } from "./src/mobs.ts";

const texts = new Texts()
const MobCreator = new Mobs()

type GlobalPlayer = {
  wave: number,
  health: number,
  lastTick: number,
  mana: number,
  manaRegen: number,
  maxMana: number,
}

//Hier sind alle "Magic Werte"
const scale = 40
let cam = new Cam(0, 0, 16 * scale, 9 * scale)
let entitys: Array<Entity> = []
const playerSize = 32
const globalPlayer: GlobalPlayer = { health: 100, mana: 10, lastTick: 0, manaRegen: 500, wave: 0, maxMana: 10 }
const round = { started: false, wave: 0, lastspawn: 0, entity: 0 }
//@ts-ignore
let minCamX = 640
const triggerpoints = { startGame: false, sequence1: false, roundStarted: false, follow_troup: false, returnToSender: false, introDone: false, debug: false }
//DEBUG
const s = new URLSearchParams(window.location.search)
if (s.has("skipIntro")) {
  triggerpoints.startGame = true
  triggerpoints.introDone = true
  cam.x = 640
}
if (s.has("debug")) triggerpoints.debug = true

new p5((p) => {
  let buf: p5.Graphics;
  let assetManager: AssetManager
  p.setup = async () => {
    p.createCanvas(p.windowWidth, p.windowHeight).parent("sketch");

    p.noSmooth()
    p.pixelDensity(1)
    buf = p.createGraphics(16 * scale * 4, 9 * scale) //640x360 * 4 screens
    assetManager = new AssetManager(buf)
    await assetManager.loadImages()
    p.noStroke();
    p.background("#2e2e2e")
    assetManager.draw(Assets.Background, 0, 0)
    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
      p.background("#2e2e2e");
    };


    const playerTower = MobCreator.createTroup(PlayerUnitNames.Player_Tower, 680, 180)
    const enemyTower = MobCreator.createTroup(EnemyUnitNames.Enemy_Tower, 1_200, 180)
    entitys.push(enemyTower)
    entitys.push(playerTower)
  };

  p.draw = () => {
    const timestep = p.millis()
    buf.background("#eeeeee")
    assetManager.draw(Assets.Background, 640 * 0, 0)
    assetManager.draw(Assets.Background, 640 * 1, 0)
    assetManager.draw(Assets.Background, 640 * 2, 0)

    for (const e of entitys) {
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
              combat.lastAttack = p.millis()

              if (target.health <= 0) {
                e2.components.dead = {}
              }
            }
          }
          break
        }
      }
      entitys = entitys.filter(x => !x.components.dead)
      if (move && e.components.moveable) {
        e.x += e.components.moveable.xVel
      }

      if (e.components.assets) {
        const entityAsset = e.components.assets
        if (entityAsset.lastAnimation + 100 < timestep) {
          entityAsset.currentId = (entityAsset.currentId + 1) % entityAsset.animations[entityAsset.animaitionId]!.length
          entityAsset.lastAnimation = timestep
        }
        const frames = entityAsset.animations[entityAsset.animaitionId]!;
        const assetIndex = frames[entityAsset.currentId]!;
        assetManager.draw(entityAsset.assets[assetIndex]!, e.x, e.y);
      }
    }

    if ((triggerpoints.sequence1 || triggerpoints.roundStarted) && (globalPlayer.lastTick + globalPlayer.manaRegen < timestep)) {
      if (triggerpoints.roundStarted) {
        globalPlayer.maxMana = 1_000
        globalPlayer.manaRegen = 150
      }
      globalPlayer.mana++
      globalPlayer.mana = Math.min(globalPlayer.mana, globalPlayer.maxMana)
      globalPlayer.lastTick = timestep
    }


    //waves
    if (triggerpoints.roundStarted && (round.lastspawn + 2_500 < timestep)) {
      round.lastspawn = timestep
      // if (wave[round.wave] !== undefined) {
      // console.log(wave[round.wave])
      entitys.push(MobCreator.createTroup(EnemyUnitNames.Mailman, 1_200, 258))
      // }
    }


    p.background("#2e2e2e");
    const zoomX = p.width / cam.width;
    const zoomY = p.height / cam.height;

    p.image(buf, -cam.x * zoomX, -cam.y * zoomY, buf.width * zoomX, buf.height * zoomY);
    if (triggerpoints.startGame && cam.x < 380) {
      texts.startGameStory(p)
      cam.x += 0.5
    }
    if (cam.x === 380) triggerpoints.sequence1 = true
    if (triggerpoints.sequence1) texts.sequence1UI(p)
    if (!triggerpoints.startGame && !triggerpoints.roundStarted) texts.startUI(p)
    if (triggerpoints.follow_troup) {
      triggerpoints.sequence1 = false
      cam.x = Math.min(entitys.at(-1)!.x - 300, 640)
      if (cam.x < 640)
        texts.stealTheLetter(p)
      else
        texts.stealTheLetter2(p)
      if (entitys.length === 2) {
        const player = entitys.filter(x => x.components.player && !x.components.hq)
        if (player.length == 0) return
        player[0]!.components.moveable!.xVel = -3
        delete entitys[1]!.components.combat
        const defeatedSoloplan = MobCreator.createTroup(EnemyUnitNames.Enemy_Tower, 1_200, 180)
        defeatedSoloplan.components.assets!.animaitionId = 1
        entitys.push(defeatedSoloplan)
        triggerpoints.returnToSender = true
      }
    }
    if (triggerpoints.returnToSender) {
      triggerpoints.follow_troup = false
      const player = entitys.filter(x => x.components.player && !x.components.hq)[0]!
      if (player.x < 700) {
        player.components.moveable!.xVel = 0
        entitys[0]!.components.assets!.animaitionId = 1
        entitys = entitys.filter(x => x.components.hq)
        triggerpoints.introDone = true
        triggerpoints.returnToSender = false
      }

    }
    if (triggerpoints.introDone) texts.RealStart(p)
    if (triggerpoints.roundStarted) texts.drawUi(p, globalPlayer)

  };
  p.keyPressed = ((event: KeyboardEvent) => {
    switch (event.code) {
      case "Space": {
        triggerpoints.startGame = true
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
        if (triggerpoints.sequence1 && cam.x >= 380) {
          entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
          triggerpoints.follow_troup = true
        }
        if (triggerpoints.introDone) {
          triggerpoints.introDone = false
          triggerpoints.roundStarted = true
        }
        const unitcost = 10
        if (triggerpoints.roundStarted && globalPlayer.mana >= unitcost) {
          globalPlayer.mana -= unitcost
          entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
        }
        break
      }
      case "KeyW":
        if (globalPlayer.mana >= 1) {
          globalPlayer.mana -= 1
          entitys.push(MobCreator.createTroup(PlayerUnitNames.Car, 680, 258))
        }
        break
      case "KeyE":


      case "KeyR":
        console.log(event.code)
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
    if (s.has("debug")) {

      //@ts-ignore
      if (event.delta > 0) {
        cam.x += 50
      } else {
        cam.x -= 50
      }
    }
  }
  // p.mouseMoved = () => {
  //   p.circle(p.mouseX, p.mouseY, 12);
  // };
});
