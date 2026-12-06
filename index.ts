// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
//
// GitHub: https://github.com/eugen252009
// Created: 2026-12-05

import p5 from "p5";
import { AssetManager, Assets } from "./src/assets.ts"
import type { Entity } from "./types.d.ts"

const scale = 40
let entitys: Array<Entity> = []
let lastframe = 0;
new p5((p) => {
  let buf: p5.Graphics;
  let assetManager: AssetManager
  p.setup = async () => {
    p.createCanvas(p.windowWidth, p.windowHeight).parent("sketch");

    buf = p.createGraphics(16 * scale, 9 * scale) //640x360
    assetManager = new AssetManager(buf)
    await assetManager.loadImages()
    p.noStroke();
    p.background("#2e2e2e");
    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
      p.background("#2e2e2e");
    };
    entitys.push({
      x: 10,
      y: 180,
      components: {
        assets: {
          assets: [Assets.Player_Tower_S],
          animations: [[0]],
          animaitionId: 0,
          currentId: 0,
          lastAnimation: 0,
        },
        hq: {},
        player: {},
        combat: {
          damage: 0,
          health: 200,
          dead: false,
          attackCooldown: 2,
          lastAttack: 0,
          range: 1
        }
      }
    })
    entitys.push({
      x: 500,
      y: 180,
      components: {
        assets: {
          assets: [Assets.Enemy_Tower_S],
          animations: [[0]],
          animaitionId: 0,
          currentId: 0,
          lastAnimation: 0,
        },
        hq: {},
        enemy: {},
        combat: {
          damage: 0,
          health: 200,
          dead: false,
          attackCooldown: 2,
          lastAttack: 0,
          range: 0,
        }
      }
    });
  };

  p.draw = () => {
    buf.background("#2e2e2e")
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

        if (Math.abs(e.x - e2.x) <= 33) {
          move = false

          if (e2.components.combat) {
            const combat = e.components.combat
            const target = e2.components.combat

            if (p.millis() - combat.lastAttack >= combat.attackCooldown) {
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
      // entitys = entitys.filter(x => !x.components.combat?.dead)
      if (move && e.components.moveable) {
        e.x += e.components.moveable.xVel
      }

      if (e.components.assets) {
        const entityAsset = e.components.assets
        if (entityAsset.lastAnimation + 100 < p.millis()) {
          entityAsset.currentId = (entityAsset.currentId + 1) % entityAsset.animations[0]!.length
          entityAsset.lastAnimation = p.millis()
        }
        assetManager.draw(entityAsset.assets[entityAsset.currentId]!, e.x, e.y)
      }
    }
    p.image(buf, 0, 0, p.width, p.height)
  };
  p.keyPressed = ((event: KeyboardEvent) => {
    switch (event.code) {
      case "Space": {
        const f = entitys.filter(x => {
          if (x.components.hq) return false
          return false
        })
        if (f.length) return
        entitys.push({
          x: 10, y: 258,
          components: {
            player: {},
            assets: {
              assets: [
                Assets.Player,
                Assets.Player_1,
                Assets.Player_2,
                Assets.Player_3,
                Assets.Player_4,
                Assets.Player_5,
                Assets.Player_6,
                Assets.Player_7,
                Assets.Player_8,
                Assets.Player_9,
                Assets.Player_10,
                Assets.Player_11,
                Assets.Player_12,
                Assets.Player_13,
                Assets.Player_14,
                Assets.Player_15,
                Assets.Player_16,
                Assets.Player_17,
              ],
              animations: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]],
              lastAnimation: 0,
              animaitionId: 0,
              currentId: 0,
            },
            moveable: { xVel: 1, yVel: 0 },
            combat: {
              damage: 10,
              health: 25,
              dead: false,
              attackCooldown: 1_000,
              lastAttack: 0,
              range: 1,
            },
          }
        })
        entitys.push({
          x: 500, y: 258,
          components: {
            enemy: {},
            assets: { assets: [Assets.Enemy], animations: [[0]], lastAnimation: 0, currentId: 0, animaitionId: 0 },
            moveable: { xVel: -1, yVel: 0 },
            combat: {
              damage: 5,
              health: 50,
              dead: false,
              attackCooldown: 2_000,
              lastAttack: 0,
              range: 1,
            },
          }
        })
        break
      }
      case "KeyH": {
        console.log(entitys)
        console.log(assetManager)
        break
      }

      case "KeyQ":
      case "KeyW":
      case "KeyE":
      case "KeyR":
        console.log(event.code)
        break
      default:
        console.log(event.code)
    }
    // console.log(entitys)
  })
  // p.mouseMoved = () => {
  //   p.circle(p.mouseX, p.mouseY, 12);
  // };
});
