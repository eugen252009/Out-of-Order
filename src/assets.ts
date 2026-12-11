// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-05

import p5 from "p5";
import { Assets } from "./assetId.ts"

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
  mirror(asset: Assets, x: number, y: number) {
    if (!this.img.has(asset)) {
      this.loadImages()
      return
    }
    const img = this.img.get(asset)
    if (img) {
      this.p.push()
      this.p.translate(x + img.width, y)
      this.p.scale(-1, 1)
      this.p.image(img, 0, 0)
      this.p.pop()
    }
  }

  getImage(id: Assets): p5.Image | undefined { return this.img.get(id); }
  getImageWidth(key: Assets): number {
    if (this.img.has(key))
      return this.img.get(key)!.width
    return 0
  }
  getImageHeight(key: Assets): number {
    if (this.img.has(key))
      return this.img.get(key)!.height
    return 0
  }
}


