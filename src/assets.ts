// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-05

import p5 from "p5";
export enum Assets {
  EMPTY = "assets/emtpy.png",
  Background = "assets/background/background.png",
  Player_Basic_1 = "assets/player_basic/player_basic_01.png",
  Player_Basic_2 = "assets/player_basic/player_basic_02.png",
  Player_Basic_3 = "assets/player_basic/player_basic_03.png",
  Player_Basic_4 = "assets/player_basic/player_basic_04.png",
  Player_Basic_5 = "assets/player_basic/player_basic_05.png",
  Player_Basic_6 = "assets/player_basic/player_basic_06.png",
  Player_Basic_7 = "assets/player_basic/player_basic_07.png",
  Player_Basic_8 = "assets/player_basic/player_basic_08.png",
  Player_Basic_9 = "assets/player_basic/player_basic_09.png",
  Player_Basic_10 = "assets/player_basic/player_basic_10.png",
  Player_Basic_11 = "assets/player_basic/player_basic_11.png",
  Player_Basic_12 = "assets/player_basic/player_basic_12.png",
  Player_Basic_13 = "assets/player_basic/player_basic_13.png",
  Player_Basic_14 = "assets/player_basic/player_basic_14.png",
  Player_Basic_15 = "assets/player_basic/player_basic_15.png",
  Player_Basic_16 = "assets/player_basic/player_basic_16.png",
  Player_Basic_17 = "assets/player_basic/player_basic_17.png",
  Player_Car_1 = "assets/player_car/player_car_01.png",
  Player_Tower_1 = "assets/player_tower/player_tower_01.png",
  Player_Tower_2 = "assets/player_tower/player_tower_02.png",
  Enemy_Basic_1 = "assets/enemy_basic/enemy_basic_01.png",
  Enemy_Basic_2 = "assets/enemy_basic/enemy_basic_02.png",
  Enemy_Basic_3 = "assets/enemy_basic/enemy_basic_03.png",
  Enemy_Basic_4 = "assets/enemy_basic/enemy_basic_04.png",
  Enemy_Tower_1 = "assets/enemy_tower/enemy_tower_01.png",
  Enemy_Tower_2 = "assets/enemy_tower/enemy_tower_02.png",
}
// export enum Fonts {
//   PressStart2D = "assets/Press_Start_2P/PressStart2P-Regular.ttf"
// }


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
  // async loadFont() {
  //   for (const asset of Object.values(Assets)) {
  //     if (this.img.has(asset)) continue
  //     if (asset == Assets.EMPTY) {
  //       this.img.set(Assets.EMPTY, new p5.Image(1, 1))
  //       continue
  //     }
  //
  //     const image = await this.p.loadImage(asset)
  //     this.img.set(asset, image)
  //   }
  // }
  draw(asset: Assets, x: number, y: number) {
    if (!this.img.has(asset)) {
      this.loadImages()
      return
    }
    this.p.image(this.img.get(asset)!, x, y)
  }
}


