// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-05

import type { Entity } from "../types.d.ts"

export class Cam {
  x: number
  y: number
  width: number
  height: number
  targetX: number
  targetY: number
  speedX: number
  speedY: number
  constructor(x: number, y: number, width: number, height: number) {
    this.x = x
    this.y = y
    this.width = width
    this.height = height
    this.targetX = 1
    this.targetY = 1
    this.speedX = 1
    this.speedY = 1
  }

  moveTo(targetX: number, targetY: number, speedX: number = 1, speedY: number = 1): void {
    this.targetX = targetX
    this.targetY = targetY
    this.speedX = speedX
    this.speedY = speedY
  }
  move(): void {
    if (this.speedX > 0 && (this.x + this.speedX <= this.targetX)) this.x += this.speedX
    if (this.speedY > 0 && (this.y + this.speedY <= this.targetY)) this.y += this.speedY
    if (this.speedX < 0 && (this.x + this.speedX >= this.targetX)) this.x += this.speedX
    if (this.speedY < 0 && (this.x + this.speedY >= this.targetY)) this.y += this.speedY
  }

  // getDrawingSettings(): number[] { return [this.x, this.y, this.width, this.height] }
  // follow(entity: Entity): void {
  //   this.moveCamTo(entity.x, entity.y)
  // }
}

