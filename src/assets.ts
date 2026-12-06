// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-05

import p5 from "p5";
export enum Assets {
  EMPTY = "assets/emtpy.png",
  Player = "assets/player.png",
  Player_1 = "assets/player_1.png",
  Player_2 = "assets/player_2.png",
  Player_3 = "assets/player_3.png",
  Player_4 = "assets/player_4.png",
  Player_5 = "assets/player_5.png",
  Player_6 = "assets/player_6.png",
  Player_7 = "assets/player_7.png",
  Player_8 = "assets/player_8.png",
  Player_9 = "assets/player_9.png",
  Player_10 = "assets/player_10.png",
  Player_11 = "assets/player_11.png",
  Player_12 = "assets/player_12.png",
  Player_13 = "assets/player_13.png",
  Player_14 = "assets/player_14.png",
  Player_15 = "assets/player_15.png",
  Player_16 = "assets/player_16.png",
  Player_17 = "assets/player_17.png",
  Player_Tower = "assets/tower_player.png",
  Player_Tower_S = "assets/tower_player_s.png",
  Enemy = "assets/enemy.png",
  Enemy_Tower = "assets/tower_enemy.png",
  Enemy_Tower_S = "assets/tower_enemy_s.png",
}

export class AssetManager {
  private img: Map<Assets, p5.Image> = new Map<Assets, p5.Image>()
  constructor(private readonly p: p5) { }

  async loadImages() {
    for (const asset of Object.values(Assets)) {
      if (this.img.has(asset)) continue
      if (asset == Assets.EMPTY) {
        this.img.set(Assets.EMPTY, new p5.Image(1, 1))
        continue
      }

      const image = await this.p.loadImage(asset)
      this.img.set(asset, image)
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


