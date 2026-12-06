// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
//
// GitHub: https://github.com/eugen252009
// Created: 2026-12-05

import p5 from "p5";
import { AssetManager } from "./src/assets.ts"
import type { Entity } from "./types.d.ts"
import { Cam } from "./src/cam.ts";
import { drawUi, startUI } from "./src/ui.ts"
import { Mobs, wave } from "./src/mobs.ts";


const MobCreator = new Mobs()
//Hier sind alle "Magic Werte"
const scale = 40
let cam = new Cam(0, 0, 16 * scale, 9 * scale)
let entitys: Array<Entity> = []
const playerSize = 32
const globalPlayer: { wave: number, health: number, mana: number, lastTick: number, manaRegen: number } = { health: 100, mana: 0, lastTick: 0, manaRegen: 500, wave: 0 }
const round = { started: false, wave: 0, lastspawn: 0, entity: 0 }
let minCamX = 0

new p5((p) => {
  let buf: p5.Graphics;
  let assetManager: AssetManager
  p.setup = async () => {
    p.createCanvas(p.windowWidth, p.windowHeight).parent("sketch");

    buf = p.createGraphics(16 * scale * 4, 9 * scale) //640x360 * 4 screens
    assetManager = new AssetManager(buf)
    await assetManager.loadImages()
    p.noStroke();
    p.background("#2e2e2e");
    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
      p.background("#2e2e2e");
    };


    const playerTower = MobCreator.createHQ(680, 180)
    const enemyTower = MobCreator.createHQ(1200, 180, false)
    entitys.push(enemyTower)
    entitys.push(playerTower)
  };

  p.draw = () => {
    const timestep = p.millis()
    buf.background("#eeeeee")

    for (const e of entitys) {
      if (e.components.combat?.dead) continue
      let move = true

      for (const e2 of entitys) {
        if (e === e2) continue
        if (!e.components.combat) continue
        if (e2.components.combat?.dead) continue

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
                target.dead = true
              }
            }
          }
          break
        }
      }
      entitys = entitys.filter(x => !x.components.combat?.dead)
      if (move && e.components.moveable) {
        e.x += e.components.moveable.xVel
      }

      if (e.components.assets) {
        const entityAsset = e.components.assets
        if (entityAsset.lastAnimation + 100 < timestep) {
          entityAsset.currentId = (entityAsset.currentId + 1) % entityAsset.animations[0]!.length
          entityAsset.lastAnimation = timestep
        }
        assetManager.draw(entityAsset.assets[entityAsset.currentId]!, e.x, e.y)
      }
    }

    if (globalPlayer.lastTick + globalPlayer.manaRegen < timestep) {
      globalPlayer.mana++
      globalPlayer.lastTick = timestep
    }

    p.background("#2e2e2e");
    const zoomX = p.width / cam.width;
    const zoomY = p.height / cam.height;

    p.image(buf, -cam.x * zoomX, -cam.y * zoomY, buf.width * zoomX, buf.height * zoomY);
    if (cam.x < 640) {
      cam.x += 1
      startUI(p)
    }
    else {
      minCamX = 640
      round.started = true
    }
    if (cam.x < 640 * 2) {
      drawUi(p, globalPlayer)
    }
    if (round.started && (round.lastspawn + 1_000 < timestep)) {
      round.lastspawn = timestep
      if (wave[round.wave] !== undefined) {
        if (wave[round.wave]![round.entity]) {
          console.log(round, wave)
          // entitys.push(MobCreator.createBasicTroup(1_200, 258, false))
        }
      }
    }
  };
  p.keyPressed = ((event: KeyboardEvent) => {
    switch (event.code) {
      case "Space": {
        const f = entitys.filter(x => {
          if (x.components.hq) return false
          return false
        })
        if (f.length) return
        const newPlayer = MobCreator.createBasicTroup(680, 258, true)
        entitys.push(newPlayer)

        const newEnemy = MobCreator.createBasicTroup(1200, 258, false)
        entitys.push(newEnemy)
        break
      }
      case "KeyH": {
        console.log(entitys)
        console.log(assetManager)
        console.log(round)
        console.log(globalPlayer)
        break
      }

      case "ArrowRight": {
        if (cam.x + cam.width + 50 < buf.width) cam.x += 50
        break
      }
      case "ArrowLeft": {
        if (cam.x > minCamX) cam.x -= 50
        break
      }
      case "ArrowUp": {
        cam.y -= 50
        break
      }
      case "ArrowDown": {
        cam.y += 50
        break
      }

      case "KeyQ": {
        if (globalPlayer.mana >= 10) {
          globalPlayer.mana -= 10
          entitys.push(MobCreator.createBasicTroup(680, 258, true))
        }
        break
      }
      case "KeyW":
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
    //@ts-ignore
    if (event.delta > 0) {
      if (cam.x + cam.width + 50 < buf.width) cam.x += 50
    } else {
      if (cam.x > minCamX) cam.x -= 50
    }
  }
  // p.mouseMoved = () => {
  //   p.circle(p.mouseX, p.mouseY, 12);
  // };
});
