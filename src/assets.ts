// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-05

import p5 from "p5";
export enum Assets {
  Player,
  Player_Tower,
  Player_Tower_S,
  Enemy,
  Enemy_Tower,
  Enemy_Tower_S,
}

const AssetList: Array<string> = [
  "assets/player.png",
  "assets/tower_player.png",
  "assets/tower_player_s.png",
  "assets/enemy.png",
  "assets/tower_enemy.png",
  "assets/tower_enemy_s.png",
]


export class AssetManager {
  private img: Map<Assets, p5.Image> = new Map<Assets, p5.Image>()
  constructor(private readonly p: p5) { }

  async loadImages() {
    for (let i = 0; i < AssetList.length; i++) {
      if (this.img.has(i)) continue
      this.img.set(i, new p5.Image(1, 1))
      const image = await this.p.loadImage(AssetList[i]!)
      this.img.set(i, image)
    }
  }

  draw(asset: Assets, x: number, y: number) {
    if (!this.img.has(asset)) {
      this.loadImages()
      return
    }
    this.p.image(this.img.get(asset)!, x, y)
  }
}
