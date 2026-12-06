// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
//
// GitHub: https://github.com/eugen252009
// Created: 2026-12-05

import p5 from "p5";
import { AssetManager, Assets } from "./src/assets.ts"
import type { Entity } from "./types.d.ts"

const scale = 40
const entitys: Array<Entity> = []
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
    entitys.push({ x: 10, y: 180, components: { image: { assets: [Assets.Player_Tower_S], imageid: 0, }, hq: {}, player: {} } })
    entitys.push({ x: 500, y: 180, components: { image: { assets: [Assets.Enemy_Tower_S], imageid: 0 }, hq: {}, enemy: {} } });
  };

  p.draw = () => {
    buf.background("#2e2e2e")
    for (const e of entitys) {
      let move = true
      for (const e2 of entitys) {
        if (e.components.enemy && e2.components.enemy || e.components.player && e2.components.player) continue
        if (e.components.player) {
          if ((e.x + 33) > e2.x) move = false
        } else if (e.components.enemy) {
          if (e.x <= e2.x + 33) move = false
        }
      }
      if (move && e.components.moveable) e.x += e.components.moveable.xVel
      if (e.components.image) {
        assetManager.draw(e.components.image.assets[e.components.image.imageid]!, e.x, e.y)
      }
    }
    p.image(buf, 0, 0, p.width, p.height)
  };
  p.keyPressed = ((event: KeyboardEvent) => {
    const player = entitys.reduce((acc, x, id) => x.components.player ? id : acc, -1)
    switch (event.code) {
      case "Space": {
        const f = entitys.filter(x => {
          if (x.components.hq) return false
          // if (x.x < 20) return true
          return false
        })
        if (f.length) return
        entitys.push({ x: 10, y: 260, components: { image: { assets: [Assets.Player], imageid: 0, }, moveable: { xVel: 1, yVel: 0 }, player: {} } })
        entitys.push({ x: 500, y: 260, components: { image: { assets: [Assets.Enemy], imageid: 0, }, moveable: { xVel: -1, yVel: 0 }, enemy: {} } })
        break
      }
      case "KeyA": {
        if (player == -1) return
        entitys[player]!.x -= 10;
        break
      }
      case "KeyD": {
        if (player == -1) return
        entitys[player]!.x += 10;
        break
      }
      case "KeyW": {
        if (player == -1) return
        entitys[player]!.y -= 10;
        break
      }
      case "KeyS": {
        if (player == -1) return
        entitys[player]!.y += 10;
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
