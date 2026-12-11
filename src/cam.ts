// SPDX-FileCopyrightText: 2026 Eugen Lupricht <eugen@lupricht.net>
// SPDX-License-Identifier: MIT
// GitHub: https://github.com/eugen252009 | Created: 2026-12-05

export class Cam {
  x: number
  y: number
  width: number
  height: number
  targetX: number
  targetY: number
  speedX: number
  speedY: number
  maxX: number
  constructor(x: number, y: number, width: number, height: number) {
    this.x = x
    this.y = y
    this.width = width
    this.height = height
    this.targetX = 1
    this.targetY = 1
    this.speedX = 1
    this.speedY = 1
    this.maxX = 0
  }

  setAbsolute(x: number, y: number) { this.x = x; this.targetX = x; this.y = y; this.targetY = y }
  setRelative(x: number, y: number) { this.x += x; this.targetX += x; this.y += y; this.targetY += y }
  setMaxX(x: number) { this.maxX = x }

  camFinishedMoving(): boolean {
    if (this.speedX > 0 && (this.x + this.speedX <= this.targetX)) return false
    if (this.speedY > 0 && (this.y + this.speedY <= this.targetY)) return false
    if (this.speedX < 0 && (this.x + this.speedX >= this.targetX)) return false
    if (this.speedY < 0 && (this.y + this.speedY >= this.targetY)) return false
    return true
  }
  moveTo(targetX: number, targetY: number = 0, speedX: number = 1, speedY: number = 1): void {
    this.targetX = targetX
    this.targetY = targetY
    this.speedX = speedX
    this.speedY = speedY
  }
  move(): void {
    const dx = this.targetX - this.x
    const dy = this.targetY - this.y


    this.x += Math.sign(dx) * Math.min(Math.abs(dx), Math.abs(this.speedX))
    this.y += Math.sign(dy) * Math.min(Math.abs(dy), Math.abs(this.speedY))

    if (this.x < 0) this.x = 0
    if (this.y < 0) this.x = 0
    if (this.x > this.maxX) this.x = this.maxX
  }

  // getDrawingSettings(): number[] { return [this.x, this.y, this.width, this.height] }
  // follow(entity: Entity): void {
  //   this.moveCamTo(entity.x, entity.y)
  // }
}

